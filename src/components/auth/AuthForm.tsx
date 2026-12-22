"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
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

  return (
    <form action={formAction} className="mt-8 space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((key) => {
        const { label, type, autoComplete } = FIELDS[key];
        const name = key === "new_password" ? "password" : key;
        return (
          <label key={key} className="block text-sm">
            {label}
            <input
              className="contact-input"
              name={name}
              type={type}
              autoComplete={autoComplete}
              minLength={key === "new_password" ? 8 : undefined}
              required
            />
          </label>
        );
      })}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm">{state.message}</p>}
      <button disabled={pending} className="flex w-full items-center justify-between bg-black px-5 py-4 text-sm font-semibold text-white disabled:opacity-50">
        {submit}
        {pending ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
      </button>
    </form>
  );
}
