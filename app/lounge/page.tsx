import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getIdeaPhotos, getMyRequests } from "@/lib/captions";
import { iconForType } from "@/components/Icon";
import { getCurrentUser, isProfileComplete } from "@/lib/profile";
import { tagsForMood } from "@/lib/moods";
import { MoodHome } from "./MoodHome";

export const metadata: Metadata = { title: "Discover | Spot Finder" };


/**
 * Members-only home. proxy.ts already sends signed-out visitors to /login;
 * the check here is a second line of defence, and also makes sure the
 * user has filled in their name first.
 */
/** Short label for a past mood: its tag if it has one, else the first few words. */
function shortMood(mood: string) {
  const tags = tagsForMood(mood);
  if (tags) return tags[tags.length - 1].label;
  return mood.length > 32 ? `${mood.slice(0, 30)}…` : mood;
}

export default async function LoungePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isProfileComplete(profile)) redirect("/welcome");

  const [mine, photos] = await Promise.all([getMyRequests(user.id, 20), getIdeaPhotos(iconForType)]);
  // Recent moods: newest 3, without repeats.
  const recent = mine.filter((r, i) => mine.findIndex((m) => m.mood === r.mood) === i).slice(0, 3);
  const seed = Math.floor(Math.random() * 100000);

  return (
    <main className="b-page">
      <div className="b-panel">
        {error && (
          <p className="b-notice" role="alert">
            {error}
          </p>
        )}

        <MoodHome
          firstName={profile?.first_name ?? "there"}
          seed={seed}
          usual={null}
          photos={photos}
          side={
            recent.length > 0 ? (
              <p className="b-recent-line">
                <span>Recent:</span>
                {recent.map((request) => (
                  <Link key={request.id} href={`/lounge/r/${request.id}`}>
                    {shortMood(request.mood)}
                  </Link>
                ))}
              </p>
            ) : null
          }
        />

      </div>
    </main>
  );
}
