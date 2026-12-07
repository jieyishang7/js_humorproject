"use client";

import { useActionState } from "react";
import { saveProfile, type ProfileFormState } from "@/app/profile/actions";
import { IconBadge } from "./Icon";

type Defaults = {
  first_name: string | null;
  last_name: string | null;
  tagline: string | null;
  current_area: string | null;
  cities_visited: string | null;
  favorite_spot: string | null;
};

type Props = { from: "welcome" | "profile"; defaults: Defaults; submitLabel: string };

const initialState: ProfileFormState = { status: "idle" };

const AREAS = [
  "Morningside Heights",
  "Upper West Side",
  "Upper East Side",
  "Harlem",
  "Midtown",
  "Chelsea",
  "Greenwich Village",
  "East Village",
  "Lower East Side",
  "SoHo",
  "Financial District",
  "Brooklyn (Williamsburg, Bushwick…)",
  "Brooklyn (Park Slope, Downtown…)",
  "Queens (Astoria, LIC…)",
  "The Bronx",
  "Not in NYC right now",
];

export function ProfileForm({ from, defaults, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(saveProfile, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="b-form" noValidate>
      <input type="hidden" name="from" value={from} />

      <section className="b-form-card">
        <div className="b-form-head">
          <IconBadge name="sparkles" bg="#F9E7A6" size={44} />
          <div>
            <h2>Your name</h2>
            <p>So we know what to call you.</p>
          </div>
        </div>
        <div className="b-field-row">
          <label className="b-field">
            <span>First name</span>
            <input
              name="first_name"
              defaultValue={defaults.first_name ?? ""}
              autoComplete="given-name"
              maxLength={50}
              required
              aria-invalid={Boolean(errors.first_name)}
              placeholder="Anna"
            />
            {errors.first_name && <em className="b-field-error">{errors.first_name}</em>}
          </label>
          <label className="b-field">
            <span>Last name</span>
            <input
              name="last_name"
              defaultValue={defaults.last_name ?? ""}
              autoComplete="family-name"
              maxLength={50}
              required
              aria-invalid={Boolean(errors.last_name)}
              placeholder="Lee"
            />
            {errors.last_name && <em className="b-field-error">{errors.last_name}</em>}
          </label>
        </div>
      </section>

      <section className="b-form-card" style={{ background: "#E3F3A0" }}>
        <div className="b-form-head">
          <IconBadge name="pin" size={44} />
          <div>
            <h2>Where are you based?</h2>
            <p>Optional. Travel times are measured from here.</p>
          </div>
        </div>
        <div className="b-area-chips" role="radiogroup" aria-label="Your area">
          {[...AREAS, ...(defaults.current_area && !AREAS.includes(defaults.current_area) ? [defaults.current_area] : [])].map((area) => (
            <label key={area} className="b-chip">
              <input type="radio" name="current_area" value={area} defaultChecked={defaults.current_area === area} />
              <span>{area}</span>
            </label>
          ))}
          <label className="b-chip">
            <input type="radio" name="current_area" value="" defaultChecked={!defaults.current_area} />
            <span>Skip</span>
          </label>
        </div>
        {errors.current_area && <em className="b-field-error">{errors.current_area}</em>}
      </section>

      <section className="b-form-card" style={{ background: "#F7D4E3" }}>
        <div className="b-form-head">
          <IconBadge name="heart" size={44} />
          <div>
            <h2>A little about you</h2>
            <p>Optional. The AI uses this to pick places you&apos;ll actually like.</p>
          </div>
        </div>
        <label className="b-field">
          <span>☕ Your favorite hangout</span>
          <input
            name="favorite_spot"
            defaultValue={defaults.favorite_spot ?? ""}
            maxLength={120}
            aria-invalid={Boolean(errors.favorite_spot)}
            placeholder="Hungarian Pastry Shop"
          />
          {errors.favorite_spot && <em className="b-field-error">{errors.favorite_spot}</em>}
        </label>
        <label className="b-field">
          <span>✨ Your vibe in one line</span>
          <input
            name="tagline"
            defaultValue={defaults.tagline ?? ""}
            maxLength={120}
            aria-invalid={Boolean(errors.tagline)}
            placeholder="Bookstores by day, rooftops by night."
          />
          {errors.tagline && <em className="b-field-error">{errors.tagline}</em>}
        </label>
        <label className="b-field">
          <span>🌍 Cities you&apos;ve been to</span>
          <input
            name="cities_visited"
            defaultValue={defaults.cities_visited ?? ""}
            maxLength={200}
            aria-invalid={Boolean(errors.cities_visited)}
            placeholder="Chicago, Tokyo, Paris"
          />
          <small>Separate with commas.</small>
          {errors.cities_visited && <em className="b-field-error">{errors.cities_visited}</em>}
        </label>
      </section>

      <div className="b-form-foot">
        <button type="submit" className="b-btn b-btn-dark" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        {state.message && (
          <p className={state.status === "saved" ? "b-form-ok" : "b-field-error"} role="status">
            {state.status === "saved" ? "✓ " : ""}
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
