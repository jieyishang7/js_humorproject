import Image from "next/image";
import Link from "next/link";
import { displayName, getCurrentUser, initials } from "@/lib/profile";
import { Icon } from "./Icon";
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
        <Link href={user ? "/lounge" : "/"} className="b-logo" aria-label="Spot Finder NYC home">
          <span className="b-logo-mark"><Icon name="pin" size={22} /></span>
          <span>Spot Finder</span>
        </Link>

        <NavLinks signedIn={Boolean(user)} />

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
