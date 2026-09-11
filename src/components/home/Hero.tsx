import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { QuickBooking } from "@/components/booking/QuickBooking";

export function Hero() {
  return <section className="relative flex min-h-[780px] items-end overflow-hidden bg-black pt-28 lg:min-h-[840px]">
    <Image src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=2200&q=90" alt="Black premium sedan on a city road" fill priority sizes="100vw" className="object-cover object-center opacity-75 grayscale" />
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.78)_0%,rgba(0,0,0,.28)_70%),linear-gradient(0deg,rgba(0,0,0,.78)_0%,transparent_58%)]" />
    <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-10 sm:px-8 lg:px-12 lg:pb-12">
      <div className="max-w-3xl"><p className="eyebrow text-white/60">Premium Mobility</p><h1 className="display-text mt-5 text-[clamp(3.5rem,8vw,8.5rem)] leading-[.84] tracking-[-.08em] text-white">Move Better.<br/>Travel Further.</h1><p className="mt-7 max-w-md text-base leading-7 text-white/75 sm:text-lg">Reliable transportation for business, travel, and everything in between.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/booking" className="inline-flex items-center gap-3 bg-white px-5 py-3.5 text-sm font-semibold text-[#111] transition-colors hover:bg-zinc-200">Book a Journey <ArrowRight size={17}/></Link><Link href="/services" className="border border-white/40 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#111]">Explore Services</Link></div></div>
      <QuickBooking />
    </div>
  </section>;
}
