import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FoodFace, PASTELS, faceForType } from "@/components/FoodFace";
import { PlanButton } from "@/components/PlanButton";
import { VisitedButton } from "@/components/VisitedButton";
import { getPlan, mapsLink, parseSpot } from "@/lib/captions";
import { getCurrentUser } from "@/lib/profile";

export const metadata: Metadata = { title: "My list | Spot Finder NYC" };

/** Members-only: saved spots, split into "Want to go" and "Been there". */
export default async function MyListPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/login");

  const list = await getPlan(user.id);
  const want = list.filter((item) => !item.visited_at);
  const been = list.filter((item) => item.visited_at);
  const showBeen = tab === "been";
  const items = showBeen ? been : want;
  const surprise = want.length ? want[Math.floor(Math.random() * want.length)] : null;
  const surpriseSpot = surprise ? parseSpot(surprise.content) : null;

  return (
    <main className="b-page">
      <div className="b-panel">
        <div className="b-results-head">
          <div>
            <h1 className="b-h1">Your list{profile?.first_name ? `, ${profile.first_name}` : ""}</h1>
            <p className="b-sub">Places you saved. Tick them off when you go.</p>
          </div>
          <nav className="b-tabs" aria-label="List">
            <Link href="/plan" data-active={!showBeen}>
              Want to go · {want.length}
            </Link>
            <Link href="/plan?tab=been" data-active={showBeen}>
              Been there · {been.length}
            </Link>
          </nav>
        </div>

        <div className="b-list-layout">
          {items.length === 0 ? (
            <div className="b-empty">
              <FoodFace expression={showBeen ? "sleepy" : "happy"} fill="#E3F3A0" size={80} />
              <p>{showBeen ? "Nothing ticked off yet. Go explore!" : "Nothing saved yet. Tap ＋ Want to go on a pick you like."}</p>
              <Link href="/lounge" className="b-btn b-btn-dark">
                Find places
              </Link>
            </div>
          ) : (
            <ul className="b-list">
              {items.map((item, i) => {
                const spot = parseSpot(item.content);
                const face = faceForType(spot?.type, i);
                return (
                  <li key={item.caption_id} className="b-list-card" style={{ background: PASTELS[i % PASTELS.length] }}>
                    <div className="b-list-photo">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image.url} alt={item.image.label} loading="lazy" referrerPolicy="no-referrer" />
                      ) : (
                        <FoodFace expression={face} fill="#FFFFFF" size={64} />
                      )}
                      {spot?.type && <span className="b-pill b-pill-white">{spot.type}</span>}
                    </div>
                    <div className="b-list-body">
                      {item.mood && (
                        <Link href={item.request_id ? `/lounge/r/${item.request_id}` : "/lounge"} className="b-from">
                          FROM “{item.mood}”
                        </Link>
                      )}
                      <h3>
                        {spot?.name ?? item.content}
                        {spot?.price && <span className="b-price">{spot.price}</span>}
                      </h3>
                      {spot && (
                        <p className="b-spot-area">
                          {spot.area}
                          {spot.travel ? ` · ${spot.travel}` : ""}
                        </p>
                      )}
                      {spot && <p className="b-list-why">{spot.highlight ? `${spot.kind === "food" ? "Must try" : "Don't miss"}: ${spot.highlight}. ` : ""}{spot.best ? `Best: ${spot.best}.` : spot.why}</p>}
                      <div className="b-spot-actions">
                        <VisitedButton captionId={item.caption_id} visited={Boolean(item.visited_at)} />
                        {spot && (
                          <a className="b-btn b-btn-outline b-btn-sm" href={mapsLink(spot)} target="_blank" rel="noopener noreferrer">
                            Maps ↗
                          </a>
                        )}
                        <span className="b-remove">
                          <PlanButton captionId={item.caption_id} saved signedIn removable />
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <aside className="b-surprise">
            <FoodFace expression="wow" fill="#FFFFFF" size={72} />
            <h2>Free this weekend?</h2>
            {surpriseSpot ? (
              <>
                <p>Can&apos;t choose? We picked one from your list:</p>
                <p className="b-surprise-pick">{surpriseSpot.name}</p>
                <a className="b-btn b-btn-dark b-btn-block" href={mapsLink(surpriseSpot)} target="_blank" rel="noopener noreferrer">
                  Let&apos;s go ↗
                </a>
                <a href={`/plan?s=${surprise!.caption_id}`} className="b-btn b-btn-ghost b-btn-block">
                  🎲 Surprise me again
                </a>
              </>
            ) : (
              <>
                <p>Save a few places and we&apos;ll pick one for you when you can&apos;t decide.</p>
                <Link href="/lounge" className="b-btn b-btn-dark b-btn-block">
                  Find places
                </Link>
              </>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
