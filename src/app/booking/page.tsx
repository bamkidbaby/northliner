import { BookingForm } from "@/components/booking/BookingForm";
import { createMetadata } from "@/lib/metadata";
import { getContact, getFleet, getServices } from "@/lib/queries";
export const metadata = createMetadata(
  "Book a Journey",
  "Request availability for premium airport transfers, executive rides, business travel and more with Northline.",
  "/booking",
);
export default async function BookingPage() {
  const [contact, services, fleet] = await Promise.all([
    getContact(),
    getServices(),
    getFleet(),
  ]);
  return (
    <section className="bg-[#f5f5f3] pb-16 pt-32 lg:pb-24 lg:pt-40">
      <div className="page-shell">
        <div className="max-w-2xl">
          <p className="eyebrow text-zinc-500">Plan your journey</p>
          <h1 className="display-text mt-5 text-5xl tracking-[-.07em] sm:text-6xl">
            Let’s get you moving.
          </h1>
          <p className="mt-6 max-w-xl leading-7 text-zinc-600">
            Share the details of your journey and our team will return with
            availability and a considered recommendation.
          </p>
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-[.72fr_1.28fr]">
          <aside className="bg-[#111] p-7 text-white sm:p-9">
            <p className="eyebrow text-white/50">Good to know</p>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-.05em]">
              Travel plans change. We keep things clear.
            </h2>
            <ul className="mt-8 space-y-5 text-sm leading-6 text-zinc-400">
              <li>01 — Requests are reviewed by a Northline coordinator.</li>
              <li>
                02 — You receive a clear quote before anything is confirmed.
              </li>
              <li>03 — For urgent journeys, call us directly, 24/7.</li>
            </ul>
            <a
              href={contact.phoneHref}
              className="mt-10 inline-block border-b border-white pb-1 text-sm font-semibold"
            >
              {contact.phone}
            </a>
          </aside>
          <BookingForm
            services={services.map(({ slug, title }) => ({ slug, title }))}
            fleet={fleet.map(({ slug, name, passengers }) => ({
              slug,
              name,
              passengers,
            }))}
          />
        </div>
      </div>
    </section>
  );
}
