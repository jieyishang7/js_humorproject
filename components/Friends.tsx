/**
 * Spot Finder's little NYC friends: flat, outlined characters with kawaii
 * faces. One for every kind of place (tree, museum, book, coffee, ...), not
 * only food. Drawn on a 64×64 grid; the badge supplies the background.
 */
import type { ReactNode } from "react";

const INK = "#151515";

type Mood = "happy" | "calm" | "wow" | "wink";

/** Shared face: eyes, pink cheeks, small mouth. */
function Face({ x, y, mood = "happy", s = 1 }: { x: number; y: number; mood?: Mood; s?: number }) {
  const dx = 7 * s;
  return (
    <g>
      <ellipse cx={x - dx - 3.5 * s} cy={y + 5 * s} rx={3.4 * s} ry={2 * s} fill="#FF9DBB" opacity="0.9" />
      <ellipse cx={x + dx + 3.5 * s} cy={y + 5 * s} rx={3.4 * s} ry={2 * s} fill="#FF9DBB" opacity="0.9" />
      <g fill="none" stroke={INK} strokeWidth={2.2 * s} strokeLinecap="round">
        {mood === "happy" && <path d={`M${x - dx - 3 * s} ${y} q${3 * s} ${-4 * s} ${6 * s} 0 M${x + dx - 3 * s} ${y} q${3 * s} ${-4 * s} ${6 * s} 0`} />}
        {mood === "calm" && <path d={`M${x - dx - 3 * s} ${y} q${3 * s} ${3 * s} ${6 * s} 0 M${x + dx - 3 * s} ${y} q${3 * s} ${3 * s} ${6 * s} 0`} />}
        {mood === "wink" && <path d={`M${x + dx - 3 * s} ${y} q${3 * s} ${-4 * s} ${6 * s} 0`} />}
        <path d={`M${x - 3 * s} ${y + 5 * s} q${3 * s} ${3 * s} ${6 * s} 0`} />
      </g>
      {mood === "wow" && (
        <>
          <circle cx={x - dx} cy={y} r={3 * s} fill={INK} />
          <circle cx={x + dx} cy={y} r={3 * s} fill={INK} />
          <circle cx={x - dx + 1 * s} cy={y - 1 * s} r={1 * s} fill="#fff" />
          <circle cx={x + dx + 1 * s} cy={y - 1 * s} r={1 * s} fill="#fff" />
        </>
      )}
      {mood === "wink" && <circle cx={x - dx} cy={y} r={2.8 * s} fill={INK} />}
    </g>
  );
}

const line = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const FRIENDS = {
  park: (
    <>
      <rect x="27" y="34" width="10" height="21" rx="3" fill="#B7814A" {...line} />
      <path d="M17 39A10 10 0 0 1 13 22 13 13 0 0 1 32 9 13 13 0 0 1 51 22 10 10 0 0 1 47 39Q32 44 17 39Z" fill="#8FD18F" {...line} />
      <path d="M20 19q3-4 7-5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      <circle cx="45" cy="30" r="2.6" fill="#E4572E" />
      <circle cx="19" cy="31" r="2.2" fill="#E4572E" />
      <Face x={32} y={25} />
    </>
  ),
  museum: (
    <>
      <path d="M9 23 32 10l23 13Z" fill="#FFFFFF" {...line} />
      <rect x="13" y="23" width="38" height="25" fill="#FFF6E0" {...line} />
      <rect x="9" y="48" width="46" height="7" rx="2" fill="#FFFFFF" {...line} />
      <Face x={32} y={33} mood="wow" />
    </>
  ),
  cafe: (
    <>
      <path d="M44 28h3a6 6 0 0 1 0 12h-4" fill="none" {...line} />
      <path d="M15 22h30l-3 30a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3Z" fill="#7FB4E6" {...line} />
      <rect x="13" y="16" width="34" height="7" rx="2" fill="#FFFFFF" {...line} />
      <path d="M24 7q2 3 0 6M32 6q2 3 0 6" fill="none" {...line} strokeWidth={1.8} />
      <Face x={30} y={34} mood="calm" />
    </>
  ),
  book: (
    <>
      <rect x="13" y="11" width="38" height="44" rx="4" fill="#E4572E" {...line} />
      <path d="M20 11v44" fill="none" {...line} />
      <rect x="45" y="15" width="3" height="36" fill="#FFFFFF" stroke="none" />
      <rect x="26" y="17" width="18" height="6" rx="2" fill="#FFF6E0" {...line} strokeWidth={1.6} />
      <Face x={35} y={35} />
    </>
  ),
  food: (
    <>
      <ellipse cx="32" cy="35" rx="23" ry="18" fill="#E9B872" {...line} />
      <ellipse cx="32" cy="39" rx="6" ry="3.5" fill="#FFF6E0" {...line} />
      <path d="M19 25l2-1M28 21h2M40 23l2 1M46 30l1 2" stroke="#FFF6E0" strokeWidth="2" strokeLinecap="round" />
      <Face x={32} y={29} />
    </>
  ),
  pizza: (
    <>
      <path d="M11 15q21-8 42 0L32 57Z" fill="#F9D65C" {...line} />
      <path d="M11 15q21-8 42 0l-2 6q-19-7-38 0Z" fill="#D98C4A" {...line} />
      <circle cx="27" cy="40" r="2.6" fill="#E4572E" />
      <circle cx="36" cy="45" r="2.3" fill="#E4572E" />
      <Face x={32} y={27} mood="wow" s={0.9} />
    </>
  ),
  dumpling: (
    <>
      <path d="M8 42q1-24 24-25 23 1 24 25-24 9-48 0Z" fill="#FBF3E6" {...line} />
      <path d="M22 21q2 4 4 0M30 18q2 4 4 0M38 21q2 4 4 0" fill="none" {...line} />
      <path d="M46 5h6l-6 7h6" fill="none" {...line} strokeWidth={2} />
      <Face x={32} y={33} mood="calm" />
    </>
  ),
  hotdog: (
    <>
      <rect x="8" y="27" width="48" height="22" rx="11" fill="#E9B872" {...line} />
      <rect x="5" y="22" width="54" height="11" rx="5.5" fill="#D9573B" {...line} />
      <path d="M12 27q4-4 8 0t8 0 8 0 8 0 8 0" fill="none" stroke="#F9D65C" strokeWidth="2.4" strokeLinecap="round" />
      <Face x={32} y={39} mood="wink" s={0.9} />
    </>
  ),
  bar: (
    <>
      <path d="M12 14h40L32 38Z" fill="#F7A8C8" {...line} />
      <path d="M32 38v14M23 54h18" fill="none" {...line} />
      <circle cx="44" cy="12" r="4" fill="#8FD18F" {...line} strokeWidth={1.8} />
      <Face x={32} y={20} s={0.85} />
    </>
  ),
  market: (
    <>
      <path d="M24 24v-3a8 8 0 0 1 16 0v3" fill="none" {...line} />
      <path d="M13 24h38l-3 30H16Z" fill="#F5B98A" {...line} />
      <Face x={32} y={37} />
    </>
  ),
  view: (
    <>
      <path d="M32 4v6" fill="none" {...line} />
      <path d="M26 16l6-6 6 6v40H26Z" fill="#C5CDF2" {...line} />
      <rect x="10" y="30" width="14" height="26" fill="#D3E6F6" {...line} />
      <rect x="40" y="26" width="14" height="30" fill="#E5CCF4" {...line} />
      <Face x={32} y={30} s={0.7} mood="wow" />
    </>
  ),
  gallery: (
    <>
      <rect x="9" y="13" width="46" height="38" rx="3" fill="#E9B872" {...line} />
      <rect x="15" y="19" width="34" height="26" fill="#D3E6F6" {...line} strokeWidth={1.6} />
      <path d="M16 44l9-8 6 5 8-9 9 12Z" fill="#8FD18F" stroke="none" />
      <Face x={32} y={28} mood="calm" s={0.85} />
    </>
  ),
  ticket: (
    <>
      <path d="M8 20h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8Z" fill="#F9D65C" {...line} />
      <path d="M44 21v22" fill="none" {...line} strokeDasharray="3 3" />
      <Face x={26} y={30} />
    </>
  ),
  music: (
    <>
      <path d="M40 44V10l12 5" fill="none" {...line} />
      <circle cx="28" cy="44" r="13" fill="#7FB4E6" {...line} />
      <Face x={28} y={42} s={0.8} />
    </>
  ),
  dessert: (
    <>
      <path d="M14 30q18-16 36 0Z" fill="#FFFFFF" {...line} />
      <circle cx="32" cy="17" r="4" fill="#E4572E" {...line} strokeWidth={1.8} />
      <path d="M14 30h36l-4 24H18Z" fill="#F7A8C8" {...line} />
      <Face x={32} y={39} />
    </>
  ),
  moon: (
    <>
      <path d="M40 8a24 24 0 1 0 16 36A20 20 0 0 1 40 8Z" fill="#F9D65C" {...line} />
      <path d="M50 12l1.5 3 3 1.5-3 1.5L50 21l-1.5-3-3-1.5 3-1.5Z" fill="#FFFFFF" stroke="none" />
      <Face x={26} y={34} mood="calm" />
    </>
  ),
  sun: (
    <>
      <path d="M32 4v7M32 53v7M4 32h7M53 32h7M12 12l5 5M47 47l5 5M12 52l5-5M47 17l5-5" fill="none" {...line} />
      <circle cx="32" cy="32" r="16" fill="#F9D65C" {...line} />
      <Face x={32} y={30} />
    </>
  ),
  compass: (
    <>
      <circle cx="32" cy="32" r="22" fill="#FFFFFF" {...line} />
      <path d="M32 12l4 8h-8Z" fill="#E4572E" {...line} strokeWidth={1.6} />
      <Face x={32} y={33} mood="wow" />
    </>
  ),
  umbrella: (
    <>
      <path d="M32 30v18a5 5 0 0 1-10 0" fill="none" {...line} />
      <path d="M8 30a24 22 0 0 1 48 0q-4-4-8 0-4-4-8 0-4-4-8 0-4-4-8 0-4-4-8 0-4-4-8 0Z" fill="#7FB4E6" {...line} />
      <Face x={32} y={20} s={0.85} />
    </>
  ),
  sparkles: (
    <>
      <path d="M32 6l7 17 18 3-14 11 4 19-15-10-15 10 4-19L7 26l18-3Z" fill="#F9D65C" {...line} />
      <Face x={32} y={31} s={0.85} />
    </>
  ),
  heart: (
    <>
      <path d="M32 54S9 41 9 25a12 12 0 0 1 23-5 12 12 0 0 1 23 5c0 16-23 29-23 29Z" fill="#FF8FB1" {...line} />
      <Face x={32} y={30} />
    </>
  ),
  pin: (
    <>
      <path d="M32 58S14 40 14 26a18 18 0 0 1 36 0c0 14-18 32-18 32Z" fill="#E4572E" {...line} />
      <Face x={32} y={25} />
    </>
  ),
  route: (
    <>
      <path d="M8 14l16-5 16 5 16-5v41l-16 5-16-5-16 5Z" fill="#D6F0E0" {...line} />
      <path d="M24 9v41M40 14v41" fill="none" {...line} strokeWidth={1.6} />
      <Face x={32} y={30} s={0.85} />
    </>
  ),
  list: (
    <>
      <rect x="13" y="10" width="38" height="46" rx="4" fill="#FFFFFF" {...line} />
      <path d="M21 10V6M32 10V6M43 10V6" fill="none" {...line} />
      <path d="M20 44h24M20 50h16" fill="none" {...line} strokeWidth={1.6} />
      <Face x={32} y={26} />
    </>
  ),
  dice: (
    <>
      <rect x="10" y="10" width="44" height="44" rx="10" fill="#FFFFFF" {...line} />
      <circle cx="19" cy="19" r="2.6" fill={INK} />
      <circle cx="45" cy="45" r="2.6" fill={INK} />
      <Face x={32} y={30} mood="wink" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type FriendName = keyof typeof FRIENDS;

export function Friend({ name, size = 48 }: { name: FriendName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {FRIENDS[name]}
    </svg>
  );
}
