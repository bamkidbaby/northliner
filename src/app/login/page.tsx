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
    `pb-4 font-semibold transition-colors ${active ? "text-black" : "text-zinc-500 hover:text-black"}`;

  return (
    <div className="grid min-h-screen lg:h-dvh lg:grid-cols-[1.1fr_1fr] lg:overflow-hidden">
      <BrandPanel />

      <div className="flex flex-col px-6 py-8 sm:px-10 lg:min-h-0 lg:overflow-y-auto lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden lg:px-11 lg:py-10">
        <div className="flex items-center justify-between gap-4 text-sm">
          <p className="display-text tracking-[0.2em]">NORTHLINE</p>
          <Link href="/" className="flex items-center gap-2 text-zinc-600">
            Return to website <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>

        <div className="mx-auto my-auto flex w-full max-w-[28rem] flex-col py-10">
          <p className="eyebrow text-zinc-500">Account access</p>
          <h1 className="display-text mt-4 text-5xl leading-[0.9] tracking-[-0.06em] sm:text-6xl">
            Access your journeys.
          </h1>
          <nav aria-label="Account" className="relative mt-10 grid grid-cols-2 border-b border-zinc-200 text-sm">
            <Link href="/login" aria-current={creating ? undefined : "page"} className={tab(!creating)}>Sign in</Link>
            <Link href="/login?mode=signup" aria-current={creating ? "page" : undefined} className={`text-right ${tab(creating)}`}>Create account</Link>
            {/* One underline that slides between the two tabs. */}
            <span aria-hidden className={`absolute -bottom-px left-0 h-0.5 w-1/2 bg-black transition-transform duration-500 ease-out motion-reduce:transition-none ${creating ? "translate-x-full" : ""}`} />
          </nav>
          {/* A new key replays the slide-in each time the tab changes. */}
          <div
            key={creating ? "signup" : "signin"}
            className={`flex flex-col transition duration-500 ease-out motion-reduce:transition-none starting:opacity-0 ${creating ? "starting:translate-x-8" : "starting:-translate-x-8"}`}
          >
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
    </div>
  );
}
