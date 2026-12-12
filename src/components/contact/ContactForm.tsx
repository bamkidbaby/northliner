"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { Send } from "lucide-react";
import { createEnquiry, type EnquiryState } from "@/app/contact/actions";
import { track } from "@/lib/analytics";
import { SuccessCheck } from "@/components/ui/SuccessCheck";

const initialState: EnquiryState = { status: "idle" };

export function ContactForm() {
  const [round, setRound] = useState(0);
  return <Form key={round} onReset={() => setRound((n) => n + 1)} />;
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(
    createEnquiry,
    initialState,
  );

  useEffect(() => {
    if (state.status === "success") track("enquiry-sent");
  }, [state.status]);

  // Submitting this way stops React clearing the fields when validation fails.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  const error = (name: string) =>
    state.errors?.[name] && (
      <p role="alert" className="mt-1 text-xs text-red-700">
        {state.errors[name]}
      </p>
    );

  if (state.status === "success")
    return (
      <div role="status" className="border border-zinc-200 bg-white p-8">
        <SuccessCheck />
        <p className="mt-6 text-2xl font-semibold tracking-[-.04em]">
          Message received.
        </p>
        <p className="mt-3 text-zinc-600">
          Thank you. A Northline coordinator will be in touch shortly.
        </p>
        <button
          className="mt-6 text-sm font-semibold underline"
          onClick={onReset}
        >
          Send another message
        </button>
      </div>
    );

  return (
    <form className="bg-white p-6 sm:p-8" method="post" onSubmit={submit}>
      <div aria-hidden="true" className="absolute -left-2499.75">
        <label>
          Leave this empty
          <input name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Full Name
          <input
            name="name"
            required
            maxLength={200}
            autoComplete="name"
            className="contact-input"
          />
          {error("name")}
        </label>
        <label className="text-sm font-medium">
          Email
          <input
            name="email"
            required
            maxLength={200}
            type="email"
            autoComplete="email"
            className="contact-input"
          />
          {error("email")}
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Subject
          <input
            name="subject"
            required
            maxLength={200}
            className="contact-input"
          />
          {error("subject")}
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          How can we help?
          <textarea
            name="message"
            required
            maxLength={3000}
            rows={5}
            className="contact-input"
          />
          {error("message")}
        </label>
      </div>
      {state.message && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {state.message}
        </p>
      )}
      <button
        disabled={pending}
        className="mt-6 inline-flex items-center gap-3 bg-black px-6 py-4 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send Message"} <Send size={16} />
      </button>
    </form>
  );
}
