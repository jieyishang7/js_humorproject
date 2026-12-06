import { mapsLink, parseSpot, type Caption } from "@/lib/captions";
import { swapSpot } from "@/app/lounge/actions";
import { FoodFace, PASTELS, faceForType } from "./FoodFace";
import { PlanButton } from "./PlanButton";
import { PendingOverlay, SubmitButton } from "./PendingOverlay";
import { SpotImageButton } from "./SpotImageButton";
import { VoteButtons } from "./VoteButtons";

type Props = {
  caption: Caption;
  index: number;
  signedIn: boolean;
  saved: boolean;
  /** Show the ✕ swap button (only on your own results). */
  swappable?: boolean;
  compact?: boolean;
};

/** "See: X" / "Try: X" (photo labels) -> the black pill on the photo. */
function highlightLabel(caption: Caption, kind?: string, highlight?: string) {
  const label = caption.image?.label ?? "";
  if (label.startsWith("See: ")) return `Don't miss: ${label.slice(5)}`;
  if (label.startsWith("Try: ")) return `Must try: ${label.slice(5)}`;
  if (highlight) return `${kind === "food" ? "Must try" : "Don't miss"}: ${highlight}`;
  return null;
}

/** One AI pick as a pastel card: AI photo, why it fits, travel + best time, ♥ rating, save, swap. */
export function SpotCard({ caption, index, signedIn, saved, swappable = false, compact = false }: Props) {
  const spot = parseSpot(caption.content);
  const bg = PASTELS[index % PASTELS.length];
  if (!spot) {
    return (
      <article className="b-spot" style={{ background: bg }}>
        <p className="b-spot-why">{caption.content}</p>
        <VoteButtons captionId={caption.id} score={caption.score} myVote={caption.myVote} signedIn={signedIn} />
      </article>
    );
  }
  const face = faceForType(spot.type, index);
  const pill = highlightLabel(caption, spot.kind, spot.highlight);

  return (
    <article className="b-spot" data-compact={compact} style={{ background: bg }}>
      <div className="b-spot-photo">
        {caption.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={caption.image.url} alt={caption.image.label} loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <div className="b-spot-photo-empty">
            <FoodFace expression={face} fill="#FFFFFF" size={84} />
            {signedIn && caption.request_id !== null && <SpotImageButton captionId={caption.id} />}
          </div>
        )}
        <div className="b-spot-photo-top">
          {spot.type && <span className="b-pill b-pill-white">{spot.type}</span>}
          {swappable && (
            <form action={swapSpot}>
              <input type="hidden" name="caption_id" value={caption.id} />
              <SubmitButton className="b-swap" busy="…">
                <span aria-hidden="true">✕</span>
                <span className="sr-only">Swap this pick for a different one</span>
              </SubmitButton>
              <PendingOverlay steps={["Swapping this one…", "Finding a different kind of place…", "Almost there…"]} />
            </form>
          )}
        </div>
        {pill && <span className="b-pill b-pill-dark b-spot-highlight">{pill}</span>}
      </div>

      <div className="b-spot-body">
        <div className="b-spot-title">
          <span className="b-spot-face">
            <FoodFace expression={face} fill="#FFFFFF" size={40} />
          </span>
          <div>
            <h3>
              {spot.name}
              {spot.price && <span className="b-price">{spot.price}</span>}
            </h3>
            <p className="b-spot-area">{spot.area}</p>
          </div>
        </div>

        <p className="b-why">
          <strong>Why it fits you · </strong>
          {spot.why}
        </p>

        {(spot.travel || spot.best) && (
          <div className="b-facts">
            {spot.travel && <span className="b-pill b-pill-white">🚇 {spot.travel}</span>}
            {spot.best && <span className="b-pill b-pill-white">🕓 {spot.best}</span>}
          </div>
        )}

        <div className="b-spot-actions">
          <VoteButtons captionId={caption.id} score={caption.score} myVote={caption.myVote} signedIn={signedIn} />
          <a className="b-link" href={mapsLink(spot)} target="_blank" rel="noopener noreferrer">
            Maps ↗
          </a>
          {caption.request_id !== null && <PlanButton captionId={caption.id} saved={saved} signedIn={signedIn} />}
        </div>
      </div>
    </article>
  );
}
