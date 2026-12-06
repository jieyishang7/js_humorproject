"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/lounge", label: "Discover" },
  { href: "/plans", label: "Plans" },
  { href: "/plan", label: "My list" },
];

/** Pill navigation; the current section gets the black pill. */
export function NavLinks({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  if (!signedIn) return null;
  return (
    <nav className="b-nav" aria-label="Main">
      {LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link key={link.href} href={link.href} className="b-nav-link" data-active={active} aria-current={active ? "page" : undefined}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
