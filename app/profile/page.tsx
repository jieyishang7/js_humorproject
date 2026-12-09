import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { saveStyle } from "@/app/lounge/actions";
import { AvatarUploader } from "@/components/AvatarUploader";
import { ProfileForm } from "@/components/ProfileForm";
import { getEveningPlans, getMyRequests, getPlan } from "@/lib/captions";
import { displayName, getCurrentUser, initials } from "@/lib/profile";

export const metadata: Metadata = { title: "Your profile | Spot Finder" };

export default async function ProfilePage() {
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/login");

  const [moods, list, plans] = await Promise.all([getMyRequests(user.id, 100), getPlan(user.id), getEveningPlans(user.id)]);
  const style = new Set(((await cookies()).get("sf_style")?.value ?? "").split(","));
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

        <form action={saveStyle} className="b-form-card b-style-card">
          <div className="b-form-head">
            <div>
              <h2>My style</h2>
              <p>Optional. The AI keeps these in mind for every pick.</p>
            </div>
          </div>
          <div className="b-style-chips">
            {[
              ["quiet", "Quiet"],
              ["lively", "Lively"],
              ["indoor", "Indoor"],
              ["outdoor", "Outdoor"],
              ["cheap", "Cheap"],
              ["splurge", "Treat myself"],
            ].map(([value, label]) => (
              <label key={value} className="b-chip">
                <input type="checkbox" name="style" value={value} defaultChecked={style.has(value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <button type="submit" className="b-btn b-btn-outline b-btn-sm">
            Save style
          </button>
        </form>
      </div>
    </main>
  );
}
