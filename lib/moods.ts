import type { IconName } from "@/components/Icon";

export type MoodGroup = "Unwind" | "Explore" | "With people" | "Eat & drink" | "Weather";
export type MoodIdea = { label: string; group: MoodGroup; icon: IconName; mood: string };

export const GROUP_STYLE: Record<MoodGroup, { bg: string; ink: string }> = {
  Unwind: { bg: "#D6F0E0", ink: "#24603E" },
  Explore: { bg: "#E3F3A0", ink: "#4A5A12" },
  "With people": { bg: "#F7D4E3", ink: "#7A2E50" },
  "Eat & drink": { bg: "#F9E7A6", ink: "#6E5410" },
  Weather: { bg: "#D3E6F6", ink: "#25507A" },
};

/** The idea pool behind the mood tiles. The home page shows a shuffled handful. */
export const MOOD_IDEAS: MoodIdea[] = [
  // Unwind
  { group: "Unwind", label: "Read somewhere cozy", icon: "book", mood: "A cozy spot to read for a few hours" },
  { group: "Unwind", label: "Quiet walk by the water", icon: "park", mood: "A quiet walk by the water to slow down" },
  { group: "Unwind", label: "Sit in a garden", icon: "park", mood: "A peaceful garden or green corner to sit and do nothing" },
  { group: "Unwind", label: "Slow coffee alone", icon: "cafe", mood: "A calm cafe where I can sit alone with a coffee" },
  { group: "Unwind", label: "Study without noise", icon: "list", mood: "A quiet place to study or work for a few hours, with wifi" },
  { group: "Unwind", label: "Sunset somewhere calm", icon: "sun", mood: "A calm place to watch the sunset" },
  { group: "Unwind", label: "After a long week", icon: "moon", mood: "I'm worn out after a long week: something easy and relaxing" },
  { group: "Unwind", label: "Journal & people-watch", icon: "list", mood: "Somewhere nice to journal and people-watch" },
  // Explore
  { group: "Explore", label: "Hidden museums", icon: "museum", mood: "Small, lesser-known museums or galleries worth the trip" },
  { group: "Explore", label: "A neighborhood I've never seen", icon: "compass", mood: "Show me a neighborhood I've never been to, and where to start" },
  { group: "Explore", label: "Free things to do", icon: "sparkles", mood: "Fun things to do that are completely free" },
  { group: "Explore", label: "Art without crowds", icon: "gallery", mood: "Art I can see without big crowds" },
  { group: "Explore", label: "Best city views", icon: "view", mood: "Great views of the city skyline" },
  { group: "Explore", label: "Vintage & flea markets", icon: "market", mood: "Vintage shops or flea markets to browse" },
  { group: "Explore", label: "Bookstore hopping", icon: "book", mood: "Independent bookstores worth hopping between" },
  { group: "Explore", label: "Something I can only do in NYC", icon: "ticket", mood: "Something I can only do in New York" },
  { group: "Explore", label: "Live music tonight", icon: "music", mood: "Live music in a small, friendly venue" },
  // With people
  { group: "With people", label: "Cheap first date", icon: "heart", mood: "Cheap first date" },
  { group: "With people", label: "Show my parents around", icon: "hotdog", mood: "Show my parents around" },
  { group: "With people", label: "Catch up with a friend", icon: "cafe", mood: "A relaxed place to catch up with a friend and talk" },
  { group: "With people", label: "Group hangout", icon: "dice", mood: "Something fun to do with a group of friends" },
  { group: "With people", label: "Birthday ideas", icon: "dessert", mood: "A fun way to celebrate a friend's birthday" },
  { group: "With people", label: "Visitor's first day", icon: "view", mood: "A friend is visiting NYC for the first time: what should we do?" },
  { group: "With people", label: "Games & activities", icon: "ticket", mood: "Activities like games, bowling or a class to do together" },
  { group: "With people", label: "Picnic spot", icon: "park", mood: "A nice spot for a picnic with friends" },
  // Eat & drink
  { group: "Eat & drink", label: "Late-night food", icon: "pizza", mood: "Late-night food after a deadline" },
  { group: "Eat & drink", label: "Best cheap eats", icon: "hotdog", mood: "Delicious food under $15" },
  { group: "Eat & drink", label: "Dessert run", icon: "dessert", mood: "Somewhere for a really good dessert" },
  { group: "Eat & drink", label: "Brunch worth waking up for", icon: "food", mood: "Brunch worth waking up for" },
  { group: "Eat & drink", label: "Food from home", icon: "dumpling", mood: "Food that tastes like home: authentic, not touristy" },
  { group: "Eat & drink", label: "Cozy bar to talk", icon: "bar", mood: "A cozy bar where we can actually hear each other" },
  { group: "Eat & drink", label: "Coffee + pastry", icon: "cafe", mood: "Great coffee and a pastry" },
  { group: "Eat & drink", label: "Food market wander", icon: "market", mood: "A food hall or market to wander and snack" },
  // Weather
  { group: "Weather", label: "Rainy day", icon: "umbrella", mood: "Rainy day: cozy indoor places, under $15" },
  { group: "Weather", label: "Too cold outside", icon: "cafe", mood: "It's freezing: warm indoor places to spend the afternoon" },
  { group: "Weather", label: "Perfect sunny day", icon: "sun", mood: "It's beautiful out: best places to be outside" },
  { group: "Weather", label: "Too hot today", icon: "sun", mood: "It's really hot: somewhere cool or shady to spend the day" },
  { group: "Weather", label: "Snow day", icon: "moon", mood: "It snowed: pretty or cozy places to go on a snow day" },
  { group: "Weather", label: "Gray, gloomy day", icon: "umbrella", mood: "A gray, gloomy day: something to lift my mood" },
];

export type HeroIdea = { group: MoodGroup; title: string; sub: string; icon: IconName; mood: string; when: string };

/** The big "Today's pick" tile changes with the time of day and the weekend. */
export function heroFor(now = new Date()): HeroIdea {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
  const weekend = ["Sat", "Sun"].includes(parts.find((p) => p.type === "weekday")?.value ?? "");

  if (hour < 11)
    return { when: "This morning", group: "Unwind", title: "Slow coffee & a walk", sub: "A good cup, then a quiet stroll.", icon: "cafe", mood: "A slow morning: great coffee, then a quiet walk nearby" };
  if (weekend && hour < 17)
    return { when: "This weekend", group: "Explore", title: "A day of wandering", sub: "A market, a park, a little shop.", icon: "compass", mood: "A relaxed weekend day of wandering: a market, a park, little shops" };
  if (hour < 17)
    return { when: "This afternoon", group: "Unwind", title: "Clear my head", sub: "A river walk, a slow café, a quiet museum.", icon: "park", mood: "Somewhere quiet to clear my head: a walk, a slow cafe or a quiet museum" };
  if (hour < 21)
    return { when: "This evening", group: "With people", title: "An easy evening out", sub: "Dinner nearby, then somewhere fun.", icon: "food", mood: "An easy evening out: good dinner nearby, then somewhere fun" };
  return { when: "Tonight", group: "Eat & drink", title: "Late-night bites", sub: "Still open, still good.", icon: "pizza", mood: "Late-night food that's still open and actually good" };
}
