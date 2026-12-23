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
import type { Service, Vehicle } from "@/lib/data";
import {
  createBooking,
  getContactDetails,
  type BookingState,
} from "@/app/booking/actions";
import { PhoneField } from "@/components/ui/PhoneField";
import { track } from "@/lib/analytics";
import { SuccessCheck } from "@/components/ui/SuccessCheck";
import {
  LocationField,
  type LocationPoint,
} from "@/components/booking/LocationField";

const fieldClass =
  "mt-2 w-full border border-zinc-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-black focus:ring-1 focus:ring-black aria-[invalid=true]:border-red-700";
type BookingFormProps = {
  services: Pick<Service, "slug" | "title">[];
  fleet: Pick<Vehicle, "slug" | "name" | "passengers">[];
};

type Prefill = {
  pickup?: string;
  destination?: string;
  pickupPoint?: LocationPoint;
  destinationPoint?: LocationPoint;
  date?: string;
  passengers?: string;
  service?: string;
  vehicle?: string;
};

const initialState: BookingState = { status: "idle" };

/**
 * The home quick-booking bar passes a pinned point as from_lat, from_lng and
 * from_place_id (and the same with "to"). The server re-checks everything
 * on submit, so this only needs to reject unusable numbers.
 */
function readPoint(
  params: URLSearchParams,
  prefix: "from" | "to",
): LocationPoint | undefined {
  const latText = params.get(`${prefix}_lat`);
  const lngText = params.get(`${prefix}_lng`);
  if (!latText || !lngText) return undefined;
  const lat = Number(latText);
  const lng = Number(lngText);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  )
    return undefined;
  return {
    lat,
    lng,
    placeId: params.get(`${prefix}_place_id`) || null,
    fullAddress: params.get(`${prefix}_full_address`) || null,
  };
}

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
    pickupPoint: readPoint(params, "from"),
    destinationPoint: readPoint(params, "to"),
    date: params.get("date") ?? undefined,
    passengers: params.get("passengers") ?? undefined,
    service: props.services.find((s) => s.slug === params.get("service"))
      ?.title,
    vehicle: props.fleet.find((v) => v.slug === params.get("vehicle"))?.name,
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
  const [vehicle, setVehicle] = useState(
    prefill.vehicle ?? "Let Northline recommend",
  );
  const [passengers, setPassengers] = useState(Number(prefill.passengers) || 2);
  const capacity = fleet.find((v) => v.name === vehicle)?.passengers ?? 14;
  const started = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [savedPhone, setSavedPhone] = useState("");

  // Fills only empty boxes, so nothing the customer typed is replaced.
  useEffect(() => {
    getContactDetails()
      .then((details) => {
        if (!details) return;
        if (nameRef.current && !nameRef.current.value)
          nameRef.current.value = details.name;
        if (emailRef.current && !emailRef.current.value)
          emailRef.current.value = details.email;
        setSavedPhone(details.phone);
      })
      .catch(() => {});
  }, []);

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
        <SuccessCheck />
        <h2 className="mt-6 text-3xl font-semibold tracking-[-.05em]">
          We’ve received your request.
        </h2>
        <p className="mt-3 max-w-md leading-7 text-zinc-600">
          Thanks for sharing the details. A Northline coordinator will follow up
          to confirm the journey.
        </p>
        {state.reference && (
          <p className="mt-4">
            Your reference is <strong>{state.reference}</strong>. Keep it to{" "}
            <a href="/track" className="underline">track your booking</a>.
          </p>
        )}
        {state.whatsappUrl && (
          <a
            href={state.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="mr-3 mt-8 inline-block bg-black px-5 py-3 text-sm font-semibold text-white"
          >
            Continue on WhatsApp
          </a>
        )}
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
      method="post"
      onSubmit={submit}
      className="grid gap-5 bg-white p-5 sm:grid-cols-2 sm:p-8 lg:p-10"
    >
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="text-sm font-medium">
        Journey Type
        <select
          name="type"
          aria-invalid={Boolean(errors.type)}
          defaultValue={prefill.service ?? ""}
          className={fieldClass}
        >
          <option value="" disabled>
            Select journey type
          </option>
          {services.map((s) => (
            <option key={s.slug}>{s.title}</option>
          ))}
        </select>
        {error("type")}
      </label>
      <label className="text-sm font-medium">
        Vehicle
        <select
          name="vehicle"
          value={vehicle}
          onChange={(event) => setVehicle(event.target.value)}
          className={fieldClass}
        >
          <option>Let Northline recommend</option>
          {fleet.map((v) => (
            <option key={v.slug}>{v.name}</option>
          ))}
        </select>
      </label>
      <LocationField
        name="pickup"
        label="Pickup Location"
        placeholder="e.g. Victoria Island, Lagos"
        defaultValue={prefill.pickup}
        defaultPoint={prefill.pickupPoint}
        error={errors.pickup}
        inputClassName={fieldClass}
        allowCurrentLocation
        onInteract={start}
      />
      <LocationField
        name="destination"
        label="Destination"
        placeholder="Where are you going?"
        defaultValue={prefill.destination}
        defaultPoint={prefill.destinationPoint}
        error={errors.destination}
        inputClassName={fieldClass}
        onInteract={start}
      />
      <label className="text-sm font-medium">
        Date
        <input
          name="date"
          aria-invalid={Boolean(errors.date)}
          defaultValue={prefill.date}
          type="date"
          className={fieldClass}
        />
        {error("date")}
      </label>
      <label className="text-sm font-medium">
        Time
        <input name="time" aria-invalid={Boolean(errors.time)} type="time" className={fieldClass} />
        {error("time")}
      </label>
      <label className="text-sm font-medium">
        Passengers
        <select
          name="passengers"
          value={Math.min(passengers, capacity)}
          onChange={(event) => setPassengers(Number(event.target.value))}
          className={fieldClass}
        >
          {Array.from({ length: capacity }, (_, i) => i + 1).map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        {capacity < 14 && (
          <span className="mt-1 block text-xs text-zinc-500">
            This vehicle seats up to {capacity}.
          </span>
        )}
        {error("passengers")}
      </label>
      <div className="hidden sm:block" />
      <label className="text-sm font-medium">
        Full Name
        <input
          ref={nameRef}
          name="name"
          aria-invalid={Boolean(errors.name)}
          autoComplete="name"
          className={fieldClass}
          placeholder="Your full name"
        />
        {error("name")}
      </label>
      <PhoneField
        defaultValue={savedPhone}
        showError={Boolean(errors.phone)}
        className="text-sm font-medium"
        inputClassName={fieldClass}
      />
      <label className="text-sm font-medium sm:col-span-2">
        Email
        <input
          ref={emailRef}
          name="email"
          aria-invalid={Boolean(errors.email)}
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
