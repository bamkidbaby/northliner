"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { PhoneField } from "@/components/ui/PhoneField";
import { updateProfile } from "./actions";

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, action, pending] = useActionState(updateProfile, {});
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }
  return (
    <form onSubmit={submit} className="mt-4 max-w-sm space-y-4">
      <label className="block text-sm">
        Full name
        <input name="full_name" defaultValue={name} required className="contact-input" />
      </label>
      <PhoneField defaultValue={phone} />
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-green-700">{state.message}</p>}
      <button disabled={pending} className="bg-black px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
        {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}
