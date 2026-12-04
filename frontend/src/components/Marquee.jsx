import { ASSETS } from "@/lib/site";

const WORDS = ["ZAIR", "Ichthys", "ZAIR", "Ichthys", "ZAIR", "Ichthys", "ZAIR", "Ichthys"];

export function Marquee() {
  const row = (hidden) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {WORDS.map((w, i) => (
        <span key={i} className="flex items-center">
          <span className="px-8 font-display text-4xl font-light italic text-ink sm:text-6xl">{w}</span>
          <img src={ASSETS.symbol} alt="" className="w-10 opacity-40 sm:w-14" loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  );
  return (
    <section aria-label="ZAIR, Ichthys" className="marquee overflow-hidden border-y border-hairline py-8 sm:py-10" data-testid="editorial-marquee">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
