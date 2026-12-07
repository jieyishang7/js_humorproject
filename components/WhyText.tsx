"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "Why it fits you" text. On small cards it's cut to 3 lines; "Read more" only
 * appears when the text really is longer than that.
 */
export function WhyText({ text, compact }: { text: string; compact: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !compact) return;
    const check = () => {
      if (!open) setOverflows(el.scrollHeight - el.clientHeight > 2);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [compact, open, text]);

  return (
    <div className="b-why" data-open={open || !compact}>
      <p ref={ref}>
        <strong>Why it fits you · </strong>
        {text}
      </p>
      {compact && (overflows || open) && (
        <button type="button" className="b-why-more" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
