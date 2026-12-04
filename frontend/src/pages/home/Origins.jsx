import { Reveal, MaskLine, Hairline } from "@/components/Motion";
import { Ornament } from "@/components/Ornament";
import { paragraphs } from "@/lib/site";

export function Origins({ s }) {
  return (
    <section className="relative isolate overflow-x-clip bg-porcelain py-28 lg:py-40" aria-labelledby="origins-title" data-testid="origins-section">
      <Ornament name="currents" from="left" opacity={0.5} className="bottom-3 left-0 w-[85%] sm:w-[55%] lg:bottom-6 lg:w-[38%]" />
      <div className="shell grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><p className="eyebrow mb-8">{s.originsEyebrow}</p></Reveal>
          <h2 id="origins-title" lang="grc" className="font-display text-[clamp(4rem,11vw,9.5rem)] font-light leading-none tracking-[0.04em] text-ink">
            <MaskLine inView>{s.originsTitle}</MaskLine>
          </h2>
          <Reveal delay={0.15}><p className="lede mt-10 text-ink/85">{s.originsIntro}</p></Reveal>
        </div>

        <ol className="lg:col-span-6 lg:col-start-7 lg:pt-6" aria-label="The Ichthys acrostic" data-testid="acrostic">
          {s.acrostic.map((a, i) => (
            <li key={i}>
              <Hairline delay={i * 0.08} className="!bg-ink/15" />
              <Reveal delay={i * 0.08} className="grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 py-5 sm:grid-cols-[5rem_1fr_auto] sm:py-6">
                <span lang="grc" className="font-display text-5xl font-light text-bordeaux sm:text-6xl">{a.letter}</span>
                <span lang="grc" className="font-display text-2xl sm:text-3xl">{a.greek}</span>
                <span className="text-right text-[0.7rem] uppercase tracking-[0.26em] text-stone">{a.english}</span>
              </Reveal>
            </li>
          ))}
          <Hairline delay={0.4} className="!bg-ink/15" />
          <Reveal delay={0.3}><p className="mt-6 font-display text-xl italic text-ink">{s.acrosticTranslation}</p></Reveal>
        </ol>

        <div className="grid gap-10 lg:col-span-12 lg:grid-cols-12 lg:pt-16">
          <Reveal className="lg:col-span-5"><p className="body-copy text-lg">{s.originsText}</p></Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="font-display text-3xl font-light italic sm:text-4xl"><MaskLine inView>{s.traditionTitle}</MaskLine></h3>
            <div className="mt-6 space-y-5">
              {paragraphs(s.traditionText).map((t, i) => <Reveal key={i} delay={i * 0.08}><p className="body-copy text-lg">{t}</p></Reveal>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
