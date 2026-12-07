import Link from "next/link";
import { IconBadge, type IconName } from "@/components/Icon";
import { PendingOverlay } from "@/components/PendingOverlay";
import { heroFor } from "@/lib/moods";
import { createSpotRequest } from "./actions";
import { MoodTiles } from "./MoodTiles";

const FEELINGS: { label: string; icon: IconName; fill: string; mood: string }[] = [
  { label: "Tired", icon: "moon", fill: "#E5CCF4", mood: "I'm tired: somewhere cozy where I can sit and recharge" },
  { label: "Chill", icon: "cafe", fill: "#D3E6F6", mood: "Chill and slow, nothing planned, just wander a bit" },
  { label: "Happy", icon: "sun", fill: "#F9E7A6", mood: "In a great mood: something fun and a little special" },
  { label: "Curious", icon: "compass", fill: "#E3F3A0", mood: "Curious: show me a part of NYC I haven't seen" },
  { label: "Social", icon: "users", fill: "#F7D4E3", mood: "Feeling social: somewhere fun to go with friends" },
];


/**
 * The bento home. One form: the text box and every mood tile submit to the
 * same AI action, and the food friends cover the wait.
 */
export function MoodHome({
  firstName,
  side,
  seed,
  usual,
}: {
  firstName: string;
  side: React.ReactNode;
  /** Random seed from the server, so the shuffled tiles match after hydration. */
  seed: number;
  /** The user's most-asked mood, shown as "Your usual". */
  usual: string | null;
}) {
  const hero = heroFor();
  return (
    <form action={createSpotRequest} className="b-home">
      <div className="b-home-top">
        <div>
          <h1 className="b-h1">
            Hi {firstName}! Where to today?
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#F9D65C" stroke="#151515" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6Z" />
            </svg>
          </h1>
          <p className="b-sub">Tap a mood, tap an idea, or just tell us. We&apos;ll pick three different places.</p>
        </div>
        <label className="b-search">
          <span className="sr-only">Describe your mood</span>
          <input name="mood_text" placeholder="Or tell us in your words…" maxLength={200} autoComplete="off" />
          <button type="submit" className="b-btn b-btn-dark">
            Go
          </button>
        </label>
      </div>

      <section className="b-feelings" aria-label="How are you feeling?">
        <span className="b-feelings-q">How are you feeling right now?</span>
        <div className="b-feelings-row">
          {FEELINGS.map((f) => (
            <button key={f.label} type="submit" name="mood" value={f.mood} className="b-feeling">
              <span className="b-feeling-bar" style={{ background: f.fill }} aria-hidden="true" />
              <span>
                <small>Feeling</small>
                {f.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="b-home-grid">
        <button type="submit" name="mood" value={hero.mood} className="b-tile b-tile-hero">
          <span className="b-tile-head">
            <span className="b-pill b-pill-white b-pill-line">{hero.when} · pick for you</span>
            <span className="b-round-arrow" aria-hidden="true">→</span>
          </span>
          <span className="b-tile-hero-face">
            <IconBadge name={hero.icon} size={96} />
          </span>
          <span>
            <span className="b-tile-group" style={{ color: "#5A3E70" }}>{hero.group.toUpperCase()}</span>
            <span className="b-tile-hero-title">{hero.title}</span>
            <span className="b-tile-hero-sub">{hero.sub}</span>
          </span>
        </button>

        <MoodTiles seed={seed} usual={usual} />

        <div className="b-home-side">{side}</div>
      </div>

      <PendingOverlay steps={["Reading your mood…", "Picking 3 different places…", "Checking travel times…", "Writing why you'll love them…", "Almost there…"]} />
    </form>
  );
}

export function MyListTile({ count }: { count: number }) {
  return (
    <Link href="/plan" className="b-tile b-tile-gray">
      <span className="b-tile-group" style={{ color: "#55555E" }}>
        MY LIST
      </span>
      <span className="b-tile-count">
        <span>
          <strong>{count}</strong>
          <span>{count === 1 ? "place" : "places"} waiting for you</span>
        </span>
        <span className="b-round-arrow" aria-hidden="true">
          →
        </span>
      </span>
    </Link>
  );
}
