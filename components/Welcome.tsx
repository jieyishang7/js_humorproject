import { IconBadge } from "./Icon";
import { Pigeon } from "./Pigeon";
import { GoogleSignInButton } from "./GoogleSignInButton";

/** Signed-out landing (home and /login): the story, sign-in, and what you get. */
export function Welcome({ error }: { error?: string }) {
  return (
    <main className="b-page">
      <div className="b-panel b-welcome">
        <section className="b-welcome-hero">
          <div className="b-welcome-faces" aria-hidden="true">
            <IconBadge name="pizza" bg="#F9E7A6" size={60} />
            <IconBadge name="hotdog" bg="#F7D4E3" size={60} />
            <IconBadge name="cafe" bg="#D6F0E0" size={60} />
            <IconBadge name="park" bg="#E3F3A0" size={60} />
            <IconBadge name="book" bg="#FFFFFF" size={60} />
            <IconBadge name="museum" bg="#D3E6F6" size={60} />
          </div>
          <div>
            <h1>
              Don&apos;t know where to go?
              <br />
              We&apos;ll decide.
            </h1>
            <p>
              For anyone new to New York, tired of scrolling reviews, or just not in the mood to choose. Tell us how you feel, and the AI
              picks three different places: a park, a café, a museum, a late-night bite.
            </p>
          </div>
          <div className="b-welcome-foot">
            <div className="b-pip">
              <span className="b-pip-bubble">Leave it to me. I know every corner of this city.</span>
              <Pigeon size={130} className="b-pip-bird" />
            </div>
          </div>
        </section>

        <div className="b-welcome-side">
          <section className="b-signin">
            <h2>Sign in to start</h2>
            <p>Use your Google account. New here? Your profile is created automatically.</p>
            {error && (
              <p className="b-notice" role="alert">
                {error}
              </p>
            )}
            <GoogleSignInButton />
            <p className="b-fine">We only use your name, email and the details you choose to share.</p>
          </section>
          <div className="b-benefit" style={{ background: "#E3F3A0" }}>
            <IconBadge name="sparkles" size={44} />
            <p>
              <strong>3 picks for any mood</strong> with photos, how long it takes to get there and the best time to go
            </p>
          </div>
          <div className="b-benefit" style={{ background: "#F7D4E3" }}>
            <IconBadge name="dice" size={44} />
            <p>
              <strong>Not feeling it?</strong> Swap one pick, or get 3 new ones. Love a place? Rate it with a ♥ so others can find it too
            </p>
          </div>
          <div className="b-benefit" style={{ background: "#D3E6F6" }}>
            <IconBadge name="route" size={44} />
            <p>
              <strong>Save &amp; plan.</strong> Save places to My list for later. Got some free time, any time of day? The AI plans your outing: 2–3 nearby stops, with times
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
