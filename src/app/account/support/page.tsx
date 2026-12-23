import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { PageTitle } from "@/components/account/ui";
import { getMyBookings } from "@/lib/portal";
import { getContact } from "@/lib/queries";

const QUESTIONS = [
  ["How do I change or cancel a booking?", "Message or call the team and quote your booking reference."],
  ["Has my payment been taken?", "No payment is taken when you send a request. A coordinator confirms the details first."],
  ["How do I follow my journey?", "Open Track journey and enter your reference with the email or phone number you booked with."],
  ["How do I change my password?", "Open Profile and choose Change password."],
];

export default async function Support() {
  const [contact, bookings] = await Promise.all([getContact(), getMyBookings()]);
  const open = bookings.filter((b) => !["completed", "cancelled"].includes(b.status)).reverse().slice(0, 3);
  const chat = (text: string) => `https://wa.me/${contact.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

  return (
    <>
      <PageTitle kicker="Support" title="At your service." />
      <section className="mt-8 grid bg-black text-white lg:grid-cols-[1.4fr_1fr]">
        <div className="p-7 sm:p-12">
          <p className="eyebrow text-zinc-400">Speak to a coordinator</p>
          <a href={contact.phoneHref} className="display-text mt-5 block text-4xl tracking-[-0.04em] sm:text-6xl">{contact.phone}</a>
          <a href={chat("Hello Northline, I need some help.")} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-3 bg-white px-7 py-4 text-sm font-semibold text-black">
            Chat on WhatsApp <ArrowUpRight size={18} aria-hidden />
          </a>
        </div>
        <div className="flex flex-col justify-end gap-6 border-t border-white/15 p-7 sm:p-12 lg:border-l lg:border-t-0">
          <a href={contact.emailHref} className="break-all underline underline-offset-4">{contact.email}</a>
          <Link href="/contact" className="underline underline-offset-4">Send a written enquiry</Link>
        </div>
      </section>

      <div className="mt-14 grid gap-14 lg:grid-cols-2">
        <section>
          <h2 className="display-text text-2xl">Help with a journey</h2>
          {!open.length && <p className="mt-4 text-zinc-500">No upcoming journeys.</p>}
          <ul className="mt-4 border-t border-black">
            {open.map((b) => (
              <li key={b.id} className="border-b border-zinc-200">
                <a href={chat(`Hello Northline, I need help with booking ${b.reference}.`)} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 py-5">
                  <span>
                    <span className="block font-semibold">{b.pickup} to {b.destination}</span>
                    <span className="text-sm text-zinc-500">{b.travel_date} · {b.reference}</span>
                  </span>
                  <ArrowUpRight size={18} className="shrink-0" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="display-text text-2xl">Common questions</h2>
          <div className="mt-4 border-t border-black">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="group border-b border-zinc-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold">
                  {question}
                  <Plus size={18} className="shrink-0 transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="pb-5 text-sm leading-6 text-zinc-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
