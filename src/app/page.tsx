import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { FleetPreview } from "@/components/home/FleetPreview";
import { Process } from "@/components/home/Process";
import { Testimonials } from "@/components/home/Testimonials";
import { FinalCTA } from "@/components/home/FinalCTA";
import { getLocations } from "@/lib/queries";

export default async function Home() {
  const locations = await getLocations();

  return (
    <>
      <Hero />
      <section className="border-b border-zinc-200 bg-white">
        <div className="page-shell grid divide-y divide-zinc-200 py-3 sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {[
            "24/7 Availability",
            "Professional Drivers",
            "Premium Fleet",
            "Corporate Ready",
            "Nationwide Coverage",
          ].map((item) => (
            <p
              key={item}
              className="px-3 py-3 text-center text-xs font-semibold tracking-wide text-zinc-600"
            >
              {item}
            </p>
          ))}
        </div>
      </section>
      <ServicesPreview />
      <WhyChooseUs />
      <FleetPreview />
      <Process />
      <section className="bg-[#080808] py-20 text-white lg:py-28">
        <div className="page-shell grid gap-10 lg:grid-cols-[.95fr_1.05fr] lg:items-center">
          <div>
            <p className="eyebrow text-white/50">Corporate transportation</p>
            <h2 className="display-text mt-5 text-4xl leading-[.95] tracking-[-.06em] sm:text-5xl">
              Transportation that works as hard as your business.
            </h2>
            <p className="mt-6 max-w-lg leading-7 text-zinc-400">
              From executive transfers to employee mobility, we help businesses
              move people efficiently and professionally.
            </p>
            <Link
              href="/corporate"
              className="mt-8 inline-flex items-center gap-3 border border-white/40 px-5 py-3.5 text-sm font-semibold hover:bg-white hover:text-black"
            >
              Explore Corporate Services <ArrowRight size={17} />
            </Link>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=85"
              alt="Modern business building"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover grayscale"
            />
          </div>
        </div>
      </section>
      <section className="section-pad bg-white">
        <div className="page-shell">
          <p className="eyebrow text-zinc-500">Coverage</p>
          <div className="mt-5 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <h2 className="display-text text-4xl tracking-[-.06em] sm:text-5xl">
              Wherever business takes you.
            </h2>
            <p className="max-w-sm text-sm leading-6 text-zinc-600">
              From city centres to cross-country routes, Northline is positioned
              to keep your schedule moving.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 border-l border-t border-zinc-200 sm:grid-cols-4 lg:grid-cols-7">
            {locations.map((location, index) => (
              <div
                key={location}
                className="min-h-24 border-b border-r border-zinc-200 p-4"
              >
                <span className="text-xs text-zinc-400">0{index + 1}</span>
                <p className="mt-5 text-sm font-semibold">{location}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Testimonials />
      <FinalCTA />
    </>
  );
}
