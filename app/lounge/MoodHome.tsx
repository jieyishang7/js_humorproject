import Link from "next/link";
import { FoodFace, type Expression } from "@/components/FoodFace";
import { PendingOverlay } from "@/components/PendingOverlay";
import { createSpotRequest } from "./actions";

const FEELINGS: { label: string; face: Expression; fill: string; mood: string }[] = [
  { label: "Tired", face: "sleepy", fill: "#E5CCF4", mood: "I'm tired: somewhere cozy where I can sit and recharge" },
  { label: "Chill", face: "calm", fill: "#D3E6F6", mood: "Chill and slow, nothing planned, just wander a bit" },
  { label: "Happy", face: "happy", fill: "#E3F3A0", mood: "In a great mood: something fun and a little special" },
  { label: "Curious", face: "wow", fill: "#F9E7A6", mood: "Curious: show me a part of NYC I haven't seen" },
  { label: "Social", face: "cheeky", fill: "#F7D4E3", mood: "Feeling social: somewhere fun to go with friends" },
];

const TILES: { group: string; label: string; face: Expression; bg: string; ink: string; mood: string }[] = [
  { group: "EXPLORE", label: "Hidden museums", face: "wow", bg: "#E3F3A0", ink: "#4A5A12", mood: "Small, lesser-known museums or galleries worth the trip" },
  { group: "WITH PEOPLE", label: "Cheap first date", face: "cheeky", bg: "#F7D4E3", ink: "#7A2E50", mood: "Cheap first date" },
  { group: "EAT & DRINK", label: "Late-night food", face: "happy", bg: "#F9E7A6", ink: "#6E5410", mood: "Late-night food after a deadline" },
  { group: "WEATHER", label: "Rainy day", face: "calm", bg: "#D3E6F6", ink: "#25507A", mood: "Rainy day: cozy indoor places, under $15" },
  { group: "UNWIND", label: "Read somewhere cozy", face: "sleepy", bg: "#D6F0E0", ink: "#24603E", mood: "A cozy spot to read for a few hours" },
  { group: "WITH PEOPLE", label: "Show my parents around", face: "happy", bg: "#E5CCF4", ink: "#5A3E70", mood: "Show my parents around" },
];

/**
 * The bento home. One form: the text box and every mood tile submit to the
 * same AI action, and the food friends cover the wait.
 */
export function MoodHome({
  firstName,
  side,
}: {
  firstName: string;
  side: React.ReactNode;
}) {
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
          <p className="b-sub">Tap a mood. We&apos;ll pick three different places. You just show up.</p>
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
              <FoodFace expression={f.face} fill={f.fill} size={52} />
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <div className="b-bento">
        <button type="submit" name="mood" value="Somewhere quiet to clear my head: a walk, a slow cafe or a quiet museum" className="b-tile b-tile-hero">
          <span className="b-tile-head">
            <span className="b-pill b-pill-white b-pill-line">Tonight&apos;s pick for you</span>
            <span className="b-round-arrow" aria-hidden="true">→</span>
          </span>
          <span className="b-tile-hero-face">
            <FoodFace expression="calm" fill="#FFFFFF" size={110} />
          </span>
          <span>
            <span className="b-tile-group" style={{ color: "#5A3E70" }}>UNWIND</span>
            <span className="b-tile-hero-title">Clear my head</span>
            <span className="b-tile-hero-sub">A river walk, a slow café, a quiet museum.</span>
          </span>
        </button>

        {TILES.map((t) => (
          <button key={t.label} type="submit" name="mood" value={t.mood} className="b-tile" style={{ background: t.bg }}>
            <span className="b-tile-head">
              <span className="b-tile-group" style={{ color: t.ink }}>
                {t.group}
              </span>
              <FoodFace expression={t.face} fill="#FFFFFF" size={46} />
            </span>
            <span className="b-tile-label">{t.label}</span>
          </button>
        ))}

        {side}
      </div>

      <PendingOverlay steps={["Reading your mood…", "Picking 3 different places…", "Checking travel from Columbia…", "Writing why you'll love them…", "Almost there…"]} />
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
