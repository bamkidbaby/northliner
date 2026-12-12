import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCTA() {
  return <section className="relative overflow-hidden bg-black py-24 text-white lg:py-32"><Image src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=2000&q=85" alt="City architecture at night" fill sizes="100vw" className="object-cover opacity-30 grayscale"/><div className="relative page-shell"><p className="eyebrow text-white/55">Northline is ready</p><h2 className="display-text mt-5 text-5xl tracking-[-.07em] sm:text-6xl lg:text-8xl">Ready to move?</h2><p className="mt-6 text-lg text-zinc-300">Book your next journey with confidence.</p><div className="mt-9 flex flex-wrap gap-3"><Link href="/booking" className="inline-flex items-center gap-3 bg-white px-5 py-3.5 text-sm font-semibold text-[#111]">Book a Journey <ArrowRight size={17}/></Link><Link href="/contact" className="border border-white/40 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white hover:text-[#111]">Contact Us</Link></div></div></section>;
}
