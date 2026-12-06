"use client";

import { useOptimistic, useTransition } from "react";
import { markVisited } from "@/app/lounge/actions";

/** "✓ Been there" toggle on My list. */
export function VisitedButton({ captionId, visited }: { captionId: number; visited: boolean }) {
  const [, startTransition] = useTransition();
  const [isVisited, setOptimistic] = useOptimistic(visited, (_current, next: boolean) => next);
  return (
    <button
      type="button"
      className={`b-btn b-btn-sm ${isVisited ? "b-btn-outline" : "b-btn-dark"}`}
      aria-pressed={isVisited}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!isVisited);
          await markVisited(captionId, !isVisited);
        })
      }
    >
      {isVisited ? "↺ Want to go again" : "✓ Been there"}
    </button>
  );
}
