/**
 * Icons. Badges show the app's little friends (components/Friends.tsx):
 * a smiling tree, book, museum, coffee cup... one per kind of place or mood.
 * A few small line icons remain for UI chrome such as the logo.
 */
import { Friend, type FriendName } from "./Friends";
const PATHS = {
  park: "M12 21v-5M12 16l-3-2.5M12 14.5l2.5-2M12 3a6 6 0 0 1 6 6c0 3.3-2.7 6-6 6s-6-2.7-6-6a6 6 0 0 1 6-6Z",
  museum: "M3 9.5 12 4l9 5.5ZM5.5 10v8M9.8 10v8M14.2 10v8M18.5 10v8M3 20.5h18",
  cafe: "M5 8h11v5.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5ZM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5v2M12.5 3.5v2",
  book: "M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5ZM4.5 20.5v-15M8.5 7.5h7M8.5 11h5",
  food: "M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17.5 3c-2.5 2-2.5 7 0 9v9",
  bar: "M5 4h14l-7 8ZM12 12v8M8 20.5h8",
  market: "M5 8h14l-1.2 12.5H6.2ZM9 8a3 3 0 0 1 6 0",
  view: "M2.5 19.5 9 10l4 6 3-4 5.5 7.5ZM16.5 6.5a1.5 1.5 0 1 0 0-.01",
  ticket: "M3 7.5h18v3a1.5 1.5 0 0 0 0 3v3H3v-3a1.5 1.5 0 0 0 0-3ZM14.5 7.5v9",
  music: "M9 18V5.5l11-2V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z",
  sun: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  compass: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM15.5 8.5l-2 5-5 2 2-5Z",
  users: "M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM3 20a6 6 0 0 1 12 0M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.5a5.5 5.5 0 0 1 3 5.5",
  umbrella: "M3 12a9 9 0 0 1 18 0ZM12 12v6a2 2 0 0 0 4 0M12 3v0",
  sparkles: "M11 3.5l1.8 4.7 4.7 1.8-4.7 1.8L11 16.5l-1.8-4.7L4.5 10l4.7-1.8ZM18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z",
  heart: "M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10Z",
  pin: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11ZM12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z",
  route: "M6 4.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM18 15.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM8 6.5h7.5a3 3 0 0 1 0 6h-7a3 3 0 0 0 0 6H16",
  list: "M8.5 6.5h11M8.5 12h11M8.5 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01",
  dice: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01",
  walk: "M13 4.5a1.5 1.5 0 1 1 0-.01M10 21l2-6 3 3v3M9 11l3-3.5 3 2.5 2.5 1M12 7.5 10.5 14",
} as const;

export type LineIconName = keyof typeof PATHS;

const BADGES = [
  "park", "museum", "cafe", "book", "food", "bar", "market", "view", "ticket", "music",
  "moon", "sun", "compass", "users", "umbrella", "sparkles", "heart", "pin", "route",
  "list", "dice", "walk", "gallery", "dessert", "night", "pizza", "dumpling", "hotdog",
] as const;
export type IconName = (typeof BADGES)[number];

export function Icon({ name, size = 22, className }: { name: LineIconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

const FRIEND_FOR: Partial<Record<IconName, FriendName>> = { users: "hotdog", walk: "pin", night: "moon" };

/** One of the little friends in a round pastel (or white) badge. */
export function IconBadge({ name, size = 48, bg = "#FFFFFF", className }: { name: IconName; size?: number; bg?: string; className?: string }) {
  const friend = (FRIEND_FOR[name] ?? name) as FriendName;
  return (
    <span className={`b-badge ${className ?? ""}`} style={{ width: size, height: size, background: bg }}>
      <Friend name={friend} size={Math.round(size * 0.86)} />
    </span>
  );
}

const TYPE_ICON: [RegExp, IconName][] = [
  [/pizza/i, "pizza"],
  [/dumpling|dim sum|chinese|noodle|ramen|asian|japanese|korean/i, "dumpling"],
  [/hot ?dog|street food|food truck|cart/i, "hotdog"],
  [/bakery|pastry|dessert|ice cream|sweet|donut|cake/i, "dessert"],
  [/caf|coffee|tea/i, "cafe"],
  [/gallery|art/i, "gallery"],
  [/museum|library|landmark|historic|church|cathedral/i, "museum"],
  [/book/i, "book"],
  [/park|garden|pier|trail|beach|river|island|zoo/i, "park"],
  [/view|rooftop|bridge|observ|lookout|walk/i, "view"],
  [/bar|pub|wine|cocktail|brewery/i, "bar"],
  [/market|shop|store|flea|mall/i, "market"],
  [/music|jazz|concert|club|comedy|theat|cinema|movie|show/i, "music"],
  [/activity|class|game|arcade|bowling|skat|spa|studio|experience/i, "ticket"],
  [/food|restaurant|diner|deli|bbq|taco|burrito|mexican|italian|thai|indian|french|greek|sushi|bagel|eat|kitchen|hall|brunch|grill|bistro/i, "food"],
];

/** Pick an icon for a place type ("Cafe", "Museum", ...). */
export function iconForType(type: string | undefined): IconName {
  for (const [pattern, icon] of TYPE_ICON) if (type && pattern.test(type)) return icon;
  return "pin";
}

/** Pastel tile colors (lilac, lime, pink, butter, sky, mint). */
export const PASTELS = ["#E5CCF4", "#E3F3A0", "#F7D4E3", "#F9E7A6", "#D3E6F6", "#D6F0E0"];
