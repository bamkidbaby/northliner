"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent) return <div className="border border-zinc-200 bg-white p-8"><p className="text-2xl font-semibold tracking-[-.04em]">Message received.</p><p className="mt-3 text-zinc-600">Thank you. A Northline coordinator will be in touch shortly.</p><button className="mt-6 text-sm font-semibold underline" onClick={() => setSent(false)}>Send another message</button></div>;
  return <form className="bg-white p-6 sm:p-8" onSubmit={(event) => { event.preventDefault(); setSent(true); }}><div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-medium">Full Name<input required autoComplete="name" className="contact-input" /></label><label className="text-sm font-medium">Email<input required type="email" autoComplete="email" className="contact-input" /></label><label className="text-sm font-medium sm:col-span-2">Subject<input required className="contact-input" /></label><label className="text-sm font-medium sm:col-span-2">How can we help?<textarea required rows={5} className="contact-input" /></label></div><button className="mt-6 inline-flex items-center gap-3 bg-black px-6 py-4 text-sm font-semibold text-white">Send Message <Send size={16}/></button></form>;
}
