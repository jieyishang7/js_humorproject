import type { Metadata } from "next";
import { Welcome } from "@/components/Welcome";

export const metadata: Metadata = { title: "Sign in | Spot Finder NYC" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <Welcome error={error} />;
}
