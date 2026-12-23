import Link from "next/link";
import { getContact } from "@/lib/queries";

export default async function Support() {
  const contact = await getContact();
  return (
    <>
      <h1 className="display-text text-4xl">Support</h1>
      <p className="mt-4 max-w-md">Quote your booking reference so we can find your journey quickly.</p>
      <ul className="mt-6 space-y-3 underline">
        <li><a href={contact.phoneHref}>{contact.phone}</a></li>
        <li><a href={contact.emailHref}>{contact.email}</a></li>
        <li><a href={`https://wa.me/${contact.phoneHref.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></li>
        <li><Link href="/contact">Send an enquiry</Link></li>
      </ul>
    </>
  );
}
