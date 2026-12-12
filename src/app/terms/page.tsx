import { getContact } from "@/lib/queries";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata("Terms of Service", "Terms for using the Northline website.", "/terms");

export default async function TermsPage() {
  const contact = await getContact();
  const sections = [
    ["Using this website", `By using this website you agree to these terms. Use it lawfully and give accurate information in our forms.`],
    ["Booking requests", `Sending a request does not create a booking. A journey is booked only when a Northline coordinator confirms it with you, including the price and any conditions.`],
    ["Payment and cancellation", `No payment is taken through this website. Payment and cancellation terms are agreed when your journey is confirmed.`],
    ["Website content", `Vehicle and service descriptions are for guidance, and availability can change.`],
    ["Governing law", `These terms are governed by the laws of the Federal Republic of Nigeria. Nothing in them limits rights you have under consumer protection law.`],
    ["Contact us", `Email ${contact.email}, call ${contact.phone} or write to ${contact.address}.`],
  ];

  return (
    <section className="bg-[#f5f5f3] pb-16 pt-32 lg:pb-24 lg:pt-40">
      <div className="page-shell">
        <h1 className="display-text text-5xl tracking-[-.07em]">Terms of Service</h1>
        <p className="mt-4 text-sm text-zinc-500">Last updated: December 2026</p>
        <div className="mt-10 max-w-2xl space-y-8">
          {sections.map(([heading, text]) => (
            <div key={heading}>
              <h2 className="text-xl font-semibold">{heading}</h2>
              <p className="mt-2 leading-7 text-zinc-600">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}