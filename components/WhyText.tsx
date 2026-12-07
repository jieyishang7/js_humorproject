"use client";

import { useState } from "react";

/** "Why it fits you" text. Long ones are cut to 3 lines on small cards; tap "more" to read it all. */
export function WhyText({ text, compact }: { text: string; compact: boolean }) {
  const [open, setOpen] = useState(false);
  const long = compact && text.length > 110;
  return (
    <div className="b-why" data-open={open || !long}>
      <p>
        <strong>Why it fits you · </strong>
        {text}
      </p>
      {long && (
        <button type="button" className="b-why-more" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
