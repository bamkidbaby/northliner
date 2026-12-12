import Image from "next/image";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getServices } from "@/lib/queries";

export async function ServicesPreview() {
  const services = await getServices();
  return <section className="section-pad bg-[#f5f5f3]"><div className="page-shell"><div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"><SectionHeading eyebrow="What we do" title={<>Transportation<br/>built around you.</>} /><ArrowLink href="/services">View all services</ArrowLink></div><div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{services.map((service, index) => <article key={service.slug} className={`group overflow-hidden bg-white ${index === 0 ? "md:col-span-2 lg:col-span-2" : ""}`}><div className={`relative overflow-hidden ${index === 0 ? "aspect-[1.9/1]" : "aspect-[1.15/1]"}`}><Image src={service.image} alt={service.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" /></div><div className="flex items-start justify-between gap-5 p-6"><div><p className="text-xs text-zinc-500">0{index + 1}</p><h3 className="mt-2 text-2xl font-semibold tracking-[-.04em]">{service.title}</h3><p className="mt-3 max-w-md text-sm leading-6 text-zinc-600">{service.description}</p></div><ArrowLink href={`/services/${service.slug}`} /></div></article>)}</div></div></section>;
}
