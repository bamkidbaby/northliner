import { redirect } from "next/navigation";
import { AuthExperience } from "@/components/auth/AuthExperience";
import { AuthShell } from "@/components/auth/AuthShell";
import { getCurrentUser, getRole, safeNext } from "@/lib/auth/roles";
import { signIn, signUp } from "./actions";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string; link?: string }>;
}) {
  const { mode, next = "", link } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(safeNext(next, await getRole(user.id)));
  const creating = mode === "signup";

  return (
    <AuthShell eyebrow="Account access" title="Access your journeys.">
      <AuthExperience initialMode={creating ? "signup" : "signin"} next={next} linkFailed={link === "failed"} signIn={signIn} signUp={signUp} />
    </AuthShell>
  );
}
