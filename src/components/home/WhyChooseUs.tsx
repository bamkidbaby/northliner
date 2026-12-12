import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";

const standards = ["Professional Drivers", "Reliable Service", "Premium Vehicles", "Simple Booking"];

export function WhyChooseUs() {
  return <section className="section-pad bg-white"><div className="page-shell grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20"><div className="relative aspect-[4/5] overflow-hidden"><Image src="https://images.unsplash.com/photo-1551830820-330a71b99659?auto=format&fit=crop&w=1400&q=85" alt="A business traveller standing beside a car" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover grayscale"/><p className="absolute bottom-5 left-5 border border-white/30 bg-black/65 px-3 py-2 text-xs tracking-wide text-white backdrop-blur">PRECISION IN EVERY DETAIL</p></div><div><SectionHeading eyebrow="Why Northline" title={<>More than a ride.<br/>A better way to move.</>} description="We combine local understanding with exacting service standards. Every journey is planned to feel simple, calm, and completely dependable."/><ol className="mt-10 divide-y divide-zinc-200">{standards.map((item, index) => <li key={item} className="flex items-center gap-6 py-5"><span className="text-sm text-zinc-400">0{index+1}</span><span className="text-lg font-medium tracking-[-.03em]">{item}</span></li>)}</ol></div></div></section>;
}
