import { createClient } from "@/lib/supabase/server";

export type Caption = {
  id: number;
  joke_id: number | null;
  upload_id: number | null;
  request_id: number | null;
  content: string;
  created_at: string;
  score: number;
  myVote: -1 | 0 | 1;
  imageUrl: string | null;
  image: { url: string; label: string; source: string; link: string | null } | null;
  hidden: boolean;
};

export type Upload = { id: number; image_url: string; created_at: string };

/**
 * All captions with their vote totals and the current user's own vote, best first
 * (ties: newest first). Pass null for signed-out visitors. Returns [] if the
 * database refuses (e.g. signed-out visitors without read access).
 */
export async function getCaptions(userId: string | null, opts: { requestId?: number } = {}): Promise<Caption[]> {
  const supabase = await createClient();
  const columns = "id, joke_id, upload_id, request_id, content, created_at, caption_votes(value, user_id)";
  const query = (cols: string) => {
    let q = supabase.from("captions").select(cols).order("created_at", { ascending: false });
    if (opts.requestId) q = q.eq("request_id", opts.requestId);
    return q;
  };
  // "hidden" marks spots swapped out with ✕. Older databases may not have the column yet.
  let res = await query(`${columns}, hidden`);
  if (res.error) res = await query(columns);
  const { data, error } = res;

  if (error || !data) {
    console.error("Could not load captions:", error?.message);
    return [];
  }

  // Pictures of recommended spots (newest per spot). Optional: ignored if the table is missing.
  type ImageRow = { caption_id: number; image_url: string; model: string | null; prompt: string | null; source_url: string | null; photo_kind: string | null };
  const images = new Map<number, Caption["image"]>();
  let imageQuery = supabase
    .from("spot_images")
    .select("caption_id, image_url, model, prompt, source_url, photo_kind")
    .in("photo_kind", ["dish", "scene"])
    .order("created_datetime_utc", { ascending: true });
  if (opts.requestId) imageQuery = imageQuery.in("caption_id", (data as unknown as { id: number }[]).map((r) => r.id));
  const { data: imageRows } = await imageQuery;
  for (const img of (imageRows ?? []) as ImageRow[]) {
    images.set(img.caption_id, { url: img.image_url, label: img.prompt ?? "Photo", source: img.model ?? "Wikipedia", link: img.source_url });
  }

  type Row = {
    id: number;
    joke_id: number | null;
    upload_id: number | null;
    request_id: number | null;
    content: string;
    created_at: string;
    hidden?: boolean | null;
    caption_votes: { value: number; user_id: string }[] | null;
  };
  return (data as unknown as Row[])
    .map((row) => {
      const votes = row.caption_votes ?? [];
      const mine = userId ? (votes.find((v) => v.user_id === userId)?.value ?? 0) : 0;
      return {
        id: row.id,
        joke_id: row.joke_id,
        upload_id: row.upload_id,
        request_id: row.request_id,
        content: row.content,
        created_at: row.created_at,
        score: votes.reduce((sum, v) => sum + v.value, 0),
        myVote: mine as Caption["myVote"],
        imageUrl: images.get(row.id)?.url ?? null,
        image: images.get(row.id) ?? null,
        hidden: Boolean(row.hidden),
      };
    })
    .sort((a, b) => b.score - a.score || b.created_at.localeCompare(a.created_at));
}

/** Photos members have uploaded, newest first. */
export async function getUploads(): Promise<Upload[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("uploads")
    .select("id, image_url, created_at")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    console.error("Could not load uploads:", error.message);
    return [];
  }
  return data;
}

export type SpotRequest = { id: number; mood: string; created_at: string; author_id?: string };

/** Recent "what are you in the mood for?" requests, newest first. */
export async function getSpotRequests(limit = 30, offset = 0): Promise<SpotRequest[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("spot_requests")
    .select("id, mood, created_at, author_id")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("Could not load spot requests:", error.message);
    return [];
  }
  return data;
}

export type Spot = {
  name: string;
  area: string;
  why: string;
  price?: string;
  /** Newer picks also carry these (older ones may not). */
  type?: string;
  travel?: string;
  best?: string;
  highlight?: string;
  kind?: "food" | "see";
  /** Nearest cross streets, e.g. "34th St & 5th Ave". */
  cross?: string;
};

/** One mood request, if the user can see it. */
export async function getSpotRequest(id: number): Promise<SpotRequest | null> {
  if (!Number.isInteger(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("spot_requests").select("id, mood, created_at, author_id").eq("id", id).maybeSingle();
  return data;
}

/** The user's own recent moods, newest first. */
export async function getMyRequests(userId: string, limit = 6): Promise<SpotRequest[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("spot_requests")
    .select("id, mood, created_at")
    .eq("author_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

/** Google Maps search link for a spot. */
export function mapsLink(spot: Pick<Spot, "name" | "area">) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spot.name} ${spot.area} New York`)}`;
}

/** A recommendation is stored as JSON in captions.content; older captions are plain text. */
export function parseSpot(content: string): Spot | null {
  try {
    const spot = JSON.parse(content);
    return spot && typeof spot.name === "string" ? spot : null;
  } catch {
    return null;
  }
}

/** Caption ids the user has added to their plan. Empty if signed out or the table is missing. */
export async function getSavedIds(userId: string | null): Promise<Set<number>> {
  if (!userId) return new Set();
  const supabase = await createClient();
  const { data, error } = await supabase.from("saved_spots").select("caption_id").eq("user_id", userId);
  if (error) {
    console.error("Could not load plan:", error.message);
    return new Set();
  }
  return new Set(data.map((row) => row.caption_id as number));
}

export type PlanItem = {
  caption_id: number;
  created_at: string;
  visited_at: string | null;
  content: string;
  mood: string | null;
  request_id: number | null;
  image: { url: string; label: string } | null;
};

/** The user's saved spots, newest first, with the mood they came from and a photo. */
export async function getPlan(userId: string): Promise<PlanItem[]> {
  const supabase = await createClient();
  const base: string = "caption_id, created_at, captions(content, request_id, spot_requests(mood))";
  const load = (cols: string) => supabase.from("saved_spots").select(cols).eq("user_id", userId).order("created_at", { ascending: false });
  // visited_at ("Been there") is newer; fall back if the column isn't there yet.
  let res = await load(`${base}, visited_at`);
  if (res.error) res = await load(base);
  const { data, error } = res;
  if (error || !data) {
    console.error("Could not load plan:", error?.message);
    return [];
  }
  type Row = {
    caption_id: number;
    created_at: string;
    visited_at?: string | null;
    captions: unknown;
  };
  const rows = data as unknown as Row[];
  const ids = rows.map((r) => r.caption_id);
  const images = new Map<number, { url: string; label: string }>();
  if (ids.length) {
    const { data: imgs } = await supabase
      .from("spot_images")
      .select("caption_id, image_url, prompt")
      .in("caption_id", ids)
      .in("photo_kind", ["dish", "scene"])
      .order("created_datetime_utc", { ascending: true });
    for (const img of (imgs ?? []) as { caption_id: number; image_url: string; prompt: string | null }[]) {
      images.set(img.caption_id, { url: img.image_url, label: img.prompt ?? "Photo" });
    }
  }
  return rows.map((row) => {
    const caption = (Array.isArray(row.captions) ? row.captions[0] : row.captions) as
      | { content: string; request_id: number | null; spot_requests: { mood: string } | { mood: string }[] | null }
      | null;
    const request = Array.isArray(caption?.spot_requests) ? caption?.spot_requests[0] : caption?.spot_requests;
    return {
      caption_id: row.caption_id,
      created_at: row.created_at,
      visited_at: row.visited_at ?? null,
      content: caption?.content ?? "",
      mood: request?.mood ?? null,
      request_id: caption?.request_id ?? null,
      image: images.get(row.caption_id) ?? null,
    };
  });
}

export type PlanStop = {
  time: string;
  name: string;
  area: string;
  type: string;
  what: string;
  price?: string;
  /** Nearest cross streets, e.g. "34th St & 5th Ave". */
  cross?: string;
  travel_next?: string;
  /** Backup places for this slot, so ✕ Swap stop is instant. */
  alternates?: { name: string; area: string; type: string; what: string; price?: string; cross?: string }[];
};
export type EveningPlan = {
  id: number;
  title: string;
  when_label: string | null;
  request_id: number | null;
  stops: PlanStop[];
  summary: { time?: string; spend?: string; travel?: string } | null;
  created_at: string;
};

/** The user's "Plan my evening" plans, newest first. Empty if the table is missing. */
export async function getEveningPlans(userId: string): Promise<EveningPlan[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("evening_plans")
    .select("id, title, when_label, request_id, stops, summary, created_at")
    .eq("author_id", userId)
    .order("created_at", { ascending: false });
  if (error) return [];
  return data as EveningPlan[];
}

export async function getEveningPlan(id: number): Promise<EveningPlan | null> {
  if (!Number.isInteger(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("evening_plans")
    .select("id, title, when_label, request_id, stops, summary, created_at")
    .eq("id", id)
    .maybeSingle();
  return (data as EveningPlan | null) ?? null;
}

/**
 * Photos the AI already made for past picks, grouped by the friend icon of the
 * place type (park, cafe, museum...). Used to illustrate the idea tiles for free.
 */
export async function getIdeaPhotos(iconOf: (type: string | undefined) => string): Promise<Record<string, string[]>> {
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("spot_images")
    .select("caption_id, image_url, photo_kind")
    .in("photo_kind", ["dish", "scene"])
    .order("created_datetime_utc", { ascending: false })
    .limit(400);
  const rows = (images ?? []) as { caption_id: number; image_url: string; photo_kind: string }[];
  if (!rows.length) return {};
  const { data: caps } = await supabase.from("captions").select("id, content").in("id", rows.map((r) => r.caption_id));
  const typeOf = new Map(((caps ?? []) as { id: number; content: string }[]).map((c) => [c.id, parseSpot(c.content)?.type]));
  const out: Record<string, string[]> = {};
  for (const row of rows) {
    const icon = iconOf(typeOf.get(row.caption_id));
    (out[icon] ??= []).push(row.image_url);
  }
  return out;
}
