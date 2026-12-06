/**
 * NYC food friends: the app's little mascots.
 * happy = bagel, calm = coffee cup, wow = pizza slice, sleepy = dumpling, cheeky = hot dog.
 */
export type Expression = "happy" | "calm" | "wow" | "sleepy" | "cheeky";

const EYE_Y: Record<Expression, number> = { happy: 30, calm: 30, wow: 27, sleepy: 34, cheeky: 38 };

export function FoodFace({
  expression = "happy",
  fill = "#E3F3A0",
  size = 64,
  className,
}: {
  expression?: Expression;
  fill?: string;
  size?: number;
  className?: string;
}) {
  const e = expression;
  const y = EYE_Y[e] ?? 30;
  const ink = "#151515";
  const mouthFill = e === "wow" || e === "cheeky" ? "#E4572E" : "none";

  return (
    <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill={fill} />
      <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        {e === "happy" && (
          <>
            <ellipse cx="32" cy="35" rx="22" ry="17" fill="#E9B872" />
            <ellipse cx="32" cy="38" rx="6" ry="3.5" fill={fill} />
            <path d="M20 25l2 -1M28 21l2 0M40 23l2 1M45 29l1 2M17 33l1 2" stroke="#FFF6E0" strokeWidth="2" />
          </>
        )}
        {e === "calm" && (
          <>
            <path d="M18 20 h28 l-3 32 h-22Z" fill="#7FB4E6" />
            <path d="M16 15 h32 v6 h-32Z" fill="#FFFFFF" />
            <path d="M20 36 h24" stroke="#FFFFFF" strokeWidth="2" />
          </>
        )}
        {e === "wow" && (
          <>
            <path d="M12 16 Q32 9 52 16 L32 56Z" fill="#F9D65C" />
            <path d="M12 16 Q32 9 52 16 L50 21 Q32 15 14 21Z" fill="#D98C4A" />
            <circle cx="28" cy="42" r="2.4" fill="#E4572E" />
            <circle cx="35" cy="47" r="2.2" fill="#E4572E" />
          </>
        )}
        {e === "sleepy" && (
          <>
            <path d="M9 42 Q10 18 32 17 Q54 18 55 42 Q32 50 9 42Z" fill="#FBF3E6" />
            <path d="M22 21 q2 4 4 0 M30 18 q2 4 4 0 M38 21 q2 4 4 0" fill="none" />
          </>
        )}
        {e === "cheeky" && (
          <>
            <rect x="8" y="26" width="48" height="22" rx="11" fill="#E9B872" />
            <rect x="5" y="22" width="54" height="11" rx="5.5" fill="#D9573B" />
            <path d="M12 27 q4 -4 8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="#F9D65C" strokeWidth="2.5" />
          </>
        )}
      </g>
      <ellipse cx="19" cy={y + 5} rx="3.6" ry="2.2" fill="#FF9DBB" opacity="0.85" />
      <ellipse cx="45" cy={y + 5} rx="3.6" ry="2.2" fill="#FF9DBB" opacity="0.85" />
      <g fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round">
        {e === "happy" && <path d={`M21 ${y} q3 -4 6 0 M37 ${y} q3 -4 6 0`} />}
        {(e === "calm" || e === "sleepy") && <path d={`M21 ${y} q3 3 6 0 M37 ${y} q3 3 6 0`} />}
        {e === "cheeky" && <path d={`M37 ${y} q3 -4 6 0`} />}
      </g>
      {e === "wow" && (
        <>
          <circle cx="24" cy={y} r="3.6" fill={ink} />
          <circle cx="40" cy={y} r="3.6" fill={ink} />
          <circle cx="25.2" cy={y - 1.2} r="1.2" fill="#FFFFFF" />
          <circle cx="41.2" cy={y - 1.2} r="1.2" fill="#FFFFFF" />
        </>
      )}
      {e === "cheeky" && <circle cx="24" cy={y} r="3.2" fill={ink} />}
      <path d={`M29 ${y + 6} q3 3 6 0`} fill={mouthFill} stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
      {e === "sleepy" && (
        <path d="M48 5h6l-6 6h6" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

const TYPE_FACE: [RegExp, Expression][] = [
  [/caf|coffee|tea|bakery|pastry/i, "calm"],
  [/museum|gallery|library|bookstore|book|theater|theatre|cinema|show/i, "wow"],
  [/park|garden|pier|walk|view|river|outdoor|beach|trail/i, "sleepy"],
  [/bar|pizza|hot ?dog|food|restaurant|diner|market|deli|street|noodle|ramen/i, "cheeky"],
];

/** Pick a food friend for a place type, so each card gets a matching mascot. */
export function faceForType(type: string | undefined, fallbackIndex = 0): Expression {
  for (const [pattern, face] of TYPE_FACE) if (type && pattern.test(type)) return face;
  return (["happy", "calm", "wow", "sleepy", "cheeky"] as Expression[])[fallbackIndex % 5];
}

/** Pastel card colors, cycled through results and lists. */
export const PASTELS = ["#E5CCF4", "#E3F3A0", "#F7D4E3", "#F9E7A6", "#D3E6F6", "#D6F0E0"];
