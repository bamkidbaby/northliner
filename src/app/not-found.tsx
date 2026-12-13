import type { Metadata } from "next";
import Link from "next/link";
import {
  StateScreen,
  stateBtnPrimary,
  stateBtnSecondary,
} from "@/components/ui/StateScreen";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const links = [
  { href: "/services", label: "Services" },
  { href: "/fleet", label: "Fleet" },
  { href: "/corporate", label: "Corporate" },
  { href: "/contact", label: "Contact" },
];

export default function NotFound() {
  return (
    <StateScreen
      variant="lost"
      status="Off route"
      title="This destination doesn’t exist."
      actions={
        <>
          <Link href="/booking" className={stateBtnPrimary}>
            Book a journey
          </Link>
          <Link href="/" className={stateBtnSecondary}>
            Back to home
          </Link>
        </>
      }
      footer={
        <nav aria-label="Popular pages" className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="underline-offset-4 transition hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      }
    >
      The link may be out of date, or the page has moved. Pick your journey back
      up from here.
    </StateScreen>
  );
}
