import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { IconBadge, PASTELS, iconForType } from "@/components/Icon";
import { SpotCard } from "@/components/SpotCard";
import { getCaptions, getEveningPlans, getMyRequests, getPlan, getSavedIds, getSpotRequests, parseSpot } from "@/lib/captions";
import { getCurrentUser, isProfileComplete } from "@/lib/profile";
import { saveStyle } from "./actions";
import { MoodHome, MyListTile } from "./MoodHome";

export const metadata: Metadata = { title: "Discover | Spot Finder" };

const STYLE_PAIRS = [
  [
    { value: "quiet", label: "Quiet" },
    { value: "lively", label: "Lively" },
  ],
  [
    { value: "indoor", label: "Indoor" },
    { value: "outdoor", label: "Outdoor" },
  ],
  [
    { value: "cheap", label: "Cheap" },
    { value: "splurge", label: "Treat myself" },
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
    getSpotRequests(300),
    getMyRequests(user.id, 40),
    getSavedIds(user.id),
    getEveningPlans(user.id),
    getPlan(user.id),
    cookies(),
  ]);
  // "Your usual": the mood asked most often (at least twice).
  const counts = new Map<string, number>();
  for (const r of mine) counts.set(r.mood, (counts.get(r.mood) ?? 0) + 1);
  const [usualMood, usualCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  const usual = usualCount >= 2 ? usualMood : null;
  // Recent moods: newest 4, without repeats.
  const recent = mine.filter((r, i) => mine.findIndex((m) => m.mood === r.mood) === i).slice(0, 4);
  const seed = Math.floor(Math.random() * 100000);
  const style = new Set((jar.get("sf_style")?.value ?? "").split(","));
  const waiting = list.filter((item) => !item.visited_at).length;
  const latestPlan = plans[0];
  const spots = captions.filter((c) => c.request_id !== null && !c.hidden);

  // Highlights: the most-loved picks from other people's moods (one per place, best first).
  const moodOf = new Map(everyone.map((r) => [r.id, r]));
  const seen = new Set<string>();
  const feed = spots
    .filter((c) => c.score > 0)
    .filter((c) => {
      const request = moodOf.get(c.request_id!);
      return request && request.author_id !== user.id;
    })
    .sort((a, b) => b.score - a.score || b.created_at.localeCompare(a.created_at))
    .filter((c) => {
      const name = parseSpot(c.content)?.name ?? c.content;
      if (seen.has(name)) return false;
      seen.add(name);
      return true;
    })
    .slice(0, 6)
    .map((top) => ({ request: moodOf.get(top.request_id!)!, top }));

  const planCard = (
    <section className="b-tile b-plan-tile2">
      <div className="b-tile-head">
        <span className="b-tile-group" style={{ color: "#5A3E70" }}>
          {latestPlan ? "YOUR LATEST PLAN" : "PLAN MY OUTING"}
        </span>
        {latestPlan && <span className="b-pill b-pill-white">{latestPlan.stops.length} stops</span>}
      </div>
      <h2>{latestPlan ? latestPlan.title : "Turn picks into an outing"}</h2>
      {latestPlan ? (
        <ol className="b-mini-stops2">
          {latestPlan.stops.slice(0, 3).map((stop, i) => (
            <li key={i}>
              <span>{stop.time}</span>
              {stop.name}
            </li>
          ))}
        </ol>
      ) : (
        <p className="b-plan-tile-text2">Pick a mood, then tap “Plan my outing”: 2–3 nearby stops, in order, with times.</p>
      )}
      <Link href={latestPlan ? `/plans/${latestPlan.id}` : "/plans"} className="b-btn b-btn-dark b-btn-sm b-btn-block">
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
          seed={seed}
          usual={usual}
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

        {recent.length > 0 && (
          <section className="b-section">
            <h2 className="b-h2">Your recent moods</h2>
            <ul className="b-recent">
              {recent.map((request, i) => {
                const first = spots.find((c) => c.request_id === request.id);
                const spot = first ? parseSpot(first.content) : null;
                return (
                  <li key={request.id}>
                    <Link href={`/lounge/r/${request.id}`} className="b-recent-item" style={{ background: PASTELS[i % PASTELS.length] }}>
                      <IconBadge name={iconForType(spot?.type)} size={40} />
                      <span>
                        <strong>{request.mood}</strong>
                        {spot && <span>{spot.name}</span>}
                      </span>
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
              <div>
                <h2 className="b-h2">Highlights from other people</h2>
                <p className="b-sub-sm">The most-loved picks right now. ♥ the ones you like too.</p>
              </div>
              <Link href="/everyone" className="b-btn b-btn-outline b-btn-sm">
                Get inspired →
              </Link>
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
