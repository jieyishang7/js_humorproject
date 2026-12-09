import { tagsForMood } from "@/lib/moods";

/** The mood as cute colored tags; typed moods show their own words. */
export function MoodTitle({ mood, className = "b-h1" }: { mood: string; className?: string }) {
  const tags = tagsForMood(mood);
  if (!tags) return <h1 className={className}>“{mood}”</h1>;
  return (
    <h1 className="b-mood-tags">
      {tags.map((tag) => (
        <span key={tag.label} className="b-mood-tag" style={{ background: tag.bg, color: tag.ink }}>
          {tag.label}
        </span>
      ))}
    </h1>
  );
}

/** Small row of mood tags (for plan pages); typed moods show as one white tag. */
export function MoodTags({ mood }: { mood: string }) {
  const tags = tagsForMood(mood) ?? [{ label: mood.length > 40 ? `${mood.slice(0, 38)}…` : mood, bg: "#FFFFFF", ink: "#151515" }];
  return (
    <div className="b-mood-tags b-mood-tags-sm">
      {tags.map((tag) => (
        <span key={tag.label} className="b-mood-tag" style={{ background: tag.bg, color: tag.ink }}>
          {tag.label}
        </span>
      ))}
    </div>
  );
}
