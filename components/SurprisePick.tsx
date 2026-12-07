"use client";

import { useState } from "react";

type Pick = { name: string; area: string; maps: string };

/** "Surprise me": picks another saved place right here, without reloading the page. */
export function SurprisePick({ picks, start }: { picks: Pick[]; start: number }) {
  const [index, setIndex] = useState(start);
  const pick = picks[index] ?? picks[0];

  function again() {
    if (picks.length < 2) return;
    let next = index;
    while (next === index) next = Math.floor(Math.random() * picks.length);
    setIndex(next);
  }

  return (
    <>
      <p>Can&apos;t choose? We picked one from your list:</p>
      <p className="b-surprise-pick" aria-live="polite">
        {pick.name}
        {pick.area && <small>{pick.area}</small>}
      </p>
      <a className="b-btn b-btn-dark b-btn-block" href={pick.maps} target="_blank" rel="noopener noreferrer">
        Let&apos;s go ↗
      </a>
      {picks.length > 1 && (
        <button type="button" className="b-btn b-btn-ghost b-btn-block" onClick={again}>
          Surprise me again
        </button>
      )}
    </>
  );
}
