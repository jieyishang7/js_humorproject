import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AvatarUploader } from "@/components/AvatarUploader";
import { ProfileForm } from "@/components/ProfileForm";
import { getEveningPlans, getMyRequests, getPlan } from "@/lib/captions";
import { displayName, getCurrentUser, initials } from "@/lib/profile";

export const metadata: Metadata = { title: "Your profile | Spot Finder NYC" };

export default async function ProfilePage() {
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/login");

  const [moods, list, plans] = await Promise.all([getMyRequests(user.id, 100), getPlan(user.id), getEveningPlans(user.id)]);
  const been = list.filter((item) => item.visited_at).length;
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/New_York" })
    : null;

  return (
    <main className="b-page">
      <div className="b-panel b-profile">
        <aside className="b-profile-side" style={{ background: "#D3E6F6" }}>
          <div className="b-profile-photo">
            <AvatarUploader userId={user.id} initialUrl={profile?.avatar_url ?? null} initials={initials(profile, user)} />
          </div>
          <h1>{displayName(profile, user)}</h1>
          {profile?.tagline && <p className="b-profile-tagline">“{profile.tagline}”</p>}
          <p className="b-profile-meta">
            {user.email}
            {memberSince && <> · member since {memberSince}</>}
          </p>
          <div className="b-stats">
            <Link href="/lounge">
              <strong>{moods.length}</strong>
              <span>moods asked</span>
            </Link>
            <Link href="/plan">
              <strong>{list.length - been}</strong>
              <span>want to go</span>
            </Link>
            <Link href="/plan?tab=been">
              <strong>{been}</strong>
              <span>been there</span>
            </Link>
            <Link href="/plans">
              <strong>{plans.length}</strong>
              <span>plans</span>
            </Link>
          </div>
        </aside>

        <ProfileForm
          from="profile"
          defaults={{
            first_name: profile?.first_name ?? null,
            last_name: profile?.last_name ?? null,
            tagline: profile?.tagline ?? null,
            current_area: profile?.current_area ?? null,
            cities_visited: profile?.cities_visited ?? null,
            favorite_spot: profile?.favorite_spot ?? null,
          }}
          submitLabel="Save changes"
        />
      </div>
    </main>
  );
}
