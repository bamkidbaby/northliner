import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BriefcaseBusiness, Check, Users } from "lucide-react";
import { getVehicle, getFleet } from "@/lib/queries";
import { createMetadata } from "@/lib/metadata";
type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getFleet()).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicle(slug);
  return vehicle
    ? createMetadata(vehicle.name, vehicle.description, `/fleet/${slug}`)
    : {};
}
export default async function FleetDetail({ params }: Props) {
  const { slug } = await params;
  const vehicle = await getVehicle(slug);
  if (!vehicle) notFound();
  return (
    <>
      <section className="bg-[#f5f5f3] pt-28 lg:pt-36">
        <div className="page-shell grid gap-8 pb-12 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="eyebrow text-zinc-500">{vehicle.category}</p>
            <h1 className="display-text mt-5 text-5xl tracking-[-.07em] sm:text-6xl">
              {vehicle.name}
            </h1>
            <p className="mt-6 max-w-lg leading-7 text-zinc-600">
              {vehicle.description}
            </p>
            <div className="mt-8 flex gap-8 border-t border-zinc-300 pt-5 text-sm">
              <span className="flex items-center gap-2">
                <Users size={18} />
                <b>{vehicle.passengers}</b> passengers
              </span>
              <span className="flex items-center gap-2">
                <BriefcaseBusiness size={18} />
                <b>{vehicle.luggage}</b> luggage
              </span>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src={vehicle.image}
              alt={vehicle.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover grayscale"
            />
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="page-shell grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-zinc-500">In the vehicle</p>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-.06em]">
              Comfort in every detail.
            </h2>
          </div>
          <div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {vehicle.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-3 border-t border-zinc-200 py-4 text-sm"
                >
                  <Check size={17} />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href={`/booking?vehicle=${vehicle.slug}`}
              className="mt-10 inline-block bg-black px-6 py-4 text-sm font-semibold text-white"
            >
              Book this vehicle
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
