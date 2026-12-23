/** Black identity card used on both profile pages. */
export function MemberCard({ name, label, facts }: { name: string; label: string; facts: [string, string | number][] }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "N";
  return (
    <section className="relative overflow-hidden bg-black p-7 text-white sm:p-10">
      <span aria-hidden className="display-text absolute -bottom-10 -right-4 text-[12rem] leading-none tracking-[-0.1em] text-white/[0.06]">{initials}</span>
      <div className="flex items-center justify-between">
        <p className="text-sm tracking-[0.25em]">NORTHLINE</p>
        <p className="eyebrow text-zinc-400">{label}</p>
      </div>
      <p className="display-text mt-16 break-words text-4xl tracking-[-0.04em] sm:text-5xl">{name || "Your name"}</p>
      <dl className="relative mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/15 pt-5">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="eyebrow text-zinc-500">{term}</dt>
            <dd className="mt-1 text-sm">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export const monthYear = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", month: "long", year: "numeric" }).format(new Date(iso));
