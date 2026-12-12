"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { Service, Vehicle } from "@/lib/data";

const fieldClass = "mt-2 w-full border border-zinc-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-black focus:ring-1 focus:ring-black";
type BookingFormProps = {
  services: Pick<Service, "slug" | "title">[];
  fleet: Pick<Vehicle, "slug" | "name">[];
};

export function BookingForm({ services, fleet }: BookingFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  function submit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); const next: Record<string, string> = {}; ["pickup", "destination", "date", "time", "name", "phone", "email"].forEach((key) => { if (!String(form.get(key) ?? "").trim()) next[key] = "This field is required."; }); if (form.get("email") && !/^\S+@\S+\.\S+$/.test(String(form.get("email")))) next.email = "Enter a valid email address."; setErrors(next); if (Object.keys(next).length === 0) setSubmitted(true); }
  if (submitted) return <div className="border border-zinc-200 bg-white p-8 sm:p-12"><CheckCircle2 size={36} strokeWidth={1.5}/><h2 className="mt-6 text-3xl font-semibold tracking-[-.05em]">Your journey request is ready.</h2><p className="mt-3 max-w-md leading-7 text-zinc-600">Thanks for sharing the details. This form is ready to connect to your booking workflow; a Northline coordinator would follow up to confirm the journey.</p><button onClick={() => setSubmitted(false)} className="mt-8 border border-black px-5 py-3 text-sm font-semibold">Plan another journey</button></div>;
  const error = (name: string) => errors[name] && <p role="alert" className="mt-1 text-xs text-red-700">{errors[name]}</p>;
  return <form noValidate onSubmit={submit} className="grid gap-5 bg-white p-5 sm:grid-cols-2 sm:p-8 lg:p-10">
    <label className="text-sm font-medium">Journey Type<select name="type" className={fieldClass}>{services.map((s) => <option key={s.slug}>{s.title}</option>)}</select></label>
    <label className="text-sm font-medium">Vehicle<select name="vehicle" className={fieldClass}><option>Let Northline recommend</option>{fleet.map((v) => <option key={v.slug}>{v.name}</option>)}</select></label>
    <label className="text-sm font-medium">Pickup Location<input name="pickup" className={fieldClass} placeholder="e.g. Victoria Island, Lagos"/>{error("pickup")}</label>
    <label className="text-sm font-medium">Destination<input name="destination" className={fieldClass} placeholder="Where are you going?"/>{error("destination")}</label>
    <label className="text-sm font-medium">Date<input name="date" type="date" className={fieldClass}/>{error("date")}</label>
    <label className="text-sm font-medium">Time<input name="time" type="time" className={fieldClass}/>{error("time")}</label>
    <label className="text-sm font-medium">Passengers<select name="passengers" defaultValue="2" className={fieldClass}>{[1,2,3,4,5,6,7,8,9,10,11,12,13,14].map((n) => <option key={n}>{n}</option>)}</select></label>
    <div className="hidden sm:block"/>
    <label className="text-sm font-medium">Full Name<input name="name" autoComplete="name" className={fieldClass} placeholder="Your full name"/>{error("name")}</label>
    <label className="text-sm font-medium">Phone<input name="phone" autoComplete="tel" className={fieldClass} placeholder="+234"/>{error("phone")}</label>
    <label className="text-sm font-medium sm:col-span-2">Email<input name="email" autoComplete="email" type="email" className={fieldClass} placeholder="you@company.com"/>{error("email")}</label>
    <label className="text-sm font-medium sm:col-span-2">Additional Notes<textarea name="notes" rows={4} className={fieldClass} placeholder="Flight number, stops, accessibility needs, or anything else we should know."/></label>
    <div className="sm:col-span-2"><button className="bg-black px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-zinc-700">Request Availability</button><p className="mt-3 text-xs leading-5 text-zinc-500">No payment is taken at this stage. A journey coordinator will confirm the details before booking.</p></div>
  </form>;
}
