"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import type { AuthState } from "@/app/login/actions";
import { PhoneField } from "@/components/ui/PhoneField";

const FIELDS = {
  full_name: { label: "Full name", type: "text", autoComplete: "name" },
  email: { label: "Email", type: "email", autoComplete: "email" },
  phone: { label: "Phone number", type: "tel", autoComplete: "tel" },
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
  const [show, setShow] = useState(false);

  // Submitting this way stops React from clearing the fields after an error.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form action={formAction} onSubmit={onSubmit} className="mt-8 space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((key) => {
        if (key === "phone") return <PhoneField key={key} />;
        const { label, type, autoComplete } = FIELDS[key];
        const name = key === "new_password" ? "password" : key;
        const isPassword = type === "password";
        const isNew = key === "new_password";
        return (
          <div key={key} className="text-sm">
            <label htmlFor={key}>{label}</label>
            <div className="relative">
              <input
                id={key}
                className={`contact-input ${isPassword ? "pr-12" : ""}`}
                name={name}
                type={isPassword && show ? "text" : type}
                autoComplete={autoComplete}
                minLength={isNew ? 8 : undefined}
                aria-describedby={isNew ? `${key}-hint` : undefined}
                required
              />
              {isPassword && (
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center"
                >
                  {show ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                </button>
              )}
            </div>
            {isNew && (
              <p id={`${key}-hint`} className="mt-2 text-zinc-500">
                At least 8 characters.
              </p>
            )}
          </div>
        );
      })}
      {state.error && <p role="alert" className="text-red-700 text-sm">{state.error}</p>}
      {state.message && <p role="status" className="text-green-700 text-sm">{state.message}</p>}
      <button disabled={pending} className="flex w-full items-center justify-between bg-black px-5 py-4 text-sm font-semibold text-white disabled:opacity-50">
        {submit}
        {pending ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
      </button>
    </form>
  );
}
