import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/lib/content";
import { abs, mediaUrl, paragraphs } from "@/lib/site";
import { Seo } from "@/components/Seo";
import { Reveal, MaskLine, Hairline, ClipReveal, PageFade } from "@/components/Motion";
import { Frame } from "@/components/Media";
import { Marquee } from "@/components/Marquee";
import { Hero } from "@/pages/home/Hero";
import { Origins } from "@/pages/home/Origins";
import { StoryOfTwoLines } from "@/pages/home/StoryOfTwoLines";

const MATERIALS = [
  { n: "I", glyph: "Pt", title: "Platinum", text: "Platinum throughout the metal construction, from setting to cable chain." },
  { n: "II", glyph: "D", title: "D Colour Marquise Diamonds", text: "Approximately 2.1 carats total of HPHT laboratory-grown marquise-cut diamonds, FL to VVS2." },
  { n: "III", glyph: "32", title: "Natural Pavé Diamonds", text: "Thirty-two natural diamonds of approximately 1.1–1.3 mm trace the Ichthys symbol." },
  { n: "IV", glyph: "1/1", title: "Pièce Unique", text: "A single creation, conceived for one person and existing as a piece entirely its own." },
];

function Intro({ c }) {
  return (
    <section className="shell grid gap-14 py-28 lg:grid-cols-12 lg:gap-10 lg:py-44" data-testid="home-intro">
      <ClipReveal className="lg:col-span-6 lg:col-start-1">
        <Frame src={c.introImage} alt={c.introImageAlt} kind="CAD rendering" ratio="aspect-[4/5]" imgClass="!scale-[1.6] object-[60%_40%] group-hover:!scale-[1.68]" />
      </ClipReveal>
      <div className="flex flex-col justify-center lg:col-span-5 lg:col-start-8">
        <Reveal><p className="eyebrow mb-8">{c.introEyebrow}</p></Reveal>
        <h2 className="font-display text-[clamp(2.4rem,5vw,4.6rem)] font-light leading-[1.02]">
          <MaskLine inView>{c.introTitle}</MaskLine>
          <MaskLine inView delay={0.12} className="italic text-bordeaux">{c.introTitleItalic}</MaskLine>
        </h2>
        {paragraphs(c.introText).map((t, i) => (
          <Reveal key={i} delay={0.2 + i * 0.08}><p className={i === 0 ? "lede mt-10 text-ink" : "body-copy mt-6 text-lg"}>{t}</p></Reveal>
        ))}
        <Reveal delay={0.3} className="mt-12">
          <Link to="/the-ichthys" className="link-line" data-testid="intro-discover-link">The Ichthys <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
        </Reveal>
      </div>
    </section>
  );
}

function Materials({ image }) {
  return (
    <section className="bg-porcelain py-28 lg:py-40" data-testid="home-materials">
      <div className="shell grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow mb-6">Composition</p>
            <h2 className="font-display text-4xl font-light leading-tight sm:text-5xl">Four defining<br /><span className="italic">characteristics</span></h2>
            <ClipReveal className="mt-12 hidden w-3/4 lg:block">
              <Frame src={image} alt="Macro view of marquise-cut diamond facets, CAD rendering" kind="CAD rendering" ratio="aspect-square" imgClass="!scale-[2.4] object-[58%_30%]" />
            </ClipReveal>
          </div>
        </div>
        <ol className="lg:col-span-8">
          {MATERIALS.map((m, i) => (
            <li key={m.n} className="group relative" data-testid={`material-${i}`}>
              <Hairline delay={i * 0.08} className="!bg-ink/20" />
              <Reveal delay={i * 0.06} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 py-10 sm:grid-cols-[4rem_10rem_1fr] sm:py-12">
                <span className="text-xs tracking-[0.3em] text-stone">{m.n}</span>
                <span className="col-start-2 font-display text-6xl font-light text-bordeaux transition-transform duration-700 group-hover:translate-x-2 sm:col-start-auto sm:text-7xl">{m.glyph}</span>
                <div className="col-start-2 mt-4 sm:col-start-auto sm:mt-0">
                  <h3 className="font-display text-2xl sm:text-3xl">{m.title}</h3>
                  <p className="body-copy mt-3 max-w-md">{m.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Craft({ c }) {
  return (
    <section className="shell py-28 lg:py-44" data-testid="home-craft">
      <div className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <h2 className="font-display text-[clamp(2.4rem,6vw,5.5rem)] font-light leading-none">
          <MaskLine inView>The Art of</MaskLine>
          <MaskLine inView delay={0.1} className="italic">Its Creation</MaskLine>
        </h2>
        <Reveal className="max-w-sm">
          <p className="body-copy">{c.craftText}</p>
          <Link to="/the-making-of" className="link-line mt-8" data-testid="craft-making-of-link">The Art of Its Creation <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
        </Reveal>
      </div>
      <ClipReveal>
        <Frame src={c.craftMedia} poster={c.craftPoster} alt="Production footage of The Ichthys" label="Production footage of The Ichthys at the bench" ratio="aspect-[4/5] sm:aspect-[21/9]" />
      </ClipReveal>
      <ol className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 text-xs uppercase tracking-[0.24em] text-stone sm:grid-cols-4 lg:grid-cols-7">
        {["Inspiration", "Design", "Platinum", "Diamonds", "Setting", "Finishing", "Creation"].map((t, i) => (
          <li key={t}><span className="text-bordeaux">{["I", "II", "III", "IV", "V", "VI", "VII"][i]}</span> · {t}</li>
        ))}
      </ol>
    </section>
  );
}

function Packaging({ c, inscription }) {
  return (
    <section className="bg-porcelain py-28 lg:py-40" data-testid="home-packaging">
      <div className="shell grid items-center gap-14 lg:grid-cols-12">
        <ClipReveal className="lg:col-span-5 lg:col-start-2">
          <Frame src={c.packagingImage} alt="The Maison Zair presentation box" label="The presentation box, softly lit, lid open" ratio="aspect-[4/5]" />
        </ClipReveal>
        <div className="lg:col-span-5 lg:col-start-8">
          <Reveal><p className="eyebrow mb-8">{c.packagingTitle}</p></Reveal>
          {inscription && (
            <p className="font-display text-[clamp(2rem,4.2vw,3.6rem)] font-light italic leading-tight text-bordeaux">
              <MaskLine inView>{inscription}</MaskLine>
            </p>
          )}
          <Reveal delay={0.15}><p className="body-copy mt-8 max-w-md">{c.packagingText}</p></Reveal>
          <Reveal delay={0.25} className="mt-10">
            <Link to="/the-presentation" className="link-line" data-testid="packaging-link">The Presentation <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Closing({ c, symbol, signature }) {
  const parts = (signature || "").split(/(?<=\.)\s+/);
  return (
    <section className="shell flex flex-col items-center py-32 text-center lg:py-48" data-testid="home-closing">
      <Reveal><img src={mediaUrl(symbol)} alt="The Ichthys symbol" className="w-28 sm:w-36" loading="lazy" decoding="async" /></Reveal>
      <h2 className="mt-14 font-display text-[clamp(2.2rem,5.5vw,5rem)] font-light leading-[1.05]">
        <MaskLine inView>{parts.slice(0, 2).join(" ")}</MaskLine>
        <MaskLine inView delay={0.12} className="italic text-bordeaux">{parts.slice(2).join(" ")}</MaskLine>
      </h2>
      <Reveal delay={0.25}><p className="mt-10 font-display text-xl italic text-stone sm:text-2xl">{c.closing}</p></Reveal>
      <Reveal delay={0.3} className="mt-14">
        <Link to="/contact" className="btn-maison" data-testid="closing-enquire-btn">Private Enquiry</Link>
      </Reveal>
    </section>
  );
}

export default function Home() {
  const { content } = useContent();
  const { home, brand, product, presentation, story } = content;
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" }), 400);
    return () => clearTimeout(t);
  }, [hash]);
  const org = { "@context": "https://schema.org", "@type": "WebPage", name: content.seo.home.title, url: abs("/"), about: { "@type": "Organization", name: "Maison Zair" }, description: brand.summary };
  return (
    <PageFade>
      <Seo page="home" path="/" image={home.heroImage} jsonLd={[org]} />
      <Hero c={{ ...home, tagline: brand.tagline }} product={product} />
      <Marquee />
      <Intro c={home} />
      <Origins s={story} />
      <StoryOfTwoLines s={story} showPageLink />
      <Materials image={home.introImage} />
      <Craft c={home} />
      <Packaging c={home} inscription={presentation.showInscription ? presentation.inscription : ""} />
      <section className="border-t border-hairline">
        <div className="shell grid gap-6 py-16 lg:grid-cols-12">
          <p className="eyebrow-muted lg:col-span-3">In brief</p>
          <p className="body-copy lg:col-span-8" data-testid="home-summary">{brand.summary}</p>
        </div>
      </section>
      <Closing c={home} symbol={brand.symbol} signature={story.signature} />
    </PageFade>
  );
}
