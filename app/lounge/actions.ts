"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { runChain, saveChainLogs } from "@/lib/chain";
import { findDishPhoto, findPlacePhoto } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";

const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta";
// The model Google's own error message recommends for new API keys.
const PREFERRED_MODEL = "gemini-3.8-flash";

type GeminiModel = { name: string; supportedGenerationMethods?: string[] };

/**
 * Models to try, best first. Google retires model names and some models have
 * no free-tier quota, so besides the preferred model we ask the API which
 * general-purpose "flash" models this key can call. GEMINI_MODEL overrides all.
 */
async function candidateModels(apiKey: string): Promise<string[]> {
  if (process.env.GEMINI_MODEL) return [process.env.GEMINI_MODEL];

  const response = await fetch(`${GEMINI_API}/models?pageSize=200`, { headers: { "x-goog-api-key": apiKey } });
  const body = (await response.json().catch(() => null)) as { models?: GeminiModel[] } | null;
  const listed = (body?.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace(/^models\//, ""))
    .filter((name) => name.includes("flash") && !/(omni|image|tts|audio|live|embedding|thinking|exp)/.test(name))
    .sort((a, b) => {
      // Stable before preview, full before lite, then newest version first.
      const rank = (n: string) => (n.includes("preview") ? 2 : 0) + (n.includes("lite") ? 1 : 0);
      return rank(a) - rank(b) || b.localeCompare(a, undefined, { numeric: true });
    });

  return [...new Set([PREFERRED_MODEL, ...listed, "gemini-flash-latest"])].slice(0, 5);
}

function captionPrompt(subject: string) {
  return [
    "You write captions for a college humor meme site.",
    "The audience is Sam: a Columbia College junior, chronically online, from the Midwest,",
    "new to New York City, lives in the dorms and explores the city on weekends.",
    subject,
    "Write ONE short, original caption (max 20 words) for this image that Sam would send to the group chat.",
    "Reply with the caption only: no quotes, no hashtags, no emojis.",
  ].join(" ");
}

/**
 * Sends the image and prompt to Gemini, trying the next model when one is
 * retired (404) or has no quota (429). Returns the caption and the model used.
 */
async function writeCaption(prompt: string, imageUrl: string): Promise<{ content: string; model: string } | null> {
  const apiKey = geminiKey();

  const parts: object[] = [{ text: prompt }];
  try {
    const image = await fetch(imageUrl);
    if (image.ok) {
      const bytes = Buffer.from(await image.arrayBuffer()).toString("base64");
      parts.push({ inline_data: { mime_type: image.headers.get("content-type") ?? "image/jpeg", data: bytes } });
    }
  } catch {
    // Fall back to captioning from the text alone.
  }

  const answer = await askGemini(apiKey, parts);
  return answer ? { content: answer.text.slice(0, 300), model: answer.model } : null;
}

/**
 * Calls Gemini, trying the next model when one is retired (404) or has no
 * quota (429). With `json`, asks for a JSON-only reply.
 */
async function askGemini(
  apiKey: string,
  parts: object[],
  json = false,
  opts: { system?: string | null; temperature?: number | null; preferredModel?: string | null } = {},
): Promise<{ text: string; model: string } | null> {
  const candidates = await candidateModels(apiKey);
  const models = opts.preferredModel ? [...new Set([opts.preferredModel, ...candidates])] : candidates;
  for (const model of models) {
    const generationConfig: Record<string, unknown> = {};
    if (json) generationConfig.responseMimeType = "application/json";
    if (typeof opts.temperature === "number") generationConfig.temperature = opts.temperature;
    const response = await fetch(`${GEMINI_API}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ parts }],
        ...(opts.system ? { systemInstruction: { parts: [{ text: opts.system }] } } : {}),
        ...(Object.keys(generationConfig).length ? { generationConfig } : {}),
      }),
    });
    const result = await response.json().catch(() => null);
    const text: string | undefined = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (response.ok && text) return { text, model };

    lastGeminiError = `${model} ${response.status}: ${result?.error?.message ?? (text ? "" : "empty answer")}`.slice(0, 500);
    console.error("Gemini request failed:", lastGeminiError);
    // Busy or rate-limited: wait a moment and try the next model. Other errors (bad key, no credit) stop here.
    if (![404, 429, 500, 503].includes(response.status)) break;
    if (response.status !== 404) await new Promise((r) => setTimeout(r, 1200));
  }
  return null;
}

/** Last Gemini error, saved with failed chain logs so problems show up in the admin. */
let lastGeminiError = "";

function noteFailure(result: { output: string | null; logs: { response: string | null; ok: boolean }[] }) {
  const last = result.logs.at(-1);
  if (!result.output && last && !last.ok && !last.response && lastGeminiError) last.response = `ERROR ${lastGeminiError}`;
}

function geminiKey(): string {
  // The Vercel project stores the key as `geminiapikey`; GEMINI_API_KEY also works locally.
  const apiKey = process.env.GEMINI_API_KEY || process.env.geminiapikey;
  if (!apiKey) redirect("/lounge?error=AI+generation+is+not+configured+yet+(missing+Gemini+API+key).");
  return apiKey;
}

/* ------------------------------------------------------------------ */
/* Spot Finder: mood in, AI place recommendations out, members vote. */
/* ------------------------------------------------------------------ */

type Spot = import("@/lib/captions").Spot;

type About = { current_area: string | null; favorite_spot: string | null; style?: string[] } | null;

/** Extra fields every answer must carry. Added to the last chain step (and the fallback prompt). */
function formatNote(count: number, avoidTypes: string[] = [], origin = "Midtown Manhattan") {
  return [
    `FORMAT (required): reply with JSON only, an array of exactly ${count} object(s) with keys`,
    '"name" (real place name), "area" (neighborhood), "cross" (nearest cross streets, e.g. "34th St & 5th Ave"),',
    '"why" (one warm, short sentence, max 18 words, spoken to the person: why it fits their mood),',
    '"price" (one of "Free", "$", "$$", "$$$"),',
    '"type" (1-2 words, e.g. Cafe, Park, Museum, Bookstore, Restaurant, Bar, Market, Viewpoint, Gallery, Activity),',
    `"travel" (travel time from ${origin} by subway or on foot, e.g. "15 min · 1 train" or "8 min walk"),`,
    '"best" (best time to go, max 4 words, e.g. "Weekday mornings"),',
    '"kind" ("food" if the main reason to go is eating or drinking, otherwise "see"),',
    '"highlight" (2-6 words: the one dish or drink to order when kind is food, or the one thing not to miss when kind is see).',
    count > 1 ? "Every place must be a DIFFERENT type (for example a park, a cafe and a museum), not three of the same kind. If the mood is clearly about one thing (like dessert or late-night food), keep to that but vary the kind (for example a bakery, an ice cream shop and a dessert cafe)." : "",
    avoidTypes.length ? `Prefer a type different from: ${avoidTypes.join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function spotPrompt(mood: string, count: number, avoid: string[], about: About = null, avoidTypes: string[] = []) {
  const origin = originOf(about);
  return [
    "You recommend real places in New York City to people who find it hard to decide where to go,",
    "or who are new to the city and want to explore. They get around by subway and on foot.",
    `Someone says what they're in the mood for: "${mood}".`,
    aboutText(about),
    `Recommend ${count} specific, real, currently operating places (cafes, parks, museums, bookstores, food spots, viewpoints, activities, etc.) that fit.`,
    "Mix well-known and lesser-known picks, and spread them across neighborhoods when it makes sense.",
    avoid.length ? `Do not repeat any of these: ${avoid.join("; ")}.` : "",
    formatNote(count, avoidTypes, origin),
  ]
    .filter(Boolean)
    .join(" ");
}

function short(value: unknown, max: number) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

function parseSpots(text: string): Spot[] {
  try {
    const data = JSON.parse(text.replace(/^```(?:json)?|```$/g, "").trim());
    const list = Array.isArray(data) ? data : Array.isArray(data?.spots) ? data.spots : [data];
    return list
      .filter((s: Record<string, unknown>) => s && typeof s.name === "string" && typeof s.why === "string")
      .map((s: Record<string, unknown>) => ({
        name: String(s.name).slice(0, 80),
        area: String(s.area ?? "").slice(0, 60),
        why: String(s.why).slice(0, 220),
        price: short(s.price, 6),
        type: short(s.type, 24),
        travel: short(s.travel, 40),
        best: short(s.best, 40),
        highlight: short(s.highlight, 60),
        kind: s.kind === "food" || s.kind === "see" ? s.kind : undefined,
        cross: short(s.cross, 50),
      }));
  } catch {
    return [];
  }
}

const STYLE_TEXT: Record<string, string> = {
  quiet: "prefers quiet, calm places",
  lively: "likes lively places with energy",
  indoor: "prefers indoor places",
  outdoor: "likes being outdoors",
  cheap: "is on a tight budget (free or $ when possible)",
  splurge: "is happy to splurge a little",
};

/** Where travel times are measured from: the person's own area if they gave one, otherwise Midtown. */
function originOf(about: About) {
  const area = about?.current_area;
  return area && area !== "Not in NYC right now" ? area : "Midtown Manhattan";
}

function aboutText(about: About) {
  const style = (about?.style ?? []).map((s) => STYLE_TEXT[s]).filter(Boolean);
  return [
    about?.current_area && about.current_area !== "Not in NYC right now"
      ? `They are based in ${about.current_area}; prefer places that are easy to reach from there.`
      : "",
    about?.favorite_spot ? `Their favorite hangout is ${about.favorite_spot}, so they may like places with a similar feel.` : "",
    style.length ? `Their style: ${style.join("; ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

async function recommendSpots(
  supabase: Awaited<ReturnType<typeof createClient>>,
  mood: string,
  count: number,
  avoid: string[],
  about: About = null,
  slug?: string,
  avoidTypes: string[] = [],
) {
  const apiKey = geminiKey();
  const result = await runChain(
    supabase,
    ({ system, user, json, temperature, preferredModel }) =>
      askGemini(apiKey, [{ text: user }], json, { system, temperature, preferredModel }),
    {
      slug,
      vars: { mood, count: String(count), avoid: avoid.length ? avoid.join("; ") : "none", about: aboutText(about) },
      fallbackPrompt: spotPrompt(mood, count, avoid, about, avoidTypes),
      lastStepNote: formatNote(count, avoidTypes, originOf(about)),
    },
  );
  noteFailure(result);
  const spots = result.output ? parseSpots(result.output).slice(0, count) : [];
  return { spots, model: result.model ?? "unknown", prompt: result.prompt, result };
}

/** "My style" lives in a cookie: no account change needed, and it is easy to clear. */
async function readStyle(): Promise<string[]> {
  const jar = await cookies();
  return (jar.get("sf_style")?.value ?? "").split(",").filter((s) => s in STYLE_TEXT);
}

async function getAbout(supabase: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<About> {
  const style = await readStyle();
  const { data, error } = await supabase
    .from("profiles")
    .select("current_area, favorite_spot")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data) return { current_area: null, favorite_spot: null, style }; // e.g. columns not added yet
  return { ...data, style };
}

/** Save "My style" choices (quiet/lively, indoor/outdoor, cheap/splurge). */
export async function saveStyle(formData: FormData) {
  const picked = formData.getAll("style").map(String).filter((s) => s in STYLE_TEXT);
  const jar = await cookies();
  if (picked.length) jar.set("sf_style", picked.join(","), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  else jar.delete("sf_style");
  revalidatePath("/lounge");
}

/** Ask the AI for `count` picks and store them as a new mood request. Returns the new request id. */
async function makeRequest(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  mood: string,
  avoid: string[] = [],
): Promise<number> {
  const result = await recommendSpots(supabase, mood, 3, avoid, await getAbout(supabase, userId));
  if (result.spots.length === 0) {
    await saveChainLogs(supabase, userId, null, result.result);
    redirect("/lounge?error=The+AI+didn't+answer.+Try+again+in+a+moment.");
  }

  const { data: request, error } = await supabase
    .from("spot_requests")
    .insert({ author_id: userId, mood })
    .select("id")
    .single();
  if (error || !request) {
    console.error("Saving spot request failed:", error?.message);
    redirect("/lounge?error=Couldn't+save+your+request.");
  }

  const { error: spotsError } = await supabase.from("captions").insert(
    result.spots.map((spot) => ({
      request_id: request.id,
      author_id: userId,
      prompt: result.prompt,
      model: result.model,
      content: JSON.stringify(spot),
    })),
  );
  if (spotsError) console.error("Saving spots failed:", spotsError.message);
  // Food photos are added by the results page right after (SpotImageButton), so this returns fast.

  await saveChainLogs(supabase, userId, request.id, result.result);
  return request.id;
}

export async function createSpotRequest(formData: FormData) {
  // A mood tile sends "mood"; the text box sends "mood_text" (the old form sends "mood" too).
  const raw = String(formData.get("mood") || formData.get("mood_text") || "");
  const mood = raw.trim().replace(/\s+/g, " ");
  if (mood.length < 3) redirect("/lounge?error=Tell+us+a+little+more+about+your+mood+(at+least+3+characters).");
  if (mood.length > 200) redirect("/lounge?error=Keep+it+under+200+characters.");

  const { supabase, user } = await requireUser();
  const id = await makeRequest(supabase, user.id, mood);

  revalidatePath("/");
  revalidatePath("/lounge");
  redirect(`/lounge/r/${id}`);
}

/** "Show me 3 new": same mood, three different places. */
export async function moreSpots(formData: FormData) {
  const requestId = Number(formData.get("request_id"));
  const { supabase, user } = await requireUser();
  const { data: request } = await supabase.from("spot_requests").select("id, mood").eq("id", requestId).maybeSingle();
  if (!request) redirect("/lounge?error=That+request+no+longer+exists.");

  const { data: existing } = await supabase.from("captions").select("content").eq("request_id", request.id);
  const avoid = (existing ?? []).flatMap((row) => parseSpots(row.content).map((s) => s.name));
  const id = await makeRequest(supabase, user.id, request.mood, avoid);

  revalidatePath("/lounge");
  redirect(`/lounge/r/${id}`);
}

/** Add one more pick to a request. Returns the new caption id (or null). */
async function addOneSpot(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  request: { id: number; mood: string },
  avoidTypes: string[] = [],
  slug = "suggest-another",
) {
  const { data: existing } = await supabase.from("captions").select("content").eq("request_id", request.id);
  const avoid = (existing ?? []).flatMap((row) => parseSpots(row.content).map((s) => s.name));

  const result = await recommendSpots(supabase, request.mood, 1, avoid, await getAbout(supabase, userId), slug, avoidTypes);
  await saveChainLogs(supabase, userId, request.id, result.result);
  if (result.spots.length === 0) return null;

  const { data: added } = await supabase
    .from("captions")
    .insert({
      request_id: request.id,
      author_id: userId,
      prompt: result.prompt,
      model: result.model,
      content: JSON.stringify(result.spots[0]),
    })
    .select("id")
    .single();
  return added?.id ?? null;
}

export async function suggestAnotherSpot(formData: FormData) {
  const requestId = Number(formData.get("request_id"));
  const { supabase, user } = await requireUser();

  const { data: request } = await supabase.from("spot_requests").select("id, mood").eq("id", requestId).maybeSingle();
  if (!request) redirect("/lounge?error=That+request+no+longer+exists.");

  const added = await addOneSpot(supabase, user.id, request);
  if (!added) redirect(`/lounge/r/${request.id}?error=The+AI+didn't+answer.+Try+again+in+a+moment.`);

  revalidatePath("/lounge");
  redirect(`/lounge/r/${request.id}`);
}

/** ✕ Swap: hide one pick and ask the AI for a different one (ideally a different type of place). */
export async function swapSpot(formData: FormData) {
  const captionId = Number(formData.get("caption_id"));
  const { supabase, user } = await requireUser();

  const { data: caption } = await supabase.from("captions").select("id, request_id").eq("id", captionId).maybeSingle();
  if (!caption?.request_id) redirect("/lounge?error=That+spot+no+longer+exists.");
  const { data: request } = await supabase.from("spot_requests").select("id, mood").eq("id", caption.request_id).maybeSingle();
  if (!request) redirect("/lounge?error=That+request+no+longer+exists.");

  // Types of the picks that stay, so the new one adds variety.
  const { data: siblings } = await supabase.from("captions").select("id, content").eq("request_id", request.id).neq("id", captionId);
  const keepTypes = (siblings ?? []).flatMap((row) => parseSpots(row.content).map((s) => s.type ?? "")).filter(Boolean);

  const added = await addOneSpot(supabase, user.id, request, keepTypes, "suggest-another");
  if (!added) redirect(`/lounge/r/${request.id}?error=The+AI+didn't+answer.+Try+again+in+a+moment.`);

  const { error } = await supabase.from("captions").update({ hidden: true }).eq("id", captionId);
  if (error) console.error("Hiding swapped spot failed:", error.message);

  revalidatePath("/lounge");
  redirect(`/lounge/r/${request.id}`);
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

/** Asks the AI for a caption on a gallery joke and saves it with its prompt. */
export async function generateCaption(formData: FormData) {
  const jokeId = Number(formData.get("joke_id"));
  const { supabase, user } = await requireUser();

  const { data: joke } = await supabase.from("jokes").select("id, title, image_url").eq("id", jokeId).maybeSingle();
  if (!joke) redirect("/lounge?error=That+image+no+longer+exists.");

  const prompt = captionPrompt(`The image is titled "${joke.title}".`);
  const caption = await writeCaption(prompt, joke.image_url);
  if (!caption) redirect("/lounge?error=The+AI+didn't+answer.+Try+again+in+a+moment.");

  const { error } = await supabase
    .from("captions")
    .insert({ joke_id: joke.id, author_id: user.id, prompt, model: caption.model, content: caption.content });
  if (error) {
    console.error("Saving caption failed:", error.message);
    redirect("/lounge?error=Couldn't+save+the+caption.");
  }

  revalidatePath("/");
  revalidatePath("/lounge");
  redirect(`/lounge#joke-${joke.id}`);
}

/**
 * Called after the browser uploads a photo to the `uploads` bucket: records the
 * upload (URL only, never the image bytes) and has the AI caption it.
 */
export async function captionUpload(path: string): Promise<{ ok: boolean; message?: string }> {
  const { supabase, user } = await requireUser();
  if (!path.startsWith(`${user.id}/`) || path.includes("..")) {
    return { ok: false, message: "That upload doesn't belong to you." };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("uploads").getPublicUrl(path);

  const { data: upload, error: uploadError } = await supabase
    .from("uploads")
    .insert({ owner_id: user.id, image_url: publicUrl })
    .select("id")
    .single();
  if (uploadError || !upload) {
    console.error("Saving upload failed:", uploadError?.message);
    return { ok: false, message: "Photo uploaded, but saving it failed." };
  }

  const prompt = captionPrompt("This is a photo a student just uploaded.");
  const caption = await writeCaption(prompt, publicUrl);
  if (caption) {
    const { error } = await supabase
      .from("captions")
      .insert({ upload_id: upload.id, author_id: user.id, prompt, model: caption.model, content: caption.content });
    if (error) console.error("Saving caption failed:", error.message);
  }

  revalidatePath("/");
  revalidatePath("/lounge");
  return caption
    ? { ok: true }
    : { ok: false, message: "Photo saved, but the AI didn't answer. Try “Generate another caption” in a moment." };
}

/** Asks the AI for another caption on an uploaded photo. */
export async function generateUploadCaption(formData: FormData) {
  const uploadId = Number(formData.get("upload_id"));
  const { supabase, user } = await requireUser();

  const { data: upload } = await supabase.from("uploads").select("id, image_url").eq("id", uploadId).maybeSingle();
  if (!upload) redirect("/lounge?error=That+photo+no+longer+exists.");

  const prompt = captionPrompt("This is a photo a student just uploaded.");
  const caption = await writeCaption(prompt, upload.image_url);
  if (!caption) redirect("/lounge?error=The+AI+didn't+answer.+Try+again+in+a+moment.");

  await supabase
    .from("captions")
    .insert({ upload_id: upload.id, author_id: user.id, prompt, model: caption.model, content: caption.content });

  revalidatePath("/");
  revalidatePath("/lounge");
  redirect(`/lounge#upload-${upload.id}`);
}

/** Records the signed-in user's vote (+1 / -1). Voting the same way twice removes the vote. */
export async function vote(formData: FormData) {
  const captionId = Number(formData.get("caption_id"));
  const value = Number(formData.get("value"));
  if (!Number.isInteger(captionId) || (value !== 1 && value !== -1)) return;

  const { supabase, user } = await requireUser();

  const { data: existing } = await supabase
    .from("caption_votes")
    .select("value")
    .eq("caption_id", captionId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing?.value === value) {
    await supabase.from("caption_votes").delete().eq("caption_id", captionId).eq("user_id", user.id);
  } else if (existing) {
    await supabase.from("caption_votes").update({ value }).eq("caption_id", captionId).eq("user_id", user.id);
  } else {
    const { error } = await supabase.from("caption_votes").insert({ caption_id: captionId, user_id: user.id, value });
    if (error) console.error("Vote failed:", error.message);
  }

  // Votes show on the homepage, the members page and the results pages.
  revalidatePath("/");
  revalidatePath("/lounge", "layout");
}

/** Adds a recommended spot to the signed-in user's plan, or removes it if it's already there. */
export async function togglePlan(captionId: number, save: boolean) {
  if (!Number.isInteger(captionId)) return;
  const { supabase, user } = await requireUser();

  if (save) {
    // Plain insert (no upsert: that would need UPDATE rights). Already saved = fine.
    const { error } = await supabase.from("saved_spots").insert({ user_id: user.id, caption_id: captionId });
    if (error && error.code !== "23505") console.error("Saving to plan failed:", error.message);
  } else {
    await supabase.from("saved_spots").delete().eq("user_id", user.id).eq("caption_id", captionId);
  }

  revalidatePath("/");
  revalidatePath("/lounge", "layout");
  revalidatePath("/plan");
}

/* ------------------------------------------------------------------ */
/* Real photos of recommended spots (Wikipedia / Wikimedia Commons).   */
/* ------------------------------------------------------------------ */

type Client = Awaited<ReturnType<typeof createClient>>;

/** Asks Gemini for one signature dish or drink per place (same order), e.g. ["lomo saltado", "matcha latte"]. */
async function pickDishes(supabase: Client, userId: string, requestId: number | null, spots: Spot[]): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.geminiapikey;
  if (!apiKey || spots.length === 0) return [];
  const prompt = [
    "For each New York City place below, decide what one picture should show.",
    'If the place is mainly about food or drink (restaurant, cafe, bakery, bar, food stall, market), use kind "food" and name ONE signature dish or drink to try there, as a common dish name of 2-4 words (e.g. "lomo saltado", "everything bagel", "matcha latte").',
    'Otherwise (museum, gallery, park, bookstore, library, viewpoint, shop, venue), use kind "see" and name the ONE most memorable thing to see there, in 3-8 words (e.g. "Sorolla murals in the main gallery", "the High Line at sunset", "floor-to-ceiling used book stacks"). Never pick food for these places.',
    `Places: ${spots.map((s, i) => `${i + 1}. ${s.name} (${s.area}) - ${s.why}`).join(" ")}`,
    'Reply with JSON only: an array in the same order, one object per place: {"kind": "food" or "see", "subject": "..."}.',
  ].join(" ");
  const started = Date.now();
  const answer = await askGemini(apiKey, [{ text: prompt }], true);
  let dishes: string[] = [];
  try {
    const data = JSON.parse((answer?.text ?? "[]").replace(/^```(?:json)?|```$/g, "").trim());
    // Encoded as "food:<dish>" or "see:<sight>".
    dishes = (Array.isArray(data) ? data : []).map((d) => {
      if (typeof d === "string") return `food:${d.slice(0, 60)}`;
      const subject = String(d?.subject ?? d?.dish ?? "").slice(0, 80);
      return subject ? `${d?.kind === "see" ? "see" : "food"}:${subject}` : "";
    });
  } catch {
    dishes = [];
  }
  const { error } = await supabase.from("llm_responses").insert({
    profile_id: userId,
    spot_request_id: requestId,
    provider_model_id: answer?.model ?? null,
    system_prompt: "Signature dish per spot (for food photos)",
    user_prompt: prompt,
    response: answer?.text ?? null,
    processing_time_seconds: Math.round(((Date.now() - started) / 1000) * 100) / 100,
    succeeded: Boolean(answer),
  });
  if (error) console.error("Logging dish call failed:", error.message);
  return dishes;
}

/** Image-capable Gemini models this key can call, best guess first. */
async function imageModels(apiKey: string): Promise<string[]> {
  if (process.env.GEMINI_IMAGE_MODEL) return [process.env.GEMINI_IMAGE_MODEL];
  const response = await fetch(`${GEMINI_API}/models?pageSize=200`, { headers: { "x-goog-api-key": apiKey } });
  const body = (await response.json().catch(() => null)) as { models?: GeminiModel[] } | null;
  const listed = (body?.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace(/^models\//, ""))
    .filter((name) => name.includes("image") && name.startsWith("gemini"))
    .sort((a, b) => {
      // Cheaper "flash" models first, stable before preview, newest first.
      const rank = (n: string) => (n.includes("flash") ? 0 : 2) + (n.includes("preview") ? 1 : 0);
      return rank(a) - rank(b) || b.localeCompare(a, undefined, { numeric: true });
    });
  return [...new Set([...listed, "gemini-2.5-flash-image"])].slice(0, 3);
}

type ImagePart = { text?: string; inlineData?: { mimeType: string; data: string }; inline_data?: { mime_type: string; data: string } };

/** Generates a food photo with a Gemini image model. Null when the key has no image quota. */
async function generateDishImage(
  supabase: Client,
  userId: string,
  requestId: number | null,
  dish: string,
  spot: Spot,
  kind: "food" | "see" = "food",
): Promise<{ url: string; model: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.geminiapikey;
  if (!apiKey) return null;
  // Different camera setups so pictures of different places don't all look alike.
  const shots = [
    "overhead flat-lay shot on the restaurant's own table, with other plates and hands reaching in",
    "eye-level shot at the counter, the kitchen and staff visible behind it",
    "window-seat shot with the New York street outside the glass",
    "night shot with neon signs and warm light, slightly moody",
    "takeout shot: the food in its box or wrapper held up on the sidewalk outside the storefront",
    "wide shot of the dining room showing the decor, the dish in the foreground",
    "bright daytime shot at an outdoor table or bench nearby",
    "candid shot of friends sharing the dish, the place's interior around them",
  ];
  const seed = [...`${spot.name}${dish}`].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const shot = shots[seed % shots.length];
  const scenes = [
    "wide shot showing the whole space and a few visitors",
    "eye-level shot from where a visitor would stand",
    "golden-hour light with long shadows",
    "quiet early-morning atmosphere",
    "detail shot with the surroundings softly visible",
    "view from the entrance looking in",
  ];
  const prompt =
    kind === "see"
      ? [
          `A realistic photo of ${dish} at ${spot.name}, ${spot.area || "New York City"}.`,
          spot.why ? `Why people go: ${spot.why}` : "",
          "Show the place itself (architecture, interior or landscape) as a visitor would experience it. No food.",
          `Composition: ${scenes[seed % scenes.length]}.`,
          "Photorealistic, no readable text, no logos, no watermark.",
        ]
          .filter(Boolean)
          .join(" ")
      : [
      `A realistic photo of ${dish} at ${spot.name}, ${spot.area || "New York City"}.`,
      spot.why ? `What makes this place special: ${spot.why}` : "",
      "Show what this particular place looks like (its decor, counter, signage style, crowd and neighborhood) so it feels distinct from other restaurants.",
      `Composition: ${shot}.`,
      "Photorealistic, no readable text, no logos, no watermark.",
    ]
      .filter(Boolean)
      .join(" ");

  let image: { bytes: Buffer; mime: string; model: string } | null = null;
  let lastError = "";
  const started = Date.now();
  for (const model of await imageModels(apiKey)) {
    try {
      const response = await fetch(`${GEMINI_API}/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["TEXT", "IMAGE"] } }),
      });
      const result = (await response.json().catch(() => null)) as
        | { candidates?: { content?: { parts?: ImagePart[] } }[]; error?: { message?: string } }
        | null;
      const part = result?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data || p.inline_data?.data);
      if (response.ok && part) {
        const data = part.inlineData?.data ?? part.inline_data!.data;
        image = { bytes: Buffer.from(data, "base64"), mime: part.inlineData?.mimeType ?? part.inline_data?.mime_type ?? "image/png", model };
        break;
      }
      lastError = `${model}: ${response.status} ${result?.error?.message ?? "no image returned"}`;
      if (response.status !== 404 && response.status !== 429 && response.status !== 400) break;
    } catch (error) {
      lastError = `${model}: ${String(error)}`;
    }
  }

  let url: string | null = null;
  if (image) {
    const ext = image.mime.includes("jpeg") ? "jpg" : image.mime.includes("webp") ? "webp" : "png";
    const path = `${userId}/food/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("uploads").upload(path, image.bytes, { contentType: image.mime });
    if (error) lastError = `stored failed: ${error.message}`;
    else url = supabase.storage.from("uploads").getPublicUrl(path).data.publicUrl;
  }

  // Log every image call so it shows up in the admin's LLM responses.
  await supabase.from("llm_responses").insert({
    profile_id: userId,
    spot_request_id: requestId,
    provider_model_id: image?.model ?? null,
    system_prompt: "Food photo (image generation)",
    user_prompt: prompt,
    response: url ?? lastError,
    processing_time_seconds: Math.round(((Date.now() - started) / 1000) * 100) / 100,
    succeeded: Boolean(url),
  });
  return url && image ? { url, model: image.model } : null;
}

/** AI-generated food photo first; a real photo of the dish from Wikipedia if that fails. */
async function saveDishPhoto(
  supabase: Client,
  userId: string,
  captionId: number,
  dish: string,
  spot: Spot,
  requestId: number | null,
): Promise<boolean> {
  if (!dish) return false;
  // dish is "food:<dish>" or "see:<sight>" (plain text = food, for older answers).
  const kind: "food" | "see" = dish.startsWith("see:") ? "see" : "food";
  const subject = dish.replace(/^(food|see):/, "").trim();
  if (!subject) return false;
  const photoKind = kind === "see" ? "scene" : "dish";
  const generated = await generateDishImage(supabase, userId, requestId, subject, spot, kind).catch(() => null);
  const fallback = generated
    ? null
    : kind === "see"
      ? await findPlacePhoto(spot.name, spot.area)
      : await findDishPhoto(subject);
  const photo = generated
    ? { url: generated.url, source: `AI image (${generated.model})`, sourceUrl: null as string | null }
    : fallback
      ? { url: fallback.url, source: fallback.source as string, sourceUrl: fallback.sourceUrl as string | null }
      : null;
  if (!photo) return false;
  const { error } = await supabase.from("spot_images").insert({
    caption_id: captionId,
    image_url: photo.url,
    model: photo.source,
    prompt: kind === "see" ? `See: ${subject}` : `Try: ${subject}`,
    source_url: photo.sourceUrl,
    photo_kind: photoKind,
    profile_id: userId,
  });
  if (error) console.error("Saving food photo failed:", error.message);
  return !error;
}

function spotOf(content: string): Spot | null {
  try {
    const spot = JSON.parse(content) as Spot;
    return spot?.name ? spot : null;
  } catch {
    return null;
  }
}

/** "Show food photo" on an older recommendation. */
export async function findSpotPhoto(captionId: number): Promise<{ ok: boolean; message?: string }> {
  if (!Number.isInteger(captionId)) return { ok: false, message: "Unknown spot." };
  const { supabase, user } = await requireUser();
  const { data: caption } = await supabase.from("captions").select("id, content, request_id").eq("id", captionId).maybeSingle();
  const spot = caption ? spotOf(caption.content) : null;
  if (!caption?.request_id || !spot) return { ok: false, message: "That spot no longer exists." };

  // Newer picks already say what to order / not to miss, which saves one AI call.
  const [dish] = spot.highlight
    ? [`${spot.kind === "food" ? "food" : "see"}:${spot.highlight}`]
    : await pickDishes(supabase, user.id, caption.request_id, [spot]);
  if (!dish) return { ok: false, message: "The AI didn't answer. Try again in a moment." };
  const found = await saveDishPhoto(supabase, user.id, caption.id, dish, spot, caption.request_id);
  if (!found) return { ok: false, message: "Couldn't find a photo for this spot." };
  revalidatePath("/");
  revalidatePath("/lounge");
  revalidatePath(`/lounge/r/${caption.request_id}`);
  revalidatePath("/plan");
  return { ok: true };
}

/** My list: mark a saved spot as "Been there" (or move it back to "Want to go"). */
export async function markVisited(captionId: number, visited: boolean) {
  if (!Number.isInteger(captionId)) return;
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("saved_spots")
    .update({ visited_at: visited ? new Date().toISOString() : null })
    .eq("user_id", user.id)
    .eq("caption_id", captionId);
  if (error) console.error("Marking visited failed:", error.message);
  revalidatePath("/plan");
}

/* ------------------------------------------------------------------
   Plan my evening: the AI chains 2-3 nearby stops into a route.
   ------------------------------------------------------------------ */

type PlanStop = import("@/lib/captions").PlanStop;
type PlanAnswer = { title: string; stops: PlanStop[]; summary: { time?: string; spend?: string; travel?: string } };

const WHEN: Record<string, string> = {
  now: "starting right now (about an hour from now), at whatever time of day it is in New York",
  afternoon: "this afternoon, starting around 1 pm",
  evening: "this evening, starting around 5 pm",
  weekend: "on a relaxed weekend day, starting around 11 am",
  // older plans
  tonight: "this evening, starting around 5 pm",
  saturday: "on a relaxed weekend day, starting around 11 am",
  sunday: "on a relaxed weekend day, starting around 11 am",
};

function planPrompt(mood: string, picks: Spot[], when: string, about: string, keep?: PlanStop[], replaceIndex?: number) {
  const list = picks.map((p) => `${p.name} (${p.type ?? "place"}, ${p.area})`).join("; ");
  return [
    "You plan outings in New York City for people who don't like deciding, or who are new to the city.",
    `Mood: "${mood}". Timing: ${WHEN[when] ?? WHEN.now}. It is now ${new Date().toLocaleString("en-US", { timeZone: "America/New_York", weekday: "long", hour: "numeric", minute: "2-digit" })} in New York.`,
    about,
    keep && replaceIndex !== undefined
      ? `Here is the current plan: ${JSON.stringify(keep)}. Replace ONLY stop number ${replaceIndex + 1} ("${keep[replaceIndex]?.name}") with a different real place of a different kind that still fits the mood and is close to the stops before and after it. Keep the other stops exactly as they are, and update times and travel so they still flow.`
      : `Earlier the AI suggested: ${list}. Build a route of 3 stops (2 is fine if it flows better) that are close to each other, so they can walk or take one short subway ride between them. Use at least one of the suggested places, and add real nearby places for the rest. Use different kinds of places (for example a park, then a cafe, then dinner).`,
    "Order the stops so the outing flows (outdoor while it's light, food at meal times, check places are open then). Give realistic start times.",
    'Reply with JSON only: {"title": short friendly title (max 6 words), "stops": [{"time": "4:30 PM", "name": real place name, "area": neighborhood, "cross": nearest cross streets e.g. "34th St & 5th Ave", "type": 1-2 words, "what": one sentence on what to do there (max 18 words), "price": "Free"|"$"|"$$"|"$$$", "travel_next": how to get to the next stop, e.g. "Walk 12 min" (empty for the last stop), "alternates": [2 other real places close by that could replace this stop at the same time, of a different kind, each {"name", "area", "cross", "type", "what", "price"}]}], "summary": {"time": total time e.g. "3 hrs", "spend": rough cost per person e.g. "~$20", "travel": e.g. "Mostly walking"}}',
  ]
    .filter(Boolean)
    .join(" ");
}

function parseAlternates(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((a) => a && typeof a.name === "string")
    .slice(0, 3)
    .map((a: Record<string, unknown>) => ({
      name: String(a.name).slice(0, 80),
      area: short(a.area, 60) ?? "",
      cross: short(a.cross, 50),
      type: short(a.type, 24) ?? "Stop",
      what: short(a.what, 200) ?? "",
      price: short(a.price, 6),
    }));
}

/** Ask for just one replacement stop (small answer, so it's quick). */
function oneStopPrompt(mood: string, stops: PlanStop[], index: number) {
  const before = stops[index - 1];
  const after = stops[index + 1];
  return [
    "You help plan outings in New York City.",
    `Mood: "${mood}". Replace this stop at ${stops[index].time}: "${stops[index].name}" (${stops[index].type}, ${stops[index].area}).`,
    before ? `The stop before is ${before.name} in ${before.area}.` : "",
    after ? `The stop after is ${after.name} in ${after.area}.` : "",
    `Avoid: ${stops.map((s) => s.name).join("; ")}.`,
    "Pick one real, open place of a different kind, close to the neighbouring stops.",
    'Reply with JSON only: {"name", "area", "cross" (nearest cross streets, e.g. "34th St & 5th Ave"), "type" (1-2 words), "what" (one sentence, max 18 words), "price" ("Free"|"$"|"$$"|"$$$")}',
  ]
    .filter(Boolean)
    .join(" ");
}

function parsePlan(text: string | null): PlanAnswer | null {
  if (!text) return null;
  try {
    const data = JSON.parse(text.replace(/^```(?:json)?|```$/g, "").trim());
    const stops = (Array.isArray(data?.stops) ? data.stops : [])
      .filter((s: Record<string, unknown>) => s && typeof s.name === "string")
      .slice(0, 4)
      .map((s: Record<string, unknown>) => ({
        time: short(s.time, 12) ?? "",
        name: String(s.name).slice(0, 80),
        area: short(s.area, 60) ?? "",
        cross: short(s.cross, 50),
        type: short(s.type, 24) ?? "Stop",
        what: short(s.what, 200) ?? "",
        price: short(s.price, 6),
        travel_next: short(s.travel_next, 40),
        alternates: parseAlternates(s.alternates),
      }));
    if (stops.length < 2) return null;
    return {
      title: short(data.title, 60) ?? "Your outing",
      stops,
      summary: {
        time: short(data.summary?.time, 20),
        spend: short(data.summary?.spend, 20),
        travel: short(data.summary?.travel, 30),
      },
    };
  } catch {
    return null;
  }
}

async function askForPlan(supabase: Client, userId: string, requestId: number | null, prompt: string) {
  const apiKey = geminiKey();
  const result = await runChain(
    supabase,
    ({ system, user, json, temperature, preferredModel }) => askGemini(apiKey, [{ text: user }], json, { system, temperature, preferredModel }),
    { slug: "plan-my-evening", vars: {}, fallbackPrompt: prompt },
  );
  noteFailure(result);
  await saveChainLogs(supabase, userId, requestId, result);
  return parsePlan(result.output);
}

/** "Make it a plan": turn a mood's picks into an ordered evening. */
export async function planEvening(formData: FormData) {
  const requestId = Number(formData.get("request_id"));
  const when = String(formData.get("when") ?? "now");
  const { supabase, user } = await requireUser();

  const { data: request } = await supabase.from("spot_requests").select("id, mood").eq("id", requestId).maybeSingle();
  if (!request) redirect("/lounge?error=That+request+no+longer+exists.");
  const { data: rows } = await supabase.from("captions").select("content").eq("request_id", request.id);
  const picks = (rows ?? []).flatMap((r) => parseSpots(r.content));

  const plan = await askForPlan(supabase, user.id, request.id, planPrompt(request.mood, picks, when, aboutText(await getAbout(supabase, user.id))));
  if (!plan) redirect(`/lounge/r/${request.id}?error=The+AI+couldn't+plan+that+one.+Try+again+in+a+moment.`);

  const { data: saved, error } = await supabase
    .from("evening_plans")
    .insert({ author_id: user.id, request_id: request.id, title: plan.title, when_label: when, stops: plan.stops, summary: plan.summary })
    .select("id")
    .single();
  if (error || !saved) {
    console.error("Saving evening plan failed:", error?.message);
    redirect(`/lounge/r/${request.id}?error=Couldn't+save+the+plan.`);
  }
  revalidatePath("/plans");
  redirect(`/plans/${saved.id}`);
}

/** ✕ Swap stop: replace one stop in a plan, keeping the rest. */
export async function swapPlanStop(formData: FormData) {
  const planId = Number(formData.get("plan_id"));
  const index = Number(formData.get("index"));
  const { supabase, user } = await requireUser();

  const { data: plan } = await supabase.from("evening_plans").select("id, request_id, when_label, stops").eq("id", planId).maybeSingle();
  if (!plan) redirect("/plans?error=That+plan+no+longer+exists.");
  const stops = plan.stops as PlanStop[];
  if (!Number.isInteger(index) || index < 0 || index >= stops.length) redirect(`/plans/${plan.id}`);

  const current = stops[index];
  let next: PlanStop | null = null;

  // Fast path: use a backup place the AI suggested when the plan was made (no AI call).
  const [backup, ...rest] = current.alternates ?? [];
  if (backup) {
    const { alternates: _drop, ...old } = current;
    void _drop;
    next = { ...backup, time: current.time, travel_next: current.travel_next, alternates: [...rest, { name: old.name, area: old.area, cross: old.cross, type: old.type, what: old.what, price: old.price }] };
  } else {
    // Older plans have no backups: ask for just one new stop.
    const { data: request } = plan.request_id
      ? await supabase.from("spot_requests").select("mood").eq("id", plan.request_id).maybeSingle()
      : { data: null };
    const apiKey = geminiKey();
    const result = await runChain(
      supabase,
      ({ system, user: prompt, json, temperature, preferredModel }) => askGemini(apiKey, [{ text: prompt }], json, { system, temperature, preferredModel }),
      { slug: "swap-plan-stop", vars: {}, fallbackPrompt: oneStopPrompt(request?.mood ?? "a nice outing", stops, index) },
    );
    noteFailure(result);
    await saveChainLogs(supabase, user.id, plan.request_id, result);
    let found: ReturnType<typeof parseAlternates>[number] | undefined;
    try {
      [found] = result.output ? parseAlternates([JSON.parse(result.output.replace(/^```(?:json)?|```$/g, "").trim())]) : [];
    } catch {
      found = undefined;
    }
    if (found) next = { ...found, time: current.time, travel_next: current.travel_next };
  }
  if (!next) redirect(`/plans/${plan.id}?error=The+AI+didn't+answer.+Try+again.`);

  const updated = stops.map((s, i) => (i === index ? next! : s));
  const { error } = await supabase.from("evening_plans").update({ stops: updated }).eq("id", plan.id);
  if (error) console.error("Updating plan failed:", error.message);
  revalidatePath(`/plans/${plan.id}`);
  redirect(`/plans/${plan.id}`);
}

/** Make a different plan for the same mood and day. */
export async function replan(formData: FormData) {
  const planId = Number(formData.get("plan_id"));
  const when = String(formData.get("when") ?? "");
  const { supabase } = await requireUser();
  const { data: plan } = await supabase.from("evening_plans").select("request_id, when_label").eq("id", planId).maybeSingle();
  if (!plan?.request_id) redirect("/plans");
  const next = new FormData();
  next.set("request_id", String(plan.request_id));
  next.set("when", when || plan.when_label || "now");
  await planEvening(next);
}

export async function deleteEveningPlan(formData: FormData) {
  const planId = Number(formData.get("plan_id"));
  const { supabase } = await requireUser();
  await supabase.from("evening_plans").delete().eq("id", planId);
  revalidatePath("/plans");
  redirect("/plans");
}

/* ------------------------------------------------------------------
   Customize a plan: move, remove, retime, or add a stop
   (from My list or typed in). No AI needed, so it's instant.
   ------------------------------------------------------------------ */
export async function editPlan(formData: FormData) {
  const planId = Number(formData.get("plan_id"));
  const op = String(formData.get("op") ?? "");
  const index = Number(formData.get("index"));
  const { supabase } = await requireUser();

  const { data: plan } = await supabase.from("evening_plans").select("id, stops").eq("id", planId).maybeSingle();
  if (!plan) redirect("/plans?error=That+plan+no+longer+exists.");
  const stops = [...(plan.stops as PlanStop[])];
  const valid = Number.isInteger(index) && index >= 0 && index < stops.length;
  // Travel between stops is no longer known once the order changes.
  const clearTravel = (...at: number[]) => at.forEach((i) => stops[i] && (stops[i] = { ...stops[i], travel_next: "" }));

  if (op === "up" && valid && index > 0) {
    [stops[index - 1], stops[index]] = [stops[index], stops[index - 1]];
    [stops[index - 1].time, stops[index].time] = [stops[index].time, stops[index - 1].time];
    clearTravel(index - 2, index - 1, index);
  } else if (op === "down" && valid && index < stops.length - 1) {
    [stops[index + 1], stops[index]] = [stops[index], stops[index + 1]];
    [stops[index + 1].time, stops[index].time] = [stops[index].time, stops[index + 1].time];
    clearTravel(index - 1, index, index + 1);
  } else if (op === "remove" && valid && stops.length > 1) {
    stops.splice(index, 1);
    clearTravel(index - 1);
  } else if (op === "time" && valid) {
    const time = String(formData.get("time") ?? "").trim().slice(0, 12);
    if (time) stops[index] = { ...stops[index], time };
  } else if (op === "add") {
    const fromList = String(formData.get("from_list") ?? "");
    let stop: PlanStop | null = null;
    if (fromList) {
      const { data: caption } = await supabase.from("captions").select("content").eq("id", Number(fromList)).maybeSingle();
      const spot = caption ? parseSpots(caption.content)[0] : undefined;
      if (spot) stop = { time: "", name: spot.name, area: spot.area, cross: spot.cross, type: spot.type ?? "Stop", what: spot.why, price: spot.price };
    } else {
      const name = String(formData.get("name") ?? "").trim().slice(0, 80);
      const area = String(formData.get("area") ?? "").trim().slice(0, 60);
      if (name) stop = { time: "", name, area, type: "Your pick", what: String(formData.get("note") ?? "").trim().slice(0, 200) };
    }
    if (!stop) redirect(`/plans/${plan.id}?error=Pick+a+place+from+your+list+or+type+a+name.`);
    stop.time = String(formData.get("time") ?? "").trim().slice(0, 12) || "Anytime";
    const where = String(formData.get("where") ?? "end");
    if (where === "end") {
      clearTravel(stops.length - 1);
      stops.push(stop);
    } else {
      const at = Number(where);
      if (Number.isInteger(at) && at >= 0 && at < stops.length) {
        stop.time = String(formData.get("time") ?? "").trim().slice(0, 12) || stops[at].time;
        stops[at] = stop;
        clearTravel(at - 1, at);
      }
    }
  }

  const { error } = await supabase.from("evening_plans").update({ stops }).eq("id", plan.id);
  if (error) console.error("Editing plan failed:", error.message);
  revalidatePath(`/plans/${plan.id}`);
  redirect(`/plans/${plan.id}`);
}
