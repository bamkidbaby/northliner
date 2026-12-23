import { PageTitle } from "@/components/account/ui";
import { getContact } from "@/lib/queries";

export default async function Support() {
  const contact = await getContact();
  const links = [
    ["Call the team", contact.phone, contact.phoneHref],
    ["WhatsApp", "Send a message", `https://wa.me/${contact.phoneHref.replace(/\D/g, "")}`],
    ["Email", contact.email, contact.emailHref],
  ];
  return (
    <>
      <PageTitle kicker="On the road" title="We’re here." />
      <p className="mt-6 max-w-md text-zinc-600">Running late or can’t find a passenger? Contact the team and quote the booking reference.</p>
      <div className="mt-8 grid gap-px border border-black bg-black md:grid-cols-3">
        {links.map(([title, detail, href]) => (
          <a key={title} href={href} className="group bg-white p-7 hover:bg-black hover:text-white">
            <span className="display-text block text-2xl">{title}</span>
            <span className="mt-8 block break-all text-sm text-zinc-500">{detail}</span>
          </a>
        ))}
      </div>
    </>
  );
}
