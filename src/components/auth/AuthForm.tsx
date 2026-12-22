"use client";

import { startTransition, useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import type { AuthState } from "@/app/login/actions";

const FIELDS = {
  full_name: { label: "Full name", type: "text", autoComplete: "name" },
  email: { label: "Email", type: "email", autoComplete: "email" },
  phone: { label: "Phone", type: "tel", autoComplete: "tel" },
  password: { label: "Password", type: "password", autoComplete: "current-password" },
  new_password: { label: "New password", type: "password", autoComplete: "new-password" },
};

export function AuthForm({
  action,
  fields,
  submit,
  next,
}: {
  action: (state: AuthState, form: FormData) => Promise<AuthState>;
  fields: (keyof typeof FIELDS)[];
  submit: string;
  next?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const hasPassword = fields.some((field) => field === "password" || field === "new_password");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    startTransition(() => formAction(new FormData(form)));
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} className="auth-form mt-7 space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((key) => {
        const { label, type, autoComplete } = FIELDS[key];
        const name = key === "new_password" ? "password" : key;
        const isPassword = type === "password";
        const visible = visiblePasswords[key];
        const hintId = isPassword ? `${key}-hint` : undefined;
        return (
          <div key={key}>
            <label htmlFor={key} className="eyebrow block text-zinc-700">
              {label}
            </label>
            <div className="relative mt-2">
              <input
                id={key}
                className="auth-input"
                name={name}
                type={isPassword && visible ? "text" : type}
                autoComplete={autoComplete}
                minLength={key === "new_password" ? 8 : undefined}
                aria-describedby={hintId}
                required
              />
              {isPassword && (
                <button
                  type="button"
                  onClick={() => setVisiblePasswords((current) => ({ ...current, [key]: !current[key] }))}
                  className="absolute inset-y-0 right-0 inline-flex items-center px-4 text-zinc-500 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black"
                  aria-label={visible ? "Hide password" : "Show password"}
                >
                  {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              )}
            </div>
            {isPassword && (
              <p id={hintId} className="mt-2 text-xs leading-5 text-zinc-500">
                Use at least 8 characters.
              </p>
            )}
          </div>
        );
      })}
      {state.error && <p role="alert" className="border-l-2 border-black bg-zinc-100 px-4 py-3 text-sm leading-6 text-zinc-900">{state.error}</p>}
      {state.message && <p role="status" className="border-l-2 border-black bg-zinc-100 px-4 py-3 text-sm leading-6 text-zinc-900">{state.message}</p>}
      <button disabled={pending} className="flex w-full items-center justify-between bg-black px-5 py-4 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-500">
        {pending ? "Please wait" : submit}
        {pending ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
      </button>
      {hasPassword && <p className="text-xs leading-5 text-zinc-500">Your details are handled securely by Northline.</p>}
    </form>
  );
}
