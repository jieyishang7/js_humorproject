"use client";

import { useMemo, useState } from "react";
import { IconBadge } from "@/components/Icon";
import { GROUP_STYLE, MOOD_IDEAS, type MoodGroup } from "@/lib/moods";

const GROUPS: (MoodGroup | "All")[] = ["All", "Unwind", "Explore", "With people", "Eat & drink", "Weather"];

/** Small seeded shuffle, so the server render and the browser agree on the first pick. */
function shuffled<T>(items: T[], seed: number) {
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Mood tiles from a big pool: filter by group, or shuffle for new ideas. Each tile submits the form. */
export function MoodTiles({ seed, usual }: { seed: number; usual: string | null }) {
  const [group, setGroup] = useState<MoodGroup | "All">("All");
  const [round, setRound] = useState(0);

  const tiles = useMemo(() => {
    const pool = group === "All" ? MOOD_IDEAS : MOOD_IDEAS.filter((m) => m.group === group);
    return shuffled(pool, seed + round * 7919).slice(0, usual && group === "All" ? 5 : 6);
  }, [group, round, seed, usual]);

  return (
    <div className="b-tiles-wrap">
      <div className="b-tiles-bar">
        <div className="b-groups" role="tablist" aria-label="Mood groups">
          {GROUPS.map((g) => (
            <button key={g} type="button" role="tab" aria-selected={group === g} className="b-group" onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
        </div>
        <button type="button" className="b-btn b-btn-outline b-btn-sm" onClick={() => setRound((r) => r + 1)}>
          Shuffle ideas
        </button>
      </div>

      <div className="b-tiles">
        {usual && group === "All" && (
          <button type="submit" name="mood" value={usual} className="b-tile b-tile-usual">
            <IconBadge name="heart" size={48} />
            <span>
              <span className="b-tile-group" style={{ color: "#55555E" }}>
                YOUR USUAL
              </span>
              <span className="b-tile-label">“{usual}”</span>
            </span>
          </button>
        )}
        {tiles.map((t) => {
          const style = GROUP_STYLE[t.group];
          return (
            <button key={t.label} type="submit" name="mood" value={t.mood} className="b-tile" style={{ background: style.bg }}>
              <IconBadge name={t.icon} size={48} />
              <span>
                <span className="b-tile-group" style={{ color: style.ink }}>
                  {t.group.toUpperCase()}
                </span>
                <span className="b-tile-label">{t.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
