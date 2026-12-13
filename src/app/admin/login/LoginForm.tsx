"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});

  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block text-sm">
        Email
        <input className="contact-input" type="email" name="email" autoComplete="username" required />
      </label>
      <label className="block text-sm">
        Password
        <input className="contact-input" type="password" name="password" autoComplete="current-password" required />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">{state.error}</p>
      )}
      <button disabled={pending} className="w-full bg-black p-3 text-sm font-semibold text-white disabled:opacity-50">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
