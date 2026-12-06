import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FoodFace } from "@/components/FoodFace";
import { SpotCard } from "@/components/SpotCard";
import { getCaptions, getEveningPlans, getMyRequests, getPlan, getSavedIds, getSpotRequests, parseSpot } from "@/lib/captions";
import { getCurrentUser, isProfileComplete } from "@/lib/profile";
import { saveStyle } from "./actions";
import { MoodHome, MyListTile } from "./MoodHome";

export const metadata: Metadata = { title: "Discover | Spot Finder NYC" };

const STYLE_PAIRS = [
  [
    { value: "quiet", label: "🤫 Quiet" },
    { value: "lively", label: "🎉 Lively" },
  ],
  [
    { value: "indoor", label: "🏠 Indoor" },
    { value: "outdoor", label: "🌳 Outdoor" },
  ],
  [
    { value: "cheap", label: "💸 Cheap" },
    { value: "splurge", label: "✨ Treat myself" },
  ],
];

/**
 * Members-only home. proxy.ts already sends signed-out visitors to /login;
 * the check here is a second line of defence, and also makes sure the
 * user has filled in their name first.
 */
export default async function LoungePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isProfileComplete(profile)) redirect("/welcome");

  const [captions, everyone, mine, savedIds, plans, list, jar] = await Promise.all([
    getCaptions(user.id),
    getSpotRequests(8),
    getMyRequests(user.id, 6),
    getSavedIds(user.id),
    getEveningPlans(user.id),
    getPlan(user.id),
    cookies(),
  ]);
  const style = new Set((jar.get("sf_style")?.value ?? "").split(","));
  const waiting = list.filter((item) => !item.visited_at).length;
  const latestPlan = plans[0];
  const spots = captions.filter((c) => c.request_id !== null && !c.hidden);

  // Community feed: the best-liked pick of each recent mood (everyone's, like before).
  const feed = everyone
    .map((request) => ({ request, top: spots.find((c) => c.request_id === request.id) }))
    .filter((row) => row.top)
    .slice(0, 6);

  const planCard = (
    <section className="b-tile b-tile-dark b-plan-tile">
      <span className="b-sticker">New: Plan my evening</span>
      <div className="b-tile-head">
        <h2>{latestPlan ? latestPlan.title : "Plan my evening"}</h2>
        {latestPlan && <span className="b-pill b-pill-lime">{latestPlan.stops.length} stops</span>}
      </div>
      {latestPlan ? (
        <ol className="b-mini-stops">
          {latestPlan.stops.slice(0, 3).map((stop, i) => (
            <li key={i}>
              <span style={{ color: ["#E3F3A0", "#F7D4E3", "#F9E7A6"][i] }}>{stop.time}</span>
              {stop.name}
            </li>
          ))}
        </ol>
      ) : (
        <p className="b-plan-tile-text">Pick a mood, then tap “Make it a plan”. The AI chains 2–3 nearby stops into an evening, with times and walking in between.</p>
      )}
      <Link href={latestPlan ? `/plans/${latestPlan.id}` : "/plans"} className="b-btn b-btn-lime b-btn-block">
        {latestPlan ? "Open plan" : "How it works"}
      </Link>
    </section>
  );

  return (
    <main className="b-page">
      <div className="b-panel">
        {error && (
          <p className="b-notice" role="alert">
            {error}
          </p>
        )}

        <MoodHome
          firstName={profile?.first_name ?? "there"}
          side={
            <>
              {planCard}
              <MyListTile count={waiting} />
            </>
          }
        />

        <form action={saveStyle} className="b-style">
          <div>
            <h2 className="b-h3">My style</h2>
            <p className="b-sub-sm">Optional. The AI keeps these in mind for every pick.</p>
          </div>
          <div className="b-style-chips">
            {STYLE_PAIRS.flat().map((option) => (
              <label key={option.value} className="b-chip">
                <input type="checkbox" name="style" value={option.value} defaultChecked={style.has(option.value)} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <button type="submit" className="b-btn b-btn-outline b-btn-sm">
            Save style
          </button>
        </form>

        {mine.length > 0 && (
          <section className="b-section">
            <h2 className="b-h2">Your recent moods</h2>
            <ul className="b-recent">
              {mine.map((request, i) => {
                const first = spots.find((c) => c.request_id === request.id);
                const name = first ? parseSpot(first.content)?.name : null;
                return (
                  <li key={request.id}>
                    <Link href={`/lounge/r/${request.id}`} className="b-recent-item" style={{ background: ["#E5CCF4", "#E3F3A0", "#F7D4E3", "#F9E7A6", "#D3E6F6", "#D6F0E0"][i % 6] }}>
                      <FoodFace expression={(["calm", "happy", "wow", "cheeky", "sleepy"] as const)[i % 5]} fill="#FFFFFF" size={36} />
                      <span>
                        <strong>“{request.mood}”</strong>
                        {name && <span>{name} and more</span>}
                      </span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {feed.length > 0 && (
          <section className="b-section">
            <div className="b-section-head">
              <h2 className="b-h2">Picks from everyone</h2>
              <p className="b-sub-sm">Other students&apos; moods. ♥ the picks that look good.</p>
            </div>
            <div className="b-feed">
              {feed.map(({ request, top }, i) => (
                <div key={request.id} className="b-feed-item">
                  <Link href={`/lounge/r/${request.id}`} className="b-feed-mood">
                    “{request.mood}” <span aria-hidden="true">→</span>
                  </Link>
                  <SpotCard caption={top!} index={i + 1} signedIn saved={savedIds.has(top!.id)} compact />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
