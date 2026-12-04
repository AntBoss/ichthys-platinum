import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/lib/content";
import { paragraphs } from "@/lib/site";
import { Seo, breadcrumbs } from "@/components/Seo";
import { Reveal, MaskLine, ClipReveal, PageFade } from "@/components/Motion";
import { Frame } from "@/components/Media";
import { Ornament } from "@/components/Ornament";

export default function Presentation() {
  const { content } = useContent();
  const p = content.presentation;
  return (
    <PageFade>
      <Seo page="presentation" path="/the-presentation" jsonLd={[breadcrumbs([{ name: "The Presentation", path: "/the-presentation" }])]} />
      <header className="relative isolate overflow-x-clip">
        <Ornament name="seafan-right" from="bottom" opacity={0.5} className="bottom-0 right-0 hidden w-[15%] max-w-[240px] lg:block" />
        <Ornament name="single-fish" from="left" opacity={0.5} flip className="left-0 top-[84px] w-[44%] lg:hidden" />
        <div className="shell pb-20 pt-36 text-center lg:pt-48">
        <p className="eyebrow mb-8">The Unveiling</p>
        <h1 className="font-display text-[clamp(3.2rem,9vw,8.5rem)] font-light leading-[0.9]">
          <MaskLine>The</MaskLine>
          <MaskLine delay={0.12} className="italic">Presentation</MaskLine>
        </h1>
        <Reveal delay={0.3}><p className="lede mx-auto mt-12 max-w-2xl text-ink/85">{p.intro}</p></Reveal>
        </div>
      </header>

      {p.showInscription && p.inscription && (
        <section className="bg-porcelain py-28 text-center lg:py-40" data-testid="presentation-inscription">
          <p className="eyebrow-muted mb-10">{p.inscriptionNote}</p>
          <blockquote className="shell font-display text-[clamp(2.4rem,7vw,6.5rem)] font-light italic leading-tight text-bordeaux">
            <MaskLine inView>{p.inscription}</MaskLine>
          </blockquote>
        </section>
      )}

      <div className="shell py-16 lg:py-24">
        {p.items.map((it, i) => (
          <section key={i} className="grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-16 lg:py-24" data-testid={`presentation-item-${i}`}>
            <ClipReveal className={`lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              <Frame src={it.image} alt={it.alt} label={it.alt} ratio={i % 3 === 0 ? "aspect-[4/5] sm:aspect-[16/10]" : "aspect-[4/5]"} />
            </ClipReveal>
            <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
              <p className="eyebrow-muted mb-4">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="font-display text-4xl font-light sm:text-5xl"><MaskLine inView>{it.title}</MaskLine></h2>
              {paragraphs(it.text).map((t, k) => <Reveal key={k} delay={0.1}><p className="body-copy mt-6 max-w-md">{t}</p></Reveal>)}
            </div>
          </section>
        ))}
      </div>
      <section className="border-t border-hairline">
        <div className="shell flex flex-col items-start gap-8 py-20 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-3xl font-light italic">The creation it holds.</p>
          <Link to="/the-ichthys" className="link-line" data-testid="presentation-to-product">The Ichthys <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
        </div>
      </section>
    </PageFade>
  );
}
