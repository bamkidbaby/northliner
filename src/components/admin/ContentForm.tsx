"use client";

import { startTransition, useActionState } from "react";
import { Save } from "lucide-react";
import type { SaveState } from "@/app/admin/content/actions";
import type { Field } from "@/lib/admin-content";

export function ContentForm({
  fields,
  item,
  action,
}: {
  fields: Field[];
  item: Record<string, unknown>;
  action: (previous: SaveState, form: FormData) => Promise<SaveState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  // Submitting this way keeps what was typed when validation fails.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form method="post" onSubmit={submit} className="mt-8 space-y-5">
      {fields.map(({ name, label, type, min, max }) => {
        const raw = item[name];
        const value = Array.isArray(raw) ? raw.join("\n") : String(raw ?? "");
        return (
          <label key={name} className="block text-sm">
            {label}
            {type === "textarea" || type === "list" ? (
              <textarea name={name} rows={4} defaultValue={value} className="contact-input" required />
            ) : (
              <input
                name={name}
                type={type === "number" ? "number" : type === "image" ? "url" : "text"}
                min={min}
                max={max}
                defaultValue={value}
                className="contact-input"
                required
              />
            )}
          </label>
        );
      })}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="flex items-center gap-2 bg-black px-6 py-4 text-sm font-semibold text-white disabled:opacity-50">
        <Save size={16} aria-hidden /> {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
