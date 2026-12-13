import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getService, getServices } from "@/lib/queries";
import { createMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  return service
    ? createMetadata(service.title, service.description, `/services/${slug}`)
    : {};
}
export default async function ServiceDetail({ params }: Props) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();
  return (
    <>
      <section className="relative min-h-[620px] bg-black pt-32 text-white">
        <Image
          src={service.image}
          alt={service.title}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55 grayscale"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative page-shell flex min-h-[490px] flex-col justify-end pb-14">
          <p className="eyebrow text-white/60">Northline Services</p>
          <h1 className="display-text mt-5 max-w-3xl text-5xl tracking-[-.07em] sm:text-6xl lg:text-8xl">
            {service.title}
          </h1>
          <p className="mt-6 max-w-xl leading-7 text-zinc-300">
            {service.description}
          </p>
        </div>
      </section>
      <section className="section-pad">
        <div className="page-shell grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <p className="eyebrow text-zinc-500">The Northline standard</p>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-.06em]">
              A service designed around the details.
            </h2>
          </div>
          <div>
            <p className="leading-8 text-zinc-600">
              Every Northline journey is managed by people who understand that
              reliable transportation is more than getting from A to B. It is
              thoughtful preparation, clear communication, and a calm experience
              from your first enquiry to your arrival.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {service.benefits.map((benefit, i) => (
                <div key={benefit} className="border-t border-zinc-300 pt-4">
                  <span className="text-xs text-zinc-400">0{i + 1}</span>
                  <p className="mt-5 text-sm font-semibold">{benefit}</p>
                </div>
              ))}
            </div>
            <Link
              href={`/booking?service=${service.slug}`}
              className="mt-12 inline-flex items-center gap-3 bg-black px-6 py-4 text-sm font-semibold text-white"
            >
              Book this service <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
