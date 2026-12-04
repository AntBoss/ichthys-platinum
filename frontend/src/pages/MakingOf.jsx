import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/lib/content";
import { abs, isVideo, mediaUrl, paragraphs } from "@/lib/site";
import { Seo, breadcrumbs } from "@/components/Seo";
import { Reveal, MaskLine, Hairline, ClipReveal, PageFade } from "@/components/Motion";
import { Frame } from "@/components/Media";
import { Ornament } from "@/components/Ornament";

function Chapter({ ch, i }) {
  const kind = ch.media && !isVideo(ch.media) && ch.media.includes("Rendering") ? "CAD rendering" : undefined;
  return (
    <article className="relative grid gap-10 py-20 lg:grid-cols-12 lg:py-32" aria-labelledby={`ch-${i}`} data-testid={`chapter-${i}`}>
      <div className="lg:col-span-3">
        <div className="lg:sticky lg:top-32">
          <span className="font-display text-[clamp(4.5rem,10vw,9rem)] font-light leading-none text-bordeaux" aria-hidden="true">{ch.numeral}</span>
        </div>
      </div>
      <div className="lg:col-span-9">
        <p className="eyebrow-muted mb-4">Chapter {ch.numeral}</p>
        <h2 id={`ch-${i}`} className="font-display text-4xl font-light sm:text-5xl"><MaskLine inView>{ch.title}</MaskLine></h2>
        <div className="mt-8 max-w-2xl space-y-5">
          {paragraphs(ch.text).map((t, k) => <Reveal key={k} delay={k * 0.06}><p className="body-copy text-lg">{t}</p></Reveal>)}
        </div>
        <ClipReveal className="mt-12">
          <Frame src={ch.media} poster={ch.poster} captions={ch.captions} alt={`${ch.title}: the making of The Ichthys`} kind={kind} label={`Chapter ${ch.numeral}: ${ch.title}, photograph or film forthcoming`} ratio="aspect-[4/5] sm:aspect-[16/9]" imgClass="!object-contain" />
        </ClipReveal>
        {ch.transcript && (
          <details className="mt-6 border-t border-hairline pt-5" data-testid={`chapter-transcript-${i}`}>
            <summary className="cursor-pointer text-[0.68rem] uppercase tracking-[0.26em] text-stone hover:text-bordeaux">Read the transcript</summary>
            <div className="mt-5 max-w-2xl space-y-4">{paragraphs(ch.transcript).map((t, k) => <p key={k} className="body-copy">{t}</p>)}</div>
          </details>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0"><Hairline /></div>
    </article>
  );
}

export default function MakingOf() {
  const { content } = useContent();
  const m = content.making;
  const videos = m.chapters.filter((c) => isVideo(c.media) && c.uploadDate).map((c) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `The Making of The Ichthys — ${c.title}`,
    description: paragraphs(c.text)[0],
    thumbnailUrl: mediaUrl(c.poster) || abs("/og-image.jpg"),
    uploadDate: c.uploadDate,
    contentUrl: mediaUrl(c.media),
    transcript: c.transcript || undefined,
  }));
  return (
    <PageFade>
      <Seo page="making" path="/the-making-of" jsonLd={[breadcrumbs([{ name: "The Making Of", path: "/the-making-of" }]), ...videos]} />
      <header className="relative isolate overflow-x-clip">
        <Ornament name="school-loose" from="right" opacity={0.5} className="right-0 top-[80px] w-[50%] sm:top-24 sm:w-[42%] lg:w-[34%]" />
        <div className="shell pb-16 pt-36 lg:pt-48">
        <p className="eyebrow mb-8">A documentary in seven chapters</p>
        <h1 className="font-display text-[clamp(3.2rem,9vw,8.5rem)] font-light leading-[0.9]">
          <MaskLine>The Making</MaskLine>
          <MaskLine delay={0.12} className="italic">of The Ichthys</MaskLine>
        </h1>
        <Reveal delay={0.3}><p className="lede mt-12 max-w-3xl text-ink/85">{m.intro}</p></Reveal>
        <nav aria-label="Chapters" className="mt-14 flex flex-wrap gap-x-8 gap-y-3 text-xs uppercase tracking-[0.24em] text-stone">
          {m.chapters.map((c, i) => <a key={i} href={`#ch-${i}`} className="hover:text-bordeaux" data-testid={`chapter-link-${i}`}><span className="text-bordeaux">{c.numeral}</span> {c.title}</a>)}
        </nav>
        </div>
      </header>
      <div className="shell"><Hairline />{m.chapters.map((ch, i) => <Chapter key={i} ch={ch} i={i} />)}</div>
      <section className="shell flex flex-col items-start gap-8 py-24 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-3xl font-light italic">Discover the finished creation.</p>
        <Link to="/the-ichthys" className="link-line" data-testid="making-to-product">The Ichthys <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
      </section>
    </PageFade>
  );
}
