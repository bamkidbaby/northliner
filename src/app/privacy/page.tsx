import { getContact } from "@/lib/queries";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata(
  "Privacy Policy",
  "How Northline handles your personal data.",
  "/privacy",
);

export default async function PrivacyPage() {
  const contact = await getContact();
  const sections = [
    [
      "Who we are",
      `Northline provides transportation services in Nigeria and is responsible for the personal data collected on this website.`,
    ],
    [
      "What we collect",
      `Booking requests: your name, phone number, email, journey details and any notes you add. Contact messages: your name, email, subject and message. Our analytics tool, Umami, records page visits and actions such as sending a form, without the details you type.`,
    ],
    [
      "Why we use it",
      `To respond to you and arrange journeys, based on your request and the steps needed before providing a service. We use analytics to improve the website, based on our legitimate interest.`,
    ],
    [
      "Who receives it",
      `Our team and the providers that run this website: Supabase (database), Vercel (hosting), Resend (email) and Umami (analytics). Some may process data outside Nigeria. We do not sell your data.`,
    ],
    [
      "How long we keep it",
      `We keep booking requests and messages for up to 24 months, unless the law requires us to keep them longer.`,
    ],
    [
      "Your rights",
      `You can ask to access, correct or delete your data, object to or restrict its use, request a copy in a portable form, or withdraw any consent you have given. You may also complain to the Nigeria Data Protection Commission.`,
    ],
    [
      "Automated decisions",
      `We do not make decisions about you by automated means alone.`,
    ],
    [
      "Contact us",
      `Email ${contact.email}, call ${contact.phone} or write to ${contact.address}.`,
    ],
  ];

  return (
    <section className="bg-[#f5f5f3] pb-16 pt-32 lg:pb-24 lg:pt-40">
      <div className="page-shell">
        <h1 className="display-text text-5xl tracking-[-.07em]">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-zinc-500">
          Last updated: December 2026
        </p>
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
