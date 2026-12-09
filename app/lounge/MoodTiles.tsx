"use client";

import { useMemo, useState } from "react";
import { IconBadge } from "@/components/Icon";
import { GROUP_STYLE, MOOD_IDEAS, type MoodGroup } from "@/lib/moods";

const COUNT = 3;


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
export function MoodTiles({ seed, photos = {} }: { seed: number; usual?: string | null; photos?: Record<string, string[]> }) {
  const group: MoodGroup | "All" = "All";
  const [round, setRound] = useState(0);

  const tiles = useMemo(() => {
    const pool = group === "All" ? MOOD_IDEAS : MOOD_IDEAS.filter((m) => m.group === group);
    // Prefer six different characters, so the grid doesn't show two suns.
    const picked: typeof pool = [];
    const icons = new Set<string>();
    for (const idea of shuffled(pool, seed + round * 7919)) {
      if (picked.length === COUNT) break;
      if (icons.has(idea.icon)) continue;
      icons.add(idea.icon);
      picked.push(idea);
    }
    for (const idea of shuffled(pool, seed + round * 7919)) {
      if (picked.length === COUNT) break;
      if (!picked.includes(idea)) picked.push(idea);
    }
    return picked;
  }, [group, round, seed]);

  // A past AI photo of the same kind of place (stable per idea, so it doesn't flicker).
  const photoFor = (icon: string, label: string) => {
    const list = photos[icon];
    if (!list?.length) return null;
    let h = 0;
    for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return list[h % list.length];
  };

  return (
    <div className="b-tiles-wrap">
      <div className="b-tiles-bar">
        <span className="b-tiles-q">Or try an idea</span>
        <button type="button" className="b-group b-shuffle" onClick={() => setRound((r) => r + 1)} aria-label="Shuffle ideas">
          ↻ Shuffle
        </button>
      </div>

      <div className="b-tiles">
        {tiles.map((t) => {
          const style = GROUP_STYLE[t.group];
          return (
            <button key={t.label} type="submit" name="mood" value={t.mood} className="b-tile b-tile-photo" style={{ background: style.bg }}>
              {photoFor(t.icon, t.label) ? (
                <span className="b-tile-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoFor(t.icon, t.label)!} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  <IconBadge name={t.icon} size={44} className="b-tile-img-badge" />
                </span>
              ) : (
                <IconBadge name={t.icon} size={48} />
              )}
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
