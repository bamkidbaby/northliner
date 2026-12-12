import { SectionHeading } from "@/components/ui/SectionHeading";

const steps = [["01", "Tell us where you’re going.", "Share the details of your journey."], ["02", "Choose your vehicle.", "Select the space and service that fit."], ["03", "Enjoy the journey.", "Settle in. We’ll take it from here."]];

export function Process() {
  return <section className="section-pad bg-white"><div className="page-shell"><SectionHeading eyebrow="How it works" title="A better journey, in three steps."/><div className="mt-12 grid border-y border-zinc-200 md:grid-cols-3">{steps.map(([number, title, text]) => <div key={number} className="border-zinc-200 py-8 md:border-r md:px-8 md:first:pl-0 md:last:border-0"><p className="text-sm text-zinc-400">{number}</p><h3 className="mt-10 max-w-48 text-2xl font-semibold tracking-[-.04em]">{title}</h3><p className="mt-4 text-sm text-zinc-600">{text}</p></div>)}</div></div></section>;
}
