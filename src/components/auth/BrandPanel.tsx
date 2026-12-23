export function BrandPanel() {
  return (
    <aside className="flex flex-col overflow-hidden bg-black px-6 py-6 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-14">
      <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5 lg:pb-9">
        <p className="display-text text-base tracking-[0.2em]">NORTHLINE</p>
        <p className="text-sm text-zinc-500">Lagos, Nigeria</p>
      </div>

      <div className="pt-6 lg:pt-16">
        <p className="eyebrow text-zinc-500">Private travel, properly handled</p>
        <p className="display-text mt-5 text-5xl leading-[0.82] tracking-[-0.08em] sm:text-7xl lg:mt-10 lg:text-[clamp(5rem,10vw,9.25rem)]">
          The way
          <br />
          through.
        </p>
      </div>

      {/* The route and footer are left off on phones so the form stays close. */}
      <div className="mt-auto hidden pt-12 lg:block">
        <svg viewBox="0 0 820 48" aria-hidden className="-ml-14 w-[calc(100%+1rem)]">
          <path d="M12 40H217L282 8H495L560 40H809" fill="none" stroke="white" strokeOpacity="0.18" />
          {[217, 282, 495, 560].map((x) => (
            <circle key={x} cx={x} cy={x === 282 || x === 495 ? 8 : 40} r="2" fill="white" fillOpacity="0.35" />
          ))}
          <circle cx="12" cy="40" r="4" fill="white" />
          <circle cx="815" cy="40" r="5" fill="none" stroke="white" strokeOpacity="0.5" />
        </svg>
        <div className="mt-8 flex justify-between text-sm text-zinc-500">
          <span>Victoria Island</span>
          <span>Airport</span>
        </div>
        <div className="mt-16 flex justify-between gap-6 border-t border-white/15 pt-7 text-sm leading-6 text-zinc-500">
          <p className="max-w-xs">Airport transfers, private journeys and corporate travel.</p>
          <p className="text-right">
            24 / 7<br />Lagos
          </p>
        </div>
      </div>
    </aside>
  );
}
