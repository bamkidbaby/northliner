"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { PhoneField } from "@/components/ui/PhoneField";
import { addDriver } from "./actions";

export function DriverForm() {
  const [state, action, pending] = useActionState(addDriver, {});
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }
  return (
    <form onSubmit={submit} autoComplete="off" className="mt-4 space-y-4">
      <label className="block text-sm">Full name<input name="full_name" required className="contact-input" /></label>
      <label className="block text-sm">Email<input name="email" type="email" required className="contact-input" /></label>
      <PhoneField />
      <label className="block text-sm">
        Temporary password
        <input name="password" type="text" minLength={8} required autoComplete="off" className="contact-input" />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-green-700">{state.message}</p>}
      <button disabled={pending} className="w-full bg-black p-3 text-sm font-semibold text-white disabled:opacity-50">
        {pending ? "Adding…" : "Add driver"}
      </button>
    </form>
  );
}
