import type { Metadata } from "next";
import { Outfit, Space_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";
import "./bento.css";

const display = Outfit({ subsets: ["latin"], variable: "--font-display" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Spot Finder NYC",
  description: "Don't know where to go? Tap a mood and the AI picks three different NYC places for you.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <footer className="b-footer">
          <span>Spot Finder NYC · The Humor Project</span>
          <span>AI picks · ♥ ratings from people like you</span>
        </footer>
      </body>
    </html>
  );
}
