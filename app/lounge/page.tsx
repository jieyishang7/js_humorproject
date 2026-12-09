import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCaptions, getMyRequests, getPlan, parseSpot } from "@/lib/captions";
import { IconBadge, PASTELS, iconForType } from "@/components/Icon";
import { cookies } from "next/headers";
import { saveStyle } from "./actions";
import { getCurrentUser, isProfileComplete } from "@/lib/profile";
import { tagsForMood } from "@/lib/moods";
import { MoodHome } from "./MoodHome";

export const metadata: Metadata = { title: "Discover | Spot Finder" };


/**
 * Members-only home. proxy.ts already sends signed-out visitors to /login;
 * the check here is a second line of defence, and also makes sure the
 * user has filled in their name first.
 */
/** Short label for a past mood: its tag if it has one, else the first few words. */
function shortMood(mood: string) {
  const tags = tagsForMood(mood);
  if (tags) return tags[tags.length - 1].label;
  return mood.length > 32 ? `${mood.slice(0, 30)}…` : mood;
}

export default async function LoungePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isProfileComplete(profile)) redirect("/welcome");

  const [mine, captions, list, jar] = await Promise.all([getMyRequests(user.id, 20), getCaptions(user.id), getPlan(user.id), cookies()]);
  const waiting = list.filter((item) => !item.visited_at).length;
  const style = new Set((jar.get("sf_style")?.value ?? "").split(","));
  // Recent moods: newest 3, without repeats.
  const recent = mine.filter((r, i) => mine.findIndex((m) => m.mood === r.mood) === i).slice(0, 3);
  const firstSpot = (requestId: number) => {
    const first = captions.filter((c) => c.request_id === requestId && !c.hidden).sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
    return first ? parseSpot(first.content) : null;
  };
  const seed = Math.floor(Math.random() * 100000);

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
          usual={null}
          side={null}
        />

        <section className="b-section">
          <h2 className="b-h2">Your recent moods</h2>
          <ul className="b-recent">
            {recent.map((request, i) => {
              const spot = firstSpot(request.id);
              return (
                <li key={request.id}>
                  <Link href={`/lounge/r/${request.id}`} className="b-recent-item" style={{ background: PASTELS[i % PASTELS.length] }}>
                    <IconBadge name={iconForType(spot?.type)} size={40} />
                    <span>
                      <strong>{shortMood(request.mood)}</strong>
                      {spot && <span>{spot.name}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href="/plan" className="b-recent-item b-recent-list">
                <IconBadge name="list" size={40} />
                <span>
                  <strong>My list</strong>
                  <span>
                    {waiting} {waiting === 1 ? "place" : "places"} waiting for you
                  </span>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          </ul>
        </section>

        <form action={saveStyle} className="b-style">
          <div>
            <h2 className="b-h3">My style</h2>
            <p className="b-sub-sm">Optional. The AI keeps these in mind for every pick.</p>
          </div>
          <div className="b-style-chips">
            {[
              ["quiet", "Quiet"],
              ["lively", "Lively"],
              ["indoor", "Indoor"],
              ["outdoor", "Outdoor"],
              ["cheap", "Cheap"],
              ["splurge", "Treat myself"],
            ].map(([value, label]) => (
              <label key={value} className="b-chip">
                <input type="checkbox" name="style" value={value} defaultChecked={style.has(value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <button type="submit" className="b-btn b-btn-outline b-btn-sm">
            Save style
          </button>
        </form>
      </div>
    </main>
  );
}
