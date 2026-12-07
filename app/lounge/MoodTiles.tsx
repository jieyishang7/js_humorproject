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
export function MoodTiles({ seed }: { seed: number; usual?: string | null }) {
  const [group, setGroup] = useState<MoodGroup | "All">("All");
  const [round, setRound] = useState(0);

  const tiles = useMemo(() => {
    const pool = group === "All" ? MOOD_IDEAS : MOOD_IDEAS.filter((m) => m.group === group);
    // Prefer six different characters, so the grid doesn't show two suns.
    const picked: typeof pool = [];
    const icons = new Set<string>();
    for (const idea of shuffled(pool, seed + round * 7919)) {
      if (picked.length === 6) break;
      if (icons.has(idea.icon)) continue;
      icons.add(idea.icon);
      picked.push(idea);
    }
    for (const idea of shuffled(pool, seed + round * 7919)) {
      if (picked.length === 6) break;
      if (!picked.includes(idea)) picked.push(idea);
    }
    return picked;
  }, [group, round, seed]);

  return (
    <div className="b-tiles-wrap">
      <div className="b-tiles-bar">
        <div className="b-groups" role="tablist" aria-label="Mood groups">
          {GROUPS.map((g) => (
            <button key={g} type="button" role="tab" aria-selected={group === g} className="b-group" onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
          <button type="button" className="b-group b-shuffle" onClick={() => setRound((r) => r + 1)} aria-label="Shuffle ideas">
            ↻ Shuffle
          </button>
        </div>
      </div>

      <div className="b-tiles">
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
