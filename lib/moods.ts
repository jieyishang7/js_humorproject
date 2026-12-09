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
  // --- more ideas (Dec 2026) ---
  // Unwind
  { group: "Unwind", label: "A slow solo afternoon", icon: "cafe", mood: "A slow solo afternoon with nothing to do but enjoy myself" },
  { group: "Unwind", label: "Somewhere to journal", icon: "list", mood: "A quiet, pretty place to journal for an hour" },
  { group: "Unwind", label: "Spa or bathhouse day", icon: "moon", mood: "A spa, bathhouse or sauna to fully relax" },
  { group: "Unwind", label: "Bench with a view", icon: "view", mood: "A bench with a great view where I can sit and think" },
  { group: "Unwind", label: "Tea instead of coffee", icon: "cafe", mood: "A calm tea house or tea shop" },
  { group: "Unwind", label: "Yoga or stretch class", icon: "sun", mood: "A drop-in yoga or stretching class for beginners" },
  { group: "Unwind", label: "Listen to records", icon: "music", mood: "A record store or listening bar to chill with music" },
  { group: "Unwind", label: "Hide from the crowds", icon: "park", mood: "Somewhere hidden and uncrowded, away from tourists" },
  { group: "Unwind", label: "Feeling homesick", icon: "heart", mood: "I'm a bit homesick: somewhere comforting and familiar" },
  { group: "Unwind", label: "Bad day, need a reset", icon: "sparkles", mood: "I had a bad day and need something to reset my mood" },
  { group: "Unwind", label: "Read by a window", icon: "book", mood: "A cafe or library with big windows to read by" },
  { group: "Unwind", label: "Botanical calm", icon: "park", mood: "A botanical garden or greenhouse to wander slowly" },
  // Explore
  { group: "Explore", label: "Street art walk", icon: "gallery", mood: "A walk to see great street art and murals" },
  { group: "Explore", label: "Hidden speakeasy", icon: "bar", mood: "A hidden speakeasy or secret spot" },
  { group: "Explore", label: "Old New York history", icon: "museum", mood: "Places with real old New York history" },
  { group: "Explore", label: "Island day trip", icon: "view", mood: "A short ferry or island trip within the city" },
  { group: "Explore", label: "Architecture walk", icon: "view", mood: "Beautiful buildings and architecture to walk past" },
  { group: "Explore", label: "Try a new class", icon: "ticket", mood: "A one-time class to learn something new, like pottery or dance" },
  { group: "Explore", label: "Comedy show", icon: "ticket", mood: "A fun, affordable comedy show" },
  { group: "Explore", label: "Indie movie night", icon: "ticket", mood: "An indie or classic movie theater" },
  { group: "Explore", label: "Science & nerd stuff", icon: "compass", mood: "Science, space or tech exhibits to geek out" },
  { group: "Explore", label: "Little shops to browse", icon: "market", mood: "Cute little independent shops to browse" },
  { group: "Explore", label: "Somewhere surprising", icon: "dice", mood: "Surprise me with somewhere unusual in New York" },
  { group: "Explore", label: "Photo walk", icon: "gallery", mood: "Photogenic spots for a photo walk" },
  { group: "Explore", label: "Jazz in a small room", icon: "music", mood: "Live jazz in a small, cozy club" },
  { group: "Explore", label: "Bridges & waterfront", icon: "route", mood: "Walk a bridge or the waterfront" },
  { group: "Explore", label: "Explore Brooklyn", icon: "compass", mood: "A great Brooklyn neighborhood to explore for the day" },
  { group: "Explore", label: "Explore Queens", icon: "compass", mood: "A great Queens neighborhood to explore and eat" },
  // With people
  { group: "With people", label: "Second date", icon: "heart", mood: "A fun second date that isn't just dinner" },
  { group: "With people", label: "Anniversary", icon: "heart", mood: "Something special for an anniversary" },
  { group: "With people", label: "Study group spot", icon: "list", mood: "A place where a study group can work together" },
  { group: "With people", label: "Meet new people", icon: "users", mood: "Somewhere easy to meet new people" },
  { group: "With people", label: "Karaoke night", icon: "music", mood: "Karaoke with friends" },
  { group: "With people", label: "Trivia night", icon: "dice", mood: "A bar with a fun trivia night" },
  { group: "With people", label: "Classmates after class", icon: "users", mood: "Somewhere close by to hang out with classmates after class" },
  { group: "With people", label: "Roommate outing", icon: "hotdog", mood: "A fun, cheap outing with my roommates" },
  { group: "With people", label: "Bring my dog", icon: "park", mood: "Dog-friendly places to hang out" },
  { group: "With people", label: "Kids are visiting", icon: "sparkles", mood: "Fun things to do with kids who are visiting" },
  { group: "With people", label: "Big group dinner", icon: "food", mood: "A restaurant that's good for a big group dinner" },
  { group: "With people", label: "Cheer up a friend", icon: "dessert", mood: "Something to cheer up a friend who's had a rough week" },
  // Eat & drink
  { group: "Eat & drink", label: "Best pizza slice", icon: "pizza", mood: "The best pizza slice I can get" },
  { group: "Eat & drink", label: "Dumplings & noodles", icon: "dumpling", mood: "Great dumplings or noodles" },
  { group: "Eat & drink", label: "Bagel breakfast", icon: "food", mood: "A classic New York bagel breakfast" },
  { group: "Eat & drink", label: "Hot chocolate", icon: "cafe", mood: "The best hot chocolate in the city" },
  { group: "Eat & drink", label: "Healthy & fresh", icon: "park", mood: "Healthy, fresh food that's still tasty" },
  { group: "Eat & drink", label: "Vegetarian favorites", icon: "park", mood: "Great vegetarian or vegan food" },
  { group: "Eat & drink", label: "Food truck lunch", icon: "hotdog", mood: "Food trucks or street food for lunch" },
  { group: "Eat & drink", label: "Ice cream walk", icon: "dessert", mood: "Ice cream, then a walk" },
  { group: "Eat & drink", label: "Rooftop drinks", icon: "bar", mood: "A rooftop bar with a view" },
  { group: "Eat & drink", label: "Bakery crawl", icon: "dessert", mood: "A few great bakeries close together for a bakery crawl" },
  { group: "Eat & drink", label: "Treat myself dinner", icon: "food", mood: "A special dinner to treat myself" },
  { group: "Eat & drink", label: "Coffee with a view", icon: "cafe", mood: "A cafe with a great view" },
  { group: "Eat & drink", label: "Something I've never tried", icon: "compass", mood: "A cuisine I've probably never tried before" },
  // Weather
  { group: "Weather", label: "Windy, stay inside", icon: "umbrella", mood: "It's windy and cold: cozy indoor places to stay a while" },
  { group: "Weather", label: "First warm day", icon: "sun", mood: "The first warm day of the year: where should I be?" },
  { group: "Weather", label: "Fall colors", icon: "park", mood: "The best places to see fall leaves" },
  { group: "Weather", label: "Spring blossoms", icon: "park", mood: "Where to see cherry blossoms and spring flowers" },
  { group: "Weather", label: "Rainy night in", icon: "moon", mood: "A rainy night: somewhere warm and cozy to spend the evening" },
  { group: "Weather", label: "Holiday lights", icon: "sparkles", mood: "Holiday lights and festive things to see" },
  { group: "Weather", label: "Ice skating", icon: "ticket", mood: "Somewhere to go ice skating" },
  { group: "Weather", label: "Beach day", icon: "sun", mood: "A beach I can reach by subway" },
  { group: "Weather", label: "Foggy, moody day", icon: "umbrella", mood: "A foggy, moody day: atmospheric places to go" },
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

/** The five one-tap feelings on the home page. */
export const FEELINGS: { label: string; icon: IconName; fill: string; mood: string }[] = [
  { label: "Tired", icon: "moon", fill: "#E5CCF4", mood: "I'm tired: somewhere cozy where I can sit and recharge" },
  { label: "Chill", icon: "cafe", fill: "#D3E6F6", mood: "Chill and slow, nothing planned, just wander a bit" },
  { label: "Happy", icon: "sun", fill: "#F9E7A6", mood: "In a great mood: something fun and a little special" },
  { label: "Curious", icon: "compass", fill: "#E3F3A0", mood: "Curious: show me a part of NYC I haven't seen" },
  { label: "Social", icon: "users", fill: "#F7D4E3", mood: "Feeling social: somewhere fun to go with friends" },
];

export type MoodTag = { label: string; bg: string; ink: string };

/**
 * Short, colored tags for a mood, so result and plan pages show "Feeling tired"
 * or "Weather · Rainy day" instead of the long prompt text. Typed moods get null.
 */
export function tagsForMood(mood: string): MoodTag[] | null {
  const feeling = FEELINGS.find((f) => f.mood === mood);
  if (feeling) return [{ label: `Feeling ${feeling.label.toLowerCase()}`, bg: feeling.fill, ink: "#151515" }];
  const idea = MOOD_IDEAS.find((m) => m.mood === mood);
  if (idea) {
    const style = GROUP_STYLE[idea.group];
    return [
      { label: idea.group, bg: style.bg, ink: style.ink },
      { label: idea.label, bg: "#FFFFFF", ink: "#151515" },
    ];
  }
  for (const when of [new Date(2026, 0, 1, 8), new Date(2026, 0, 3, 13), new Date(2026, 0, 1, 14), new Date(2026, 0, 1, 18), new Date(2026, 0, 1, 23)]) {
    const hero = heroFor(when);
    if (hero.mood === mood) {
      const style = GROUP_STYLE[hero.group];
      return [
        { label: hero.group, bg: style.bg, ink: style.ink },
        { label: hero.title, bg: "#FFFFFF", ink: "#151515" },
      ];
    }
  }
  return null;
}
