import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { IconBadge } from "@/components/Icon";
import { PendingOverlay } from "@/components/PendingOverlay";
import { MoodTitle } from "@/components/MoodTags";
import { SpotCard } from "@/components/SpotCard";
import { getCaptions, getSavedIds, getSpotRequest } from "@/lib/captions";
import { getCurrentUser } from "@/lib/profile";
import { moreSpots, planEvening } from "../../actions";

export const metadata: Metadata = { title: "Your picks | Spot Finder" };
// Swapping or planning waits for the AI; give it room.
export const maxDuration = 60;

/** Results for one mood: three pastel cards, swap, reroll, and "Make it a plan". */
export default async function ResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const { user } = await getCurrentUser();
  if (!user) redirect("/login");

  const request = await getSpotRequest(Number(id));
  if (!request) notFound();

  const [captions, savedIds] = await Promise.all([getCaptions(user.id, { requestId: request.id }), getSavedIds(user.id)]);
  // Keep the AI's order (oldest first) so swapped-in picks land at the end.
  const spots = captions.filter((c) => !c.hidden).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const isMine = request.author_id === user.id;

  return (
    <main className="b-page">
      <div className="b-panel">
        <div className="b-results-head">
          <div>
            <Link href="/lounge" className="b-back">
              ← Moods
            </Link>
            <MoodTitle mood={request.mood} />
            {!isMine && (
              <div className="b-chips">
                <span className="b-pill b-pill-pink">From someone else</span>
              </div>
            )}
          </div>
          <p className="b-sub b-results-tip">
            {isMine ? "Not into one? Tap ✕ and the AI swaps just that one." : "♥ the ones you like, or save them to your list."}
          </p>
        </div>

        {error && (
          <p className="b-notice" role="alert">
            {error}
          </p>
        )}

        {spots.length === 0 ? (
          <div className="b-empty">
            <IconBadge name="sparkles" bg="#E5CCF4" size={72} />
            <p>The AI is still thinking. Refresh in a moment.</p>
          </div>
        ) : (
          <div className="b-results">
            {spots.map((caption, i) => (
              <SpotCard key={caption.id} caption={caption} index={i} signedIn saved={savedIds.has(caption.id)} swappable={isMine} />
            ))}
          </div>
        )}

        <form action={planEvening} className="b-plan-cta">
          <input type="hidden" name="request_id" value={request.id} />
          <div className="b-plan-cta-text">
            <h2>Like these? Make it a plan.</h2>
            <p>The AI puts 2–3 nearby stops in order, with times and the walk in between.</p>
            <fieldset className="b-when">
              <legend className="sr-only">When?</legend>
              {[
                ["now", "Right now"],
                ["afternoon", "This afternoon"],
                ["evening", "This evening"],
                ["weekend", "Weekend"],
              ].map(([value, label], i) => (
                <label key={value}>
                  <input type="radio" name="when" value={value} defaultChecked={i === 0} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
          </div>
          <button type="submit" className="b-btn b-btn-dark b-plan-cta-btn">
            Plan it →
          </button>
          <PendingOverlay steps={["Looking at your picks…", "Finding stops close together…", "Working out the timing…", "Adding the walks in between…", "Almost there…"]} />
        </form>

        <div className="b-not-feeling-line">
          <span>Not feeling it?</span>
          <form action={moreSpots}>
            <input type="hidden" name="request_id" value={request.id} />
            <button type="submit" className="b-link-btn b-link-btn-ink">
              Show me 3 new
            </button>
            <PendingOverlay steps={["Skipping these ones…", "Picking 3 new places…", "Almost there…"]} />
          </form>
          <span aria-hidden="true">·</span>
          <Link href="/lounge" className="b-link-btn b-link-btn-ink">
            Change mood
          </Link>
        </div>
      </div>
    </main>
  );
}
