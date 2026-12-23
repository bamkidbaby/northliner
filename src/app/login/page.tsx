import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { redirect } from "next/navigation";
import { BrandPanel } from "@/components/auth/BrandPanel";
import { AuthForm } from "@/components/auth/AuthForm";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { getCurrentUser, getRole, safeNext } from "@/lib/auth/roles";
import { signIn, signUp } from "./actions";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string; link?: string; reason?: string }>;
}) {
  const { mode, next = "", link, reason } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(safeNext(next, await getRole(user.id)));
  const creating = mode === "signup";

  const tab = (active: boolean) =>
    `border-b-2 pb-4 font-semibold ${active ? "border-black text-black" : "border-zinc-200 text-zinc-500"}`;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <BrandPanel />

      <div className="flex flex-col px-6 py-8 sm:px-10 lg:px-11 lg:py-10">
        <div className="flex items-center justify-between gap-4 text-sm">
          <p className="display-text tracking-[0.2em]">NORTHLINE</p>
          <Link href="/" className="flex items-center gap-2 text-zinc-600">
            Return to website <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[28rem] flex-1 flex-col justify-center py-10">
          <p className="eyebrow text-zinc-500">Account access</p>
          <h1 className="display-text mt-4 text-5xl leading-[0.9] tracking-[-0.06em] sm:text-6xl">
            Access your journeys.
          </h1>
          <nav aria-label="Account" className="mt-10 grid grid-cols-2 text-sm">
            <Link href="/login" aria-current={creating ? undefined : "page"} className={tab(!creating)}>Sign in</Link>
            <Link href="/login?mode=signup" aria-current={creating ? "page" : undefined} className={`text-right ${tab(creating)}`}>Create account</Link>
          </nav>
          {link === "failed" && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              That link couldn’t sign you in. Try again, or request a new link and open it in this browser.
              {reason && <span className="block">Error code: {reason.slice(0, 60)}</span>}
            </p>
          )}
          {link === "google" && (
            <p role="alert" className="mt-4 text-sm text-amber-700">
              Google sign-in wasn’t completed. Try again, or use your email and password.
            </p>
          )}
          {creating ? (
            <AuthForm key="signup" action={signUp} submit="Create account" fields={["full_name", "email", "phone", "new_password"]} />
          ) : (
            <AuthForm key="signin" action={signIn} submit="Sign in" next={next} fields={["email", "password"]} />
          )}
          <GoogleButton label={creating ? "Sign up with Google" : "Continue with Google"} />
          {!creating && (
            <Link href="/forgot-password" className="mt-8 self-start text-sm text-zinc-600 underline underline-offset-4">
              Forgot password?
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
