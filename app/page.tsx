import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Welcome } from "@/components/Welcome";
import { getCurrentUser } from "@/lib/profile";

/** Signed-out visitors see the story and sign-in; members go straight to Discover. */
export default async function Home() {
  // Read the session on every request, rather than freezing the page at build time.
  await connection();

  let user = null;
  try {
    ({ user } = await getCurrentUser());
  } catch {
    // Missing configuration: show the welcome screen.
  }
  if (user) redirect("/lounge");
  return <Welcome />;
}
