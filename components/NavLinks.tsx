"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SIGNED_IN = [
  { href: "/lounge", label: "Find a spot" },
  { href: "/everyone", label: "Get inspired" },
  { href: "/plans", label: "Make a plan" },
  { href: "/plan", label: "My list" },
];

function Lock() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

/** Text navigation; the current page is darker. Signed-out visitors see a lock on "Find a spot". */
export function NavLinks({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const links = signedIn
    ? SIGNED_IN
    : [
        { href: "/", label: "Home" },
        { href: "/login", label: "Find a spot", locked: true },
      ];
  return (
    <nav className="b-nav" aria-label="Main">
      {links.map((link) => {
        const active = link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link key={link.href + link.label} href={link.href} className="b-nav-link" data-active={active} aria-current={active ? "page" : undefined}>
            {link.label}
            {"locked" in link && link.locked && <Lock />}
          </Link>
        );
      })}
    </nav>
  );
}
