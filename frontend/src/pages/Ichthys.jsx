import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Expand } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useContent } from "@/lib/content";
import { abs, mediaUrl, paragraphs } from "@/lib/site";
import { Seo, breadcrumbs } from "@/components/Seo";
import { Reveal, MaskLine, Hairline, ClipReveal, PageFade } from "@/components/Motion";
import { Frame, Placeholder } from "@/components/Media";
import { Lightbox } from "@/components/Lightbox";
import { Ornament } from "@/components/Ornament";
import { Availability } from "@/components/Availability";

const SPAN = ["lg:col-span-7 lg:row-span-2", "lg:col-span-5", "lg:col-span-5"];

function Gallery({ items, onOpen }) {
  return (
    <section className="shell py-24 lg:py-36" aria-labelledby="gallery-title" data-testid="product-gallery">
      <div className="mb-14 flex items-end justify-between gap-6">
        <h2 id="gallery-title" className="font-display text-4xl font-light sm:text-5xl">Views of <span className="italic">the creation</span></h2>
        <p className="eyebrow-muted hidden sm:block">{items.length} views</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
        {items.map((it, i) => (
          <Reveal key={i} delay={(i % 3) * 0.08} className={`${SPAN[i] || "lg:col-span-4"} flex flex-col`}>
            {it.src ? (
              <button type="button" onClick={() => onOpen(i)} className="group relative h-full text-left" aria-label={`Enlarge: ${it.label}`} data-testid={`gallery-item-${i}`}>
                <Frame src={it.src} alt={it.alt} kind={it.kind} ratio={i === 0 ? "aspect-[4/5] lg:aspect-auto lg:h-full" : "aspect-[4/5]"} />
                <span className="absolute right-3 top-3 bg-ivory/85 p-2 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"><Expand className="h-4 w-4" strokeWidth={1} /></span>
              </button>
            ) : (
              <Placeholder label={it.label} testid={`gallery-placeholder-${i}`} />
            )}
            <p className="mt-3 text-xs uppercase tracking-[0.22em] text-stone">{String(i + 1).padStart(2, "0")} · {it.label}</p>
          </Reveal>
        ))}
        <Reveal className="sm:col-span-2 lg:col-span-12">
          <Placeholder label="Interactive 360° rotation, awaiting a turntable image sequence" ratio="aspect-[4/5] sm:aspect-[21/9]" testid="gallery-360-placeholder" />
        </Reveal>
      </div>
    </section>
  );
}

function Specs({ specs }) {
  return (
    <section className="bg-porcelain py-24 lg:py-36" aria-labelledby="specs-title" data-testid="product-specs">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-6">Dossier</p>
          <h2 id="specs-title" className="font-display text-4xl font-light sm:text-5xl">Technical<br /><span className="italic">specifications</span></h2>
          <p className="body-copy mt-6 max-w-xs text-sm">Entries marked “Pending verification” are awaiting confirmation and will be completed before publication.</p>
        </div>
        <Accordion type="multiple" className="lg:col-span-8" defaultValue={["spec-0", "spec-6"]}>
          {specs.map((s, i) => (
            <AccordionItem key={i} value={`spec-${i}`} className="border-b border-ink/15">
              <AccordionTrigger className="py-6 text-left font-display text-xl font-normal hover:no-underline hover:text-bordeaux sm:text-2xl" data-testid={`spec-trigger-${i}`}>
                {s.label}
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <p className="body-copy max-w-2xl">{s.value}</p>
                {!s.confirmed && <p className="mt-3 text-[0.65rem] uppercase tracking-[0.24em] text-bordeaux">Pending verification</p>}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function Faq({ faq }) {
  return (
    <section className="shell grid gap-12 py-24 lg:grid-cols-12 lg:py-36" aria-labelledby="faq-title" data-testid="product-faq">
      <h2 id="faq-title" className="font-display text-4xl font-light sm:text-5xl lg:col-span-4">Questions <span className="italic">&amp; answers</span></h2>
      <Accordion type="single" collapsible className="lg:col-span-8">
        {faq.map((f, i) => (
          <AccordionItem key={i} value={`faq-${i}`} className="border-b border-ink/15">
            <AccordionTrigger className="py-6 text-left font-display text-xl font-normal hover:no-underline hover:text-bordeaux" data-testid={`faq-trigger-${i}`}>
              <h3>{f.q}</h3>
            </AccordionTrigger>
            <AccordionContent className="pb-6"><p className="body-copy max-w-2xl">{f.a}</p></AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export default function Ichthys() {
  const { content } = useContent();
  const p = content.product;
  const [open, setOpen] = useState(null);
  const images = p.gallery.filter((g) => g.src);
  const openAt = (i) => setOpen(images.indexOf(p.gallery[i]));

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.name} — ${p.edition}`,
    description: p.summary,
    brand: { "@type": "Brand", name: "Maison Zair" },
    category: "Jewelry > Bracelets",
    material: "Platinum",
    url: abs("/the-ichthys"),
    image: images.map((g) => mediaUrl(g.src)),
    additionalProperty: p.specs.filter((s) => s.confirmed).map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
  };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  const imgLd = images.map((g) => ({ "@context": "https://schema.org", "@type": "ImageObject", contentUrl: mediaUrl(g.src), name: g.label, description: g.alt, creditText: "Maison Zair" }));

  return (
    <PageFade>
      <Seo page="ichthys" path="/the-ichthys" image={images[0]?.src} jsonLd={[productLd, faqLd, breadcrumbs([{ name: "The Ichthys", path: "/the-ichthys" }]), ...imgLd]} />
      <section className="shell grid gap-14 pt-32 lg:grid-cols-12 lg:gap-10 lg:pt-40" data-testid="product-hero">
        <div className="lg:col-span-7">
          <ClipReveal>
            <button type="button" className="group relative block w-full" onClick={() => openAt(0)} aria-label="Enlarge principal view" data-testid="product-main-image">
              <Frame src={p.gallery[0]?.src} alt={p.gallery[0]?.alt} kind={p.gallery[0]?.kind} ratio="aspect-[4/5] lg:aspect-[5/6]" priority />
            </button>
          </ClipReveal>
        </div>
        <div className="lg:col-span-5 lg:pt-10">
          <nav aria-label="Breadcrumb" className="mb-10 text-[0.65rem] uppercase tracking-[0.26em] text-stone"><Link to="/" className="hover:text-bordeaux">Home</Link> <span aria-hidden="true">/</span> The Ichthys</nav>
          <p className="eyebrow mb-5">Maison Zair · {p.edition}</p>
          <h1 className="font-display text-[clamp(3.4rem,7vw,6.5rem)] font-light leading-[0.9]">
            <MaskLine>The</MaskLine>
            <MaskLine delay={0.12} className="italic">Ichthys</MaskLine>
          </h1>
          <Reveal delay={0.3}><p className="mt-6 max-w-md font-display text-xl italic text-stone">{p.subtitle}</p></Reveal>
          <Reveal delay={0.4} className="mt-8"><Availability /></Reveal>
          <dl className="mt-10" data-testid="product-key-facts">
            {p.keyFacts.map((f, i) => (
              <div key={i}>
                <Hairline delay={0.4 + i * 0.06} />
                <div className="grid grid-cols-[8.5rem_1fr] gap-4 py-4 text-sm">
                  <dt className="text-[0.65rem] uppercase tracking-[0.24em] text-stone">{f.label}</dt>
                  <dd className="text-ink">{f.value}</dd>
                </div>
              </div>
            ))}
            <Hairline delay={0.8} />
          </dl>
          <Reveal delay={0.5} className="mt-10 flex flex-wrap items-center gap-6">
            <Link to="/contact?subject=The%20Ichthys" className="btn-maison" data-testid="product-enquire-btn">Enquire About This Creation</Link>
          </Reveal>
        </div>
      </section>

      <section className="relative isolate overflow-x-clip" data-testid="product-description">
        <Ornament name="ruffle-school" from="right" opacity={0.5} className="right-0 top-3 w-[48%] sm:w-[30%] lg:top-4 lg:w-[17%]" />
        <Ornament name="reef-coral" from="bottom" opacity={0.55} className="bottom-0 left-0 hidden w-[22%] max-w-[340px] lg:block" />
        <div className="shell grid gap-10 py-24 lg:grid-cols-12 lg:py-36">
        <p className="eyebrow lg:col-span-3">The Creation</p>
        <div className="space-y-8 lg:col-span-8">
          {paragraphs(p.description).map((t, i) => (
            <Reveal key={i} delay={i * 0.08}><p className={i === 0 ? "lede text-ink" : "body-copy text-lg"}>{t}</p></Reveal>
          ))}
        </div>
        </div>
      </section>

      <section className="bg-porcelain" data-testid="product-meaning">
        <div className="shell grid items-center gap-12 py-24 lg:grid-cols-12 lg:py-32">
          <Reveal className="lg:col-span-5">
            <img src="/emblem/ichthys-burgundy.png" alt="The Maison Zair Ichthys emblem, drawn by two hands" className="w-full max-w-md" loading="lazy" decoding="async" />
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="eyebrow mb-6">The Meaning</p>
            <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-light leading-tight">
              <MaskLine inView>Two lines. Two hands.</MaskLine>
              <MaskLine inView delay={0.1} className="italic text-bordeaux">One faith. One creation.</MaskLine>
            </h2>
            <Reveal delay={0.2}><p className="body-copy mt-8 max-w-lg text-lg">Its emblem continues an early Christian tradition, in which one person drew a curved line and another completed the fish. The upper arc was drawn by her, the lower by its creator.</p></Reveal>
            <Reveal delay={0.3} className="mt-10">
              <Link to="/the-story-of-two-lines" className="link-line" data-testid="product-story-link">The Story of Two Lines <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      <Gallery items={p.gallery} onOpen={openAt} />
      <Specs specs={p.specs} />
      <section className="shell grid gap-6 py-16 lg:grid-cols-12" aria-labelledby="brief-title">
        <h2 id="brief-title" className="eyebrow-muted lg:col-span-3">In brief</h2>
        <p className="body-copy lg:col-span-8" data-testid="product-summary">{p.summary}</p>
      </section>
      <Faq faq={p.faq} />
      <section className="border-t border-hairline">
        <div className="shell flex flex-col items-start justify-between gap-8 py-20 sm:flex-row sm:items-center">
          <p className="font-display text-3xl font-light italic">A conversation, in confidence.</p>
          <Link to="/contact?subject=The%20Ichthys" className="link-line" data-testid="product-bottom-enquire">Private Enquiry <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
        </div>
      </section>
      <Lightbox items={images} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </PageFade>
  );
}
