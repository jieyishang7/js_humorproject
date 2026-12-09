import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MoodTags } from "@/components/MoodTags";
import { SpotCard } from "@/components/SpotCard";
import { getCaptions, getSavedIds, getSpotRequests } from "@/lib/captions";
import { getCurrentUser } from "@/lib/profile";

export const metadata: Metadata = { title: "Get inspired | Spot Finder" };

const PAGE = 8;

/** Everyone's recent moods with all their picks, so people can browse and ♥ (rate) them. */
export default async function EveryonePage({ searchParams }: { searchParams: Promise<{ page?: string; sort?: string }> }) {
  const { page, sort } = await searchParams;
  const top = sort !== "new";
  const { user } = await getCurrentUser();
  if (!user) redirect("/login");

  const current = Math.max(1, Number(page) || 1);
  const [all, captions, savedIds] = await Promise.all([getSpotRequests(500), getCaptions(user.id), getSavedIds(user.id)]);
  // Most loved: moods whose picks got the most ♥. Newest: by date.
  const love = (id: number) => captions.filter((c) => c.request_id === id && !c.hidden).reduce((sum, c) => sum + Math.max(0, c.score), 0);
  const ordered = top ? [...all].sort((a, b) => love(b.id) - love(a.id) || b.created_at.localeCompare(a.created_at)) : all;
  const requests = ordered.slice((current - 1) * PAGE, current * PAGE + 1);
  const hasMore = requests.length > PAGE;
  const shown = requests.slice(0, PAGE);
  const link = (p: number) => `/everyone?page=${p}${top ? "" : "&sort=new"}`;
  const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });

  return (
    <main className="b-page">
      <div className="b-panel">
        <div className="b-results-head">
          <div>
            <h1 className="b-h1">Get inspired</h1>
            <p className="b-sub">What other people asked, and the AI&apos;s picks. ♥ the good ones, or save them to your list.</p>
          </div>
          <nav className="b-tabs" aria-label="Sort">
            <Link href="/everyone" data-active={top}>
              Most loved
            </Link>
            <Link href="/everyone?sort=new" data-active={!top}>
              Newest
            </Link>
          </nav>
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
                  <MoodTags mood={request.mood} />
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
            <Link href={link(current - 1)} className="b-btn b-btn-outline">
              ← Newer
            </Link>
          )}
          {hasMore && (
            <Link href={link(current + 1)} className="b-btn b-btn-dark">
              Show more →
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
