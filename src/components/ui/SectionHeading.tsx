type SectionHeadingProps = { eyebrow?: string; title: React.ReactNode; description?: string; invert?: boolean; className?: string };

export function SectionHeading({ eyebrow, title, description, invert = false, className = "" }: SectionHeadingProps) {
  return (
    <div className={`max-w-3xl ${className}`}>
      {eyebrow && <p className={`eyebrow mb-5 ${invert ? "text-white/55" : "text-zinc-500"}`}>{eyebrow}</p>}
      <h2 className={`display-text text-4xl leading-[.98] tracking-[-.06em] sm:text-5xl lg:text-6xl ${invert ? "text-white" : "text-[#111]"}`}>{title}</h2>
      {description && <p className={`mt-6 max-w-xl text-base leading-7 ${invert ? "text-zinc-400" : "text-zinc-600"}`}>{description}</p>}
    </div>
  );
}
