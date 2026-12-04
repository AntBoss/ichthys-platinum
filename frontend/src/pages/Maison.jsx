import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/lib/content";
import { abs, mediaUrl, paragraphs } from "@/lib/site";
import { Seo, breadcrumbs } from "@/components/Seo";
import { Reveal, MaskLine, Hairline, PageFade } from "@/components/Motion";
import { Ornament } from "@/components/Ornament";

export default function Maison() {
  const { content } = useContent();
  const m = content.maison;
  const about = { "@context": "https://schema.org", "@type": "AboutPage", name: "The Maison", url: abs("/the-maison"), description: content.brand.summary };
  return (
    <PageFade>
      <Seo page="maison" path="/the-maison" jsonLd={[about, breadcrumbs([{ name: "The Maison", path: "/the-maison" }])]} />
      <header className="relative isolate overflow-x-clip">
        <Ornament name="pair-fish" from="right" opacity={0.55} className="right-0 top-[80px] w-[46%] sm:top-auto sm:bottom-12 sm:w-[32%] lg:w-[26%]" />
        <div className="shell pb-16 pt-36 lg:pt-48">
        <p className="eyebrow mb-8">Maison Zair</p>
        <h1 className="font-display text-[clamp(3.2rem,9vw,8.5rem)] font-light leading-[0.9]">
          <MaskLine>The</MaskLine>
          <MaskLine delay={0.12} className="italic">Maison</MaskLine>
        </h1>
        </div>
      </header>
      <section className="relative isolate overflow-x-clip" data-testid="maison-statement">
        <Ornament name="ruffle-reef" from="bottom" opacity={0.5} className="bottom-0 left-0 hidden w-[19%] max-w-[300px] lg:block" />
        <div className="shell grid gap-14 pb-28 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Reveal><img src={mediaUrl(content.brand.symbol)} alt="The Ichthys symbol" className="w-24" loading="lazy" /></Reveal>
        </div>
        <div className="space-y-10 lg:col-span-8">
          {paragraphs(m.statement).map((t, i) => (
            <Reveal key={i} delay={i * 0.1}><p className={i === 0 ? "font-display text-[clamp(1.8rem,3.4vw,3rem)] font-light leading-snug" : "lede text-ink/85"}>{t}</p></Reveal>
          ))}
        </div>
        </div>
      </section>
      <section className="bg-porcelain py-24 lg:py-36">
        <div className="shell grid gap-0 sm:grid-cols-3">
          {m.principles.map((p, i) => (
            <Reveal key={i} delay={i * 0.1} className={`py-10 sm:px-8 ${i ? "border-t border-hairline sm:border-l sm:border-t-0" : ""}`}>
              <p className="eyebrow-muted mb-6">{["I", "II", "III"][i] || i + 1}</p>
              <h2 className="font-display text-3xl font-light italic">{p.title}</h2>
              <p className="body-copy mt-5">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="shell py-24">
        <Hairline />
        <div className="flex flex-col items-start gap-8 pt-14 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-3xl font-light italic">Its first creation.</p>
          <Link to="/the-ichthys" className="link-line" data-testid="maison-to-product">The Ichthys <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
        </div>
      </section>
    </PageFade>
  );
}
