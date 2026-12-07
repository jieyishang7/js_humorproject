import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { IconBadge, PASTELS } from "@/components/Icon";
import { getEveningPlans } from "@/lib/captions";
import { getCurrentUser } from "@/lib/profile";

export const metadata: Metadata = { title: "Plans | Spot Finder" };

const WHEN_LABEL: Record<string, string> = { now: "Right now", afternoon: "Afternoon", evening: "Evening", weekend: "Weekend", tonight: "Evening", saturday: "Weekend", sunday: "Weekend" };

/** Members-only: every "Plan my outing" route the user has made. */
export default async function PlansPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login");
  const plans = await getEveningPlans(user.id);

  return (
    <main className="b-page">
      <div className="b-panel">
        <div className="b-results-head">
          <div>
            <h1 className="b-h1">Your plans</h1>
            <p className="b-sub">2–3 stops, in order, close together. Made by the AI from your moods.</p>
          </div>
          <Link href="/lounge" className="b-btn b-btn-dark">
            ＋ New plan
          </Link>
        </div>

        {plans.length === 0 ? (
          <div className="b-how">
            {[
              { icon: "sun" as const, title: "1. Pick a mood", text: "On Find a spot, tap a mood or an idea, like “Clear my head”." },
              { icon: "route" as const, title: "2. Make it a plan", text: "Under your 3 picks, choose when: right now, this afternoon, this evening or the weekend." },
              { icon: "dice" as const, title: "3. Make it yours", text: "Don't like a stop? Customize your plan: pick a place from your list, or let the AI shuffle in a new one." },
            ].map((step, i) => (
              <div key={step.title} className="b-how-step" style={{ background: PASTELS[i] }}>
                <IconBadge name={step.icon} size={56} />
                <h2>{step.title}</h2>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        ) : (
          <ul className="b-plan-grid">
            {plans.map((plan, i) => (
              <li key={plan.id}>
                <Link href={`/plans/${plan.id}`} className="b-plan-card" style={{ background: PASTELS[i % PASTELS.length] }}>
                  <span className="b-tile-head">
                    <span className="b-pill b-pill-white">{WHEN_LABEL[plan.when_label ?? ""] ?? "Plan"}</span>
                    <span className="b-round-arrow" aria-hidden="true">
                      →
                    </span>
                  </span>
                  <h2>{plan.title}</h2>
                  <ol className="b-plan-card-stops">
                    {plan.stops.map((stop, j) => (
                      <li key={j}>
                        <strong>{stop.time}</strong> {stop.name}
                      </li>
                    ))}
                  </ol>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
