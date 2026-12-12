import Image from "next/image";

type PageHeroProps = { eyebrow: string; title: string; text: string; image: string };

export function PageHero({ eyebrow, title, text, image }: PageHeroProps) {
  return <section className="relative overflow-hidden bg-black pt-32 text-white lg:pt-40"><div className="page-shell relative z-10 grid min-h-[440px] items-end gap-10 pb-12 lg:grid-cols-[1fr_.9fr] lg:pb-16"><div><p className="eyebrow text-white/55">{eyebrow}</p><h1 className="display-text mt-5 max-w-xl text-5xl leading-[.9] tracking-[-.07em] sm:text-6xl lg:text-7xl">{title}</h1><p className="mt-6 max-w-lg leading-7 text-zinc-300">{text}</p></div><div className="relative hidden h-[340px] overflow-hidden lg:block"><Image src={image} alt="" fill sizes="40vw" className="object-cover grayscale"/></div></div></section>;
}
