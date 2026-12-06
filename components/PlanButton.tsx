"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { togglePlan } from "@/app/lounge/actions";

/** "Want to go" toggle: saves a recommended spot to My list. */
export function PlanButton({
  captionId,
  saved,
  signedIn,
  removable = false,
}: {
  captionId: number;
  saved: boolean;
  signedIn: boolean;
  /** On My list: show "Remove" instead of "On my list". */
  removable?: boolean;
}) {
  const [, startTransition] = useTransition();
  const [isSaved, setOptimistic] = useOptimistic(saved, (_current, next: boolean) => next);

  if (!signedIn) {
    return (
      <Link href="/login" className="b-btn b-btn-dark b-btn-sm">
        ＋ Want to go
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={`b-btn b-btn-sm plan-btn ${removable ? "b-btn-outline" : "b-btn-dark"}`}
      data-active={isSaved}
      aria-pressed={isSaved}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!isSaved);
          await togglePlan(captionId, !isSaved);
        })
      }
    >
      {isSaved ? (removable ? "Remove" : "✓ On my list") : "＋ Want to go"}
    </button>
  );
}
