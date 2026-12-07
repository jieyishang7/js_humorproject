import Image from "next/image";
import Link from "next/link";
import { displayName, getCurrentUser, initials } from "@/lib/profile";
import { NavLinks } from "./NavLinks";

export async function SiteHeader() {
  let session: Awaited<ReturnType<typeof getCurrentUser>> = { user: null, profile: null };
  try {
    session = await getCurrentUser();
  } catch {
    // Missing env vars: the page itself shows the configuration error.
  }
  const { user, profile } = session;

  return (
    <header className="b-header">
      <div className="b-header-inner">
        <div className="b-header-left">
          <Link href={user ? "/lounge" : "/"} className="b-logo" aria-label="Spot Finder NYC home">
          <span className="b-logo-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s-7-6.4-7-12a7 7 0 0 1 14 0c0 5.6-7 12-7 12Z" fill="#FFFFFF" />
              <circle cx="12" cy="10" r="2.6" fill="#F59E2B" />
            </svg>
          </span>
          <span>Spot Finder NYC</span>
        </Link>

          <NavLinks signedIn={Boolean(user)} />
        </div>

        <div className="b-account">
          {user ? (
            <>
              <Link href="/profile" className="b-avatar" title={`${displayName(profile, user)} · your profile`}>
                {profile?.avatar_url ? (
                  <Image src={profile.avatar_url} alt="" fill unoptimized sizes="44px" />
                ) : (
                  <span>{initials(profile, user)}</span>
                )}
              </Link>
              <form action="/auth/signout" method="post">
                <button type="submit" className="b-link-btn">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="b-btn b-btn-dark">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
