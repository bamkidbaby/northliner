"use client";

import { useActionState } from "react";
import { ArrowRight, CircleAlert, LoaderCircle, Lock, Mail } from "lucide-react";
import { signIn, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});

  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block text-sm">
        <span className="flex items-center gap-2"><Mail size={16} aria-hidden /> Email</span>
        <input className="contact-input" type="email" name="email" autoComplete="username" required />
      </label>
      <label className="block text-sm">
        <span className="flex items-center gap-2"><Lock size={16} aria-hidden /> Password</span>
        <input className="contact-input" type="password" name="password" autoComplete="current-password" required />
      </label>
      {state.error && (
        <p role="alert" className="flex items-center gap-2 text-sm text-red-700">
          <CircleAlert size={16} aria-hidden /> {state.error}
        </p>
      )}
      <button disabled={pending} className="flex w-full items-center justify-between bg-black px-5 py-4 text-sm font-semibold text-white disabled:opacity-50">
        {pending ? "Signing in…" : "Sign in"}
        {pending ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
      </button>
    </form>
  );
}
