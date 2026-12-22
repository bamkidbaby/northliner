import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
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
    <div className="grid min-h-screen lg:grid-cols-[1.2fr_1fr]">
      <div className="relative min-h-64 bg-black text-white">
        <Image
          src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1600&q=85"
          alt="Black premium sedan on a city road"
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover grayscale"
        />
        {/* Darker at the top and bottom, where the text sits. */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/55 to-black/90" />
        <div className="relative flex h-full flex-col justify-between gap-12 p-8 lg:p-12">
          <p className="display-text text-lg tracking-[0.2em]">NORTHLINE</p>
          <p className="display-text text-5xl leading-none lg:text-7xl">
            Every journey,
            <br />
            in hand.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h1 className="display-text text-4xl">{creating ? "Create account" : "Sign in"}</h1>
          {link === "failed" && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              That link couldn’t sign you in. If you were confirming your email, try signing in.
              For a password reset, request a new link and open it in this browser.
            </p>
          )}
          {creating ? (
            <AuthForm key="signup" action={signUp} submit="Create account" fields={["full_name", "email", "phone", "new_password"]} />
          ) : (
            <AuthForm key="signin" action={signIn} submit="Sign in" next={next} fields={["email", "password"]} />
          )}
          <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm underline">
            <Link href={creating ? "/login" : "/login?mode=signup"}>
              {creating ? "I already have an account" : "Create an account"}
            </Link>
            {!creating && <Link href="/forgot-password">Forgot password?</Link>}
          </div>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-sm"
          >
            <ArrowLeft size={16} aria-hidden /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
