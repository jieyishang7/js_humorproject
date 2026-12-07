import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SpotCard } from "@/components/SpotCard";
import { getCaptions, getSavedIds, getSpotRequests } from "@/lib/captions";
import { getCurrentUser } from "@/lib/profile";

export const metadata: Metadata = { title: "Everyone | Spot Finder" };

const PAGE = 8;

/** Everyone's recent moods with all their picks, so people can browse and ♥ (rate) them. */
export default async function EveryonePage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page } = await searchParams;
  const { user } = await getCurrentUser();
  if (!user) redirect("/login");

  const current = Math.max(1, Number(page) || 1);
  const [requests, captions, savedIds] = await Promise.all([
    getSpotRequests(PAGE + 1, (current - 1) * PAGE),
    getCaptions(user.id),
    getSavedIds(user.id),
  ]);
  const hasMore = requests.length > PAGE;
  const shown = requests.slice(0, PAGE);
  const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });

  return (
    <main className="b-page">
      <div className="b-panel">
        <div className="b-results-head">
          <div>
            <h1 className="b-h1">What everyone asked</h1>
            <p className="b-sub">Browse other people&apos;s moods and the AI&apos;s picks. ♥ the good ones, or save them to your list.</p>
          </div>
        </div>

        {shown.map((request) => {
          const spots = captions
            .filter((c) => c.request_id === request.id && !c.hidden)
            .sort((a, b) => a.created_at.localeCompare(b.created_at));
          if (spots.length === 0) return null;
          return (
            <section key={request.id} className="b-everyone">
              <div className="b-everyone-head">
                <Link href={`/lounge/r/${request.id}`}>
                  <h2>“{request.mood}”</h2>
                </Link>
                <span className="b-pill b-pill-gray">
                  {request.author_id === user.id ? "You" : "Someone"} · {date(request.created_at)}
                </span>
              </div>
              <div className="b-results">
                {spots.slice(0, 3).map((caption, i) => (
                  <SpotCard key={caption.id} caption={caption} index={i} signedIn saved={savedIds.has(caption.id)} compact />
                ))}
              </div>
            </section>
          );
        })}

        <div className="b-pager">
          {current > 1 && (
            <Link href={`/everyone?page=${current - 1}`} className="b-btn b-btn-outline">
              ← Newer
            </Link>
          )}
          {hasMore && (
            <Link href={`/everyone?page=${current + 1}`} className="b-btn b-btn-dark">
              Show more →
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
