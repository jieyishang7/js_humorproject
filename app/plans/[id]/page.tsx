import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { deleteEveningPlan, replan, swapPlanStop } from "@/app/lounge/actions";
import { IconBadge, PASTELS, iconForType } from "@/components/Icon";
import { PendingOverlay, SubmitButton } from "@/components/PendingOverlay";
import { getEveningPlan, mapsLink } from "@/lib/captions";
import { getCurrentUser } from "@/lib/profile";

export const metadata: Metadata = { title: "Your plan | Spot Finder NYC" };
export const maxDuration = 60;

const WHEN = [
  ["now", "Right now"],
  ["afternoon", "Afternoon"],
  ["evening", "Evening"],
  ["weekend", "Weekend"],
];

/** One outing plan: stops in order with times and the travel between them. */
export default async function EveningPlanPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const { user } = await getCurrentUser();
  if (!user) redirect("/login");
  const plan = await getEveningPlan(Number(id));
  if (!plan) notFound();

  const places = plan.stops.map((s) => `${s.name}, ${s.area}, New York`);
  const route =
    `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${encodeURIComponent(places[0])}` +
    `&destination=${encodeURIComponent(places[places.length - 1])}` +
    (places.length > 2 ? `&waypoints=${encodeURIComponent(places.slice(1, -1).join("|"))}` : "");

  return (
    <main className="b-page">
      <div className="b-panel">
        <div className="b-results-head">
          <div>
            <Link href="/plans" className="b-back">
              ← Plans
            </Link>
            <h1 className="b-h1">{plan.title}</h1>
            <p className="b-sub">Saved to your plans. Swap any stop you don&apos;t like.</p>
          </div>
        </div>

        {error && (
          <p className="b-notice" role="alert">
            {error}
          </p>
        )}

        <div className="b-plan-layout">
          <ol className="b-stops">
            {plan.stops.map((stop, i) => (
              <li key={`${i}-${stop.name}`}>
                <div className="b-stop" style={{ background: PASTELS[i % PASTELS.length] }}>
                  <div className="b-stop-time">
                    <strong>{stop.time}</strong>
                    <span>Stop {i + 1}</span>
                  </div>
                  <IconBadge name={iconForType(stop.type)} size={52} />
                  <div className="b-stop-body">
                    <span className="b-pill b-pill-white">{stop.type}</span>
                    <h2>
                      {stop.name}
                      {stop.price && <span className="b-price">{stop.price}</span>}
                    </h2>
                    <p className="b-spot-area">{stop.area}</p>
                    <p>{stop.what}</p>
                  </div>
                  <div className="b-stop-actions">
                    <a className="b-link" href={mapsLink(stop)} target="_blank" rel="noopener noreferrer">
                      Maps ↗
                    </a>
                    <form action={swapPlanStop}>
                      <input type="hidden" name="plan_id" value={plan.id} />
                      <input type="hidden" name="index" value={i} />
                      <SubmitButton className="b-btn b-btn-outline b-btn-sm" busy="Swapping…">
                        ✕ Swap stop
                      </SubmitButton>
                      <PendingOverlay steps={["Swapping this stop…", "Finding something close by…", "Fixing the timing…"]} />
                    </form>
                  </div>
                </div>
                {i < plan.stops.length - 1 && <p className="b-travel">🚶 {stop.travel_next || "Short walk"}</p>}
              </li>
            ))}
          </ol>

          <aside className="b-glance">
            <h2>At a glance</h2>
            <dl>
              <div>
                <dt>Time</dt>
                <dd>{plan.summary?.time ?? "—"}</dd>
              </div>
              <div>
                <dt>Spend</dt>
                <dd>{plan.summary?.spend ?? "—"}</dd>
              </div>
              <div>
                <dt>Travel</dt>
                <dd>{plan.summary?.travel ?? "—"}</dd>
              </div>
              <div>
                <dt>Stops</dt>
                <dd>{plan.stops.length}</dd>
              </div>
            </dl>
            <a className="b-btn b-btn-lime b-btn-block" href={route} target="_blank" rel="noopener noreferrer">
              Open route in Maps ↗
            </a>
            {plan.request_id && (
              <form action={replan} className="b-replan">
                <input type="hidden" name="plan_id" value={plan.id} />
                <p>When?</p>
                <fieldset className="b-when b-when-dark">
                  <legend className="sr-only">When?</legend>
                  {WHEN.map(([value, label]) => (
                    <label key={value}>
                      <input type="radio" name="when" value={value} defaultChecked={value === ({ tonight: "evening", saturday: "weekend", sunday: "weekend" }[plan.when_label ?? ""] ?? plan.when_label ?? "now")} />
                      <span>{label}</span>
                    </label>
                  ))}
                </fieldset>
                <button type="submit" className="b-btn b-btn-ghost-dark b-btn-block">
                  Make a different plan
                </button>
                <PendingOverlay steps={["Rethinking your plan…", "Finding stops close together…", "Working out the timing…", "Almost there…"]} />
              </form>
            )}
            <form action={deleteEveningPlan}>
              <input type="hidden" name="plan_id" value={plan.id} />
              <button type="submit" className="b-link-btn b-link-btn-light">
                Delete this plan
              </button>
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
}
