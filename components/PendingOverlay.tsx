"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { FoodFace, type Expression } from "./FoodFace";

const FACES: Expression[] = ["happy", "calm", "wow", "sleepy", "cheeky"];
const FILLS = ["#E3F3A0", "#D3E6F6", "#F9E7A6", "#E5CCF4", "#F7D4E3"];

/**
 * Put inside a <form>: while its server action runs, the food friends take
 * over the screen with a progress bar, so waiting for the AI feels short.
 */
export function PendingOverlay({ steps }: { steps: string[] }) {
  const { pending } = useFormStatus();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!pending) {
      setProgress(0);
      return;
    }
    const started = Date.now();
    const timer = setInterval(() => {
      const seconds = (Date.now() - started) / 1000;
      setProgress(Math.min(95, Math.round(95 * (1 - Math.exp(-seconds / 7)))));
    }, 200);
    return () => clearInterval(timer);
  }, [pending]);

  if (!pending) return null;
  const label = steps[Math.min(steps.length - 1, Math.floor((progress / 100) * steps.length))];

  return (
    <div className="b-pending" role="status" aria-live="polite">
      <div className="b-pending-card">
        <div className="b-pending-faces" aria-hidden="true">
          {FACES.map((face, i) => (
            <span key={face} style={{ animationDelay: `${i * 0.12}s` }}>
              <FoodFace expression={face} fill={FILLS[i]} size={56} />
            </span>
          ))}
        </div>
        <p className="b-pending-label">{label}</p>
        <div className="b-progress" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="b-pending-hint">{progress}% · usually 10–20 seconds</p>
      </div>
    </div>
  );
}

/** Small submit button that shows it's working (for one-card actions like Swap). */
export function SubmitButton({ children, busy, className }: { children: React.ReactNode; busy: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? busy : children}
    </button>
  );
}
