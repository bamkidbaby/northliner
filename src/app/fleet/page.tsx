import Image from "next/image";
import { BriefcaseBusiness, Users } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { createMetadata } from "@/lib/metadata";
import { getFleet } from "@/lib/queries";
export const metadata = createMetadata(
  "Our Fleet",
  "Explore Northline's considered fleet of executive sedans, luxury SUVs, premium vans and executive shuttles.",
  "/fleet",
);
export default async function FleetPage() {
  const fleet = await getFleet();
  return (
    <>
      <PageHero
        eyebrow="Our Fleet"
        title="The right vehicle changes the journey."
        text="A refined collection of vehicles with the comfort, space, and presence your journey deserves."
        image="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-pad">
        <div className="page-shell grid gap-6 md:grid-cols-2">
          {fleet.map((vehicle, i) => (
            <article
              key={vehicle.slug}
              className="group overflow-hidden border border-zinc-200"
            >
              <div className="relative aspect-16/10 overflow-hidden">
                <Image
                  src={vehicle.image}
                  alt={vehicle.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                />
              </div>
              <div className="p-6 sm:p-8">
                <p className="eyebrow text-zinc-500">
                  0{i + 1} / {vehicle.category}
                </p>
                <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row">
                  <div>
                    <h2 className="text-3xl font-semibold tracking-tighter">
                      {vehicle.name}
                    </h2>
                    <p className="mt-3 max-w-md text-sm leading-6 text-zinc-600">
                      {vehicle.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-4 text-xs text-zinc-600">
                    <span className="flex items-center gap-1">
                      <Users size={15} />
                      {vehicle.passengers} pax
                    </span>
                    <span className="flex items-center gap-1">
                      <BriefcaseBusiness size={15} />
                      {vehicle.luggage} bags
                    </span>
                  </div>
                </div>
                <div className="mt-7">
                  <ArrowLink href={`/fleet/${vehicle.slug}`}>
                    View vehicle
                  </ArrowLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
