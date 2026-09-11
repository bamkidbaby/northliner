import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function ArrowLink({ href, children, light = false }: { href: string; children?: React.ReactNode; light?: boolean }) {
  return <Link aria-label={children ? undefined : "View details"} href={href} className={`group inline-flex items-center gap-2 text-sm font-semibold ${light ? "text-white" : "text-[#111]"}`}>{children}<ArrowUpRight size={17} strokeWidth={1.7} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>;
}
