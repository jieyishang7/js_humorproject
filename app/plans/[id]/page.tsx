import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { deleteEveningPlan, editPlan, replan, swapPlanStop } from "@/app/lounge/actions";
import { IconBadge, PASTELS, iconForType } from "@/components/Icon";
import { PendingOverlay, SubmitButton } from "@/components/PendingOverlay";
import { getEveningPlan, getPlan, getSpotRequest, mapsLink, parseSpot } from "@/lib/captions";
import { MoodTags } from "@/components/MoodTags";
import { getCurrentUser } from "@/lib/profile";

export const metadata: Metadata = { title: "Your plan | Spot Finder" };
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
  const mood = plan.request_id ? (await getSpotRequest(plan.request_id))?.mood ?? null : null;
  // "Want to go" places from My list, to add into the plan.
  const saved = (await getPlan(user.id))
    .filter((item) => !item.visited_at)
    .map((item) => ({ id: item.caption_id, spot: parseSpot(item.content) }))
    .filter((item) => item.spot && !plan.stops.some((s) => s.name === item.spot!.name));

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
            {mood && <MoodTags mood={mood} />}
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
                    <p className="b-spot-area">
                      {stop.area}
                      {stop.cross && <span className="b-cross"> · near {stop.cross}</span>}
                    </p>
                    <p>{stop.what}</p>
                  </div>
                  <div className="b-stop-actions">
                    <div className="b-stop-buttons">
                      <form action={swapPlanStop}>
                        <input type="hidden" name="plan_id" value={plan.id} />
                        <input type="hidden" name="index" value={i} />
                        <SubmitButton className="b-btn b-btn-outline b-btn-sm" busy="Swapping…">
                          ↻ Swap
                        </SubmitButton>
                        <PendingOverlay steps={["Swapping this stop…", "Finding something close by…", "Fixing the timing…"]} />
                      </form>
                      {plan.stops.length > 1 && <EditButton planId={plan.id} index={i} op="remove" label="✕ Remove" />}
                    </div>
                    <details className="b-edit">
                      <summary>Change time</summary>
                      <div className="b-edit-menu">
                        <form action={editPlan} className="b-edit-time">
                          <input type="hidden" name="plan_id" value={plan.id} />
                          <input type="hidden" name="index" value={i} />
                          <input type="hidden" name="op" value="time" />
                          <label>
                            <span className="sr-only">Time</span>
                            <input name="time" defaultValue={stop.time} maxLength={12} />
                          </label>
                          <button type="submit" className="b-btn b-btn-dark b-btn-sm">
                            Save
                          </button>
                        </form>
                      </div>
                    </details>
                    <a className="b-link" href={mapsLink(stop)} target="_blank" rel="noopener noreferrer">
                      Maps ↗
                    </a>
                  </div>
                </div>
                {i < plan.stops.length - 1 && <p className="b-travel">{stop.travel_next || "Check the route in Maps"}</p>}
              </li>
            ))}
            <li className="b-add-stop">
              <form action={editPlan}>
                <input type="hidden" name="plan_id" value={plan.id} />
                <input type="hidden" name="op" value="add" />
                <h2>Customize your plan</h2>
                <p>Add a place from your list, or one you already have in mind.</p>
                <div className="b-add-grid">
                  <label className="b-field">
                    <span>From My list</span>
                    <select name="from_list" defaultValue="">
                      <option value="">{saved.length ? "Choose a saved place…" : "Nothing saved yet"}</option>
                      {saved.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.spot!.name}
                          {item.spot!.area ? ` · ${item.spot!.area}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="b-field">
                    <span>Or type a place</span>
                    <input name="name" placeholder="e.g. Book Culture" maxLength={80} />
                  </label>
                  <label className="b-field">
                    <span>Where</span>
                    <select name="where" defaultValue="end">
                      <option value="end">Add as last stop</option>
                      {plan.stops.map((stop, i) => (
                        <option key={i} value={i}>
                          Replace stop {i + 1} ({stop.name})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="b-field">
                    <span>Time</span>
                    <input name="time" placeholder="7:30 PM" maxLength={12} />
                  </label>
                </div>
                <button type="submit" className="b-btn b-btn-dark">
                  Add to plan
                </button>
              </form>
            </li>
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

function EditButton({ planId, index, op, label }: { planId: number; index: number; op: string; label: string }) {
  return (
    <form action={editPlan}>
      <input type="hidden" name="plan_id" value={planId} />
      <input type="hidden" name="index" value={index} />
      <input type="hidden" name="op" value={op} />
      <button type="submit" className="b-btn b-btn-outline b-btn-sm">
        {label}
      </button>
    </form>
  );
}
