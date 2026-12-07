import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { IconBadge } from "@/components/Icon";
import { PendingOverlay } from "@/components/PendingOverlay";
import { SpotCard } from "@/components/SpotCard";
import { getCaptions, getSavedIds, getSpotRequest, parseSpot } from "@/lib/captions";
import { getCurrentUser } from "@/lib/profile";
import { moreSpots, planEvening, suggestAnotherSpot } from "../../actions";

export const metadata: Metadata = { title: "Your picks | Spot Finder NYC" };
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
  const types = [...new Set(spots.map((c) => parseSpot(c.content)?.type).filter(Boolean))];

  return (
    <main className="b-page">
      <div className="b-panel">
        <div className="b-results-head">
          <div>
            <Link href="/lounge" className="b-back">
              ← Moods
            </Link>
            <h1 className="b-h1">{request.mood}</h1>
            <div className="b-chips">
              <span className="b-pill b-pill-gray">{spots.length} picks</span>
              {types.map((t) => (
                <span key={t} className="b-pill b-pill-gray">
                  {t}
                </span>
              ))}
              {!isMine && <span className="b-pill b-pill-pink">From someone else</span>}
            </div>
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

        <div className="b-results-foot">
          <form action={planEvening} className="b-make-plan">
            <span className="b-sticker">New</span>
            <input type="hidden" name="request_id" value={request.id} />
            <div>
              <p className="b-tile-group">MAKE IT A PLAN</p>
              <h2>Plan my outing</h2>
              <p>Any time of day: the AI turns these into 2–3 nearby stops, in order, with times and the walk in between.</p>
            </div>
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
            <button type="submit" className="b-btn b-btn-dark">
              Plan it →
            </button>
            <PendingOverlay steps={["Looking at your picks…", "Finding stops close together…", "Working out the timing…", "Adding the walks in between…", "Almost there…"]} />
          </form>

          <section className="b-not-feeling">
            <div>
              <h2>Not feeling it?</h2>
              <p>Get three completely new places for the same mood, or start over.</p>
            </div>
            <div className="b-not-feeling-actions">
              <form action={moreSpots}>
                <input type="hidden" name="request_id" value={request.id} />
                <button type="submit" className="b-btn b-btn-lime">
                  Show me 3 new
                </button>
                <PendingOverlay steps={["Skipping these ones…", "Picking 3 new places…", "Checking travel times…", "Almost there…"]} />
              </form>
              {isMine && (
                <form action={suggestAnotherSpot}>
                  <input type="hidden" name="request_id" value={request.id} />
                  <button type="submit" className="b-btn b-btn-ghost-dark">
                    ＋ One more pick
                  </button>
                  <PendingOverlay steps={["Finding one more…", "Writing why it fits…", "Almost there…"]} />
                </form>
              )}
              <Link href="/lounge" className="b-btn b-btn-ghost-dark">
                Change mood
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
