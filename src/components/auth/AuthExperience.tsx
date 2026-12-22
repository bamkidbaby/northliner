"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import type { AuthState } from "@/app/login/actions";

type Mode = "signin" | "signup";
type AuthAction = (state: AuthState, form: FormData) => Promise<AuthState>;

export function AuthExperience({ initialMode, next, linkFailed, signIn, signUp }: { initialMode: Mode; next: string; linkFailed: boolean; signIn: AuthAction; signUp: AuthAction }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const creating = mode === "signup";
  function changeMode(nextMode: Mode) {
    if (nextMode === mode) return;
    setDirection(nextMode === "signup" ? "forward" : "backward");
    setMode(nextMode);
    router.replace(nextMode === "signup" ? "/login?mode=signup" : "/login", { scroll: false });
  }
  return <>
    <div className="mt-8 flex border-b border-zinc-300" aria-label="Account access mode">
      <button type="button" onClick={() => changeMode("signin")} aria-pressed={!creating} className={`auth-mode-tab ${!creating ? "auth-mode-tab-active" : ""}`}>Sign in</button>
      <button type="button" onClick={() => changeMode("signup")} aria-pressed={creating} className={`auth-mode-tab ${creating ? "auth-mode-tab-active" : ""}`}>Create account</button>
    </div>
    <div key={mode} className={`auth-mode-stage auth-mode-${direction}`}>
      {linkFailed && !creating && <p role="alert" className="mt-6 border-l-2 border-black bg-zinc-100 px-4 py-3 text-sm leading-6 text-zinc-900">That link couldn’t sign you in. If you were confirming your email, try signing in. For a password reset, request a new link and open it in this browser.</p>}
      {creating ? <AuthForm action={signUp} submit="Create account" fields={["full_name", "email", "phone", "new_password"]} /> : <AuthForm action={signIn} submit="Sign in" next={next} fields={["email", "password"]} />}
      <div className="mt-6 text-sm leading-6 text-zinc-600">{creating ? <p>Already have an account? <button type="button" onClick={() => changeMode("signin")} className="font-semibold text-black underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2">Sign in</button></p> : <Link href="/forgot-password" className="underline underline-offset-4 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2">Forgot password?</Link>}</div>
    </div>
  </>;
}
