"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react";
import type { AuthState } from "@/app/login/actions";
import { PhoneField } from "@/components/ui/PhoneField";

const FIELDS = {
  full_name: { label: "Full name", type: "text", autoComplete: "name" },
  email: { label: "Email", type: "email", autoComplete: "email" },
  phone: { label: "Phone number", type: "tel", autoComplete: "tel" },
  password: { label: "Password", type: "password", autoComplete: "current-password" },
  new_password: { label: "New password", type: "password", autoComplete: "new-password" },
};

// A hint only. The one hard rule is 8 characters.
function strengthOf(password: string) {
  if (password.length < 8) return { text: "At least 8 characters.", colour: "text-zinc-500" };
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  if (password.length >= 12 && kinds >= 2) return { text: "Strong password.", colour: "text-green-700" };
  if (kinds >= 3) return { text: "Good password.", colour: "text-green-700" };
  return { text: "Could be stronger. Try a longer password.", colour: "text-amber-700" };
}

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
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm !== "" && confirm !== newPassword;
  const strength = strengthOf(newPassword);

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
        if (key === "phone") return <PhoneField key={key} inputClassName="contact-input !p-4 !text-base" />;
        const { label, type, autoComplete } = FIELDS[key];
        const name = key === "new_password" ? "password" : key;
        const isPassword = type === "password";
        const isNew = key === "new_password";
        return (
          <div key={key} className="text-sm">
            <label htmlFor={key} className="flex items-center gap-2">
              {label}
            </label>
            <div className="relative">
              <input
                id={key}
                className={`contact-input !p-4 !text-base ${isPassword ? "!pr-14" : ""}`}
                name={name}
                type={isPassword && show ? "text" : type}
                autoComplete={autoComplete}
                minLength={isNew ? 8 : undefined}
                aria-describedby={isNew ? `${key}-hint` : undefined}
                required
                value={isNew ? newPassword : undefined}
                onChange={isNew ? (e) => setNewPassword(e.target.value) : undefined}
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
              <>
                <p id={`${key}-hint`} aria-live="polite" className={`mt-2 ${strength.colour}`}>
                  {strength.text}
                </p>
                <label htmlFor="confirm" className="mt-5 block">Confirm password</label>
                <input
                  id="confirm"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  ref={(el) => el?.setCustomValidity(mismatch ? "The passwords don’t match." : "")}
                  aria-invalid={mismatch}
                  aria-describedby="confirm-status"
                  className={`contact-input !p-4 !text-base ${mismatch ? "!border-red-700" : ""}`}
                />
                <p id="confirm-status" aria-live="polite" className={`mt-2 ${mismatch ? "text-red-700" : "text-green-700"}`}>
                  {mismatch ? "The passwords don’t match." : confirm ? "Passwords match." : ""}
                </p>
              </>
            )}
          </div>
        );
      })}
      {state.error && (
        <p role="alert" className="flex items-center gap-2 text-sm text-red-700">
          <CircleAlert size={16} className="shrink-0" aria-hidden /> {state.error}
        </p>
      )}
      {state.message && <p role="status" className="text-green-700 text-sm">{state.message}</p>}
      <button disabled={pending} className="flex w-full items-center justify-between bg-black px-7 py-6 text-sm font-semibold text-white disabled:opacity-50">
        {submit}
        {pending ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
      </button>
    </form>
  );
}
