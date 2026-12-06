import { FoodFace } from "./FoodFace";
import { GoogleSignInButton } from "./GoogleSignInButton";

/** Signed-out landing (home and /login): the story, sign-in, and what you get. */
export function Welcome({ error }: { error?: string }) {
  return (
    <main className="b-page">
      <div className="b-panel b-welcome">
        <section className="b-welcome-hero">
          <div className="b-welcome-faces" aria-hidden="true">
            <FoodFace expression="sleepy" fill="#D3E6F6" size={64} />
            <FoodFace expression="wow" fill="#F9E7A6" size={64} />
            <FoodFace expression="cheeky" fill="#F7D4E3" size={64} />
            <FoodFace expression="calm" fill="#D6F0E0" size={64} />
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
          <span className="b-sticker b-sticker-static">For the indecisive &amp; the curious</span>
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
            <FoodFace expression="happy" fill="#FFFFFF" size={44} />
            <p>
              <strong>3 picks for any mood</strong> with photos, how long it takes to get there and the best time to go
            </p>
          </div>
          <div className="b-benefit" style={{ background: "#F7D4E3" }}>
            <FoodFace expression="cheeky" fill="#FFFFFF" size={44} />
            <p>
              <strong>Not feeling it?</strong> Swap one pick, or get 3 new ones. ♥ the good ones so others find them too
            </p>
          </div>
          <div className="b-benefit" style={{ background: "#D3E6F6" }}>
            <FoodFace expression="calm" fill="#FFFFFF" size={44} />
            <p>
              <strong>Save &amp; plan.</strong> Keep a list, and let the AI turn picks into an evening with stops in order
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
