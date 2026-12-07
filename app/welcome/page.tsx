import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AvatarUploader } from "@/components/AvatarUploader";
import { IconBadge } from "@/components/Icon";
import { Pigeon } from "@/components/Pigeon";
import { ProfileForm } from "@/components/ProfileForm";
import { getCurrentUser, initials, isProfileComplete } from "@/lib/profile";

export const metadata: Metadata = { title: "Welcome | Spot Finder NYC" };

/** Shown right after the first sign-in, until first and last name are filled in. */
export default async function WelcomePage() {
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/login");
  if (isProfileComplete(profile)) redirect("/lounge");

  return (
    <main className="b-page">
      <div className="b-panel b-profile">
        <aside className="b-profile-side" style={{ background: "#E5CCF4" }}>
          <div className="b-welcome-faces" aria-hidden="true">
            <IconBadge name="pizza" bg="#F9E7A6" size={52} />
            <IconBadge name="cafe" bg="#D6F0E0" size={52} />
            <IconBadge name="park" bg="#E3F3A0" size={52} />
            <IconBadge name="museum" bg="#D3E6F6" size={52} />
          </div>
          <p className="b-step">Almost there · 1 quick step</p>
          <h1>Welcome! What should we call you?</h1>
          <p>
            You&apos;re signed in as <strong>{user.email}</strong>. Add your name (and a photo if you like). Everything else is optional,
            but it helps the AI pick places you&apos;ll love.
          </p>
          {!profile && (
            <p className="b-notice" role="alert">
              We couldn&apos;t find your profile. Make sure the profiles table and trigger exist in Supabase.
            </p>
          )}
          <div className="b-profile-photo">
            <AvatarUploader userId={user.id} initialUrl={profile?.avatar_url ?? null} initials={initials(profile, user)} />
          </div>
          <div className="b-pip b-pip-side">
            <span className="b-pip-bubble">Nice to meet you! I&apos;m Pip.</span>
            <Pigeon size={96} className="b-pip-bird" />
          </div>
        </aside>

        <ProfileForm
          from="welcome"
          defaults={{
            first_name: profile?.first_name ?? null,
            last_name: profile?.last_name ?? null,
            tagline: profile?.tagline ?? null,
            current_area: profile?.current_area ?? null,
            cities_visited: profile?.cities_visited ?? null,
            favorite_spot: profile?.favorite_spot ?? null,
          }}
          submitLabel="Start exploring →"
        />
      </div>
    </main>
  );
}
