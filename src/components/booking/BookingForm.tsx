"use client";

import {
  startTransition,
  Suspense,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import type { Service, Vehicle } from "@/lib/data";
import { createBooking, type BookingState } from "@/app/booking/actions";
import { track } from "@/lib/analytics";

const fieldClass =
  "mt-2 w-full border border-zinc-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-black focus:ring-1 focus:ring-black";
type BookingFormProps = {
  services: Pick<Service, "slug" | "title">[];
  fleet: Pick<Vehicle, "slug" | "name">[];
};

type Prefill = {
  pickup?: string;
  destination?: string;
  date?: string;
  passengers?: string;
};

const initialState: BookingState = { status: "idle" };

export function BookingForm(props: BookingFormProps) {
  const [round, setRound] = useState(0);
  const reset = () => setRound((n) => n + 1);

  // useSearchParams needs a Suspense boundary for static pages to build.
  return (
    <Suspense fallback={<Form {...props} prefill={{}} onReset={reset} />}>
      <PrefilledForm key={round} {...props} onReset={reset} />
    </Suspense>
  );
}

function PrefilledForm(props: BookingFormProps & { onReset: () => void }) {
  const params = useSearchParams();
  const prefill: Prefill = {
    pickup: params.get("from") ?? undefined,
    destination: params.get("to") ?? undefined,
    date: params.get("date") ?? undefined,
    passengers: params.get("passengers") ?? undefined,
  };
  return <Form {...props} prefill={prefill} />;
}

function Form({
  services,
  fleet,
  prefill,
  onReset,
}: BookingFormProps & { prefill: Prefill; onReset: () => void }) {
  const [state, formAction, pending] = useActionState(
    createBooking,
    initialState,
  );
  const errors = state.errors ?? {};
  const started = useRef(false);

  useEffect(() => {
    if (state.status === "success") track("booking-complete");
  }, [state.status]);

  function start() {
    if (started.current) return;
    started.current = true;
    track("booking-start");
  }

  // Submitting this way stops React clearing the fields when validation fails.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  if (state.status === "success")
    return (
      <div
        role="status"
        className="border border-zinc-200 bg-white p-8 sm:p-12"
      >
        <CheckCircle2 size={36} strokeWidth={1.5} />
        <h2 className="mt-6 text-3xl font-semibold tracking-[-.05em]">
          We’ve received your request.
        </h2>
        <p className="mt-3 max-w-md leading-7 text-zinc-600">
          Thanks for sharing the details. A Northline coordinator will follow up
          to confirm the journey.
        </p>
        <button
          onClick={onReset}
          className="mt-8 border border-black px-5 py-3 text-sm font-semibold"
        >
          Plan another journey
        </button>
      </div>
    );
  const error = (name: string) =>
    errors[name] && (
      <p role="alert" className="mt-1 text-xs text-red-700">
        {errors[name]}
      </p>
    );
  return (
    <form
      noValidate
      onChange={start}
      action={formAction}
      onSubmit={submit}
      className="grid gap-5 bg-white p-5 sm:grid-cols-2 sm:p-8 lg:p-10"
    >
      <label className="text-sm font-medium">
        Journey Type
        <select name="type" className={fieldClass}>
          {services.map((s) => (
            <option key={s.slug}>{s.title}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        Vehicle
        <select name="vehicle" className={fieldClass}>
          <option>Let Northline recommend</option>
          {fleet.map((v) => (
            <option key={v.slug}>{v.name}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        Pickup Location
        <input
          name="pickup"
          defaultValue={prefill.pickup}
          className={fieldClass}
          placeholder="e.g. Victoria Island, Lagos"
        />
        {error("pickup")}
      </label>
      <label className="text-sm font-medium">
        Destination
        <input
          name="destination"
          defaultValue={prefill.destination}
          className={fieldClass}
          placeholder="Where are you going?"
        />
        {error("destination")}
      </label>
      <label className="text-sm font-medium">
        Date
        <input
          name="date"
          defaultValue={prefill.date}
          type="date"
          className={fieldClass}
        />
        {error("date")}
      </label>
      <label className="text-sm font-medium">
        Time
        <input name="time" type="time" className={fieldClass} />
        {error("time")}
      </label>
      <label className="text-sm font-medium">
        Passengers
        <select
          name="passengers"
          defaultValue={prefill.passengers ?? "2"}
          className={fieldClass}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        {error("passengers")}
      </label>
      <div className="hidden sm:block" />
      <label className="text-sm font-medium">
        Full Name
        <input
          name="name"
          autoComplete="name"
          className={fieldClass}
          placeholder="Your full name"
        />
        {error("name")}
      </label>
      <label className="text-sm font-medium">
        Phone
        <input
          name="phone"
          autoComplete="tel"
          className={fieldClass}
          placeholder="+234"
        />
        {error("phone")}
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Email
        <input
          name="email"
          autoComplete="email"
          type="email"
          className={fieldClass}
          placeholder="you@company.com"
        />
        {error("email")}
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Additional Notes
        <textarea
          name="notes"
          rows={4}
          className={fieldClass}
          placeholder="Flight number, stops, accessibility needs, or anything else we should know."
        />
        {error("notes")}
      </label>
      <div className="sm:col-span-2">
        {state.message && (
          <p role="alert" className="mb-3 text-sm text-red-700">
            {state.message}
          </p>
        )}
        <button
          disabled={pending}
          className="bg-black px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-60"
        >
          {pending ? "Sending…" : "Request Availability"}
        </button>
        <p className="mt-3 text-xs leading-5 text-zinc-500">
          No payment is taken at this stage. A journey coordinator will confirm
          the details before booking.
        </p>
      </div>
    </form>
  );
}
