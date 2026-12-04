import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, Share2 } from "lucide-react";
import { useContent } from "@/lib/content";
import { abs } from "@/lib/site";
import { Seo, breadcrumbs } from "@/components/Seo";
import { Reveal, MaskLine, PageFade } from "@/components/Motion";
import { Ornament } from "@/components/Ornament";
import { Origins } from "@/pages/home/Origins";
import { StoryOfTwoLines } from "@/pages/home/StoryOfTwoLines";

const PATH = "/the-story-of-two-lines";

function ShareButton({ title, text }) {
  const share = async () => {
    const url = window.location.origin + PATH;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch (e) {
      if (e?.name !== "AbortError") toast.error("Unable to share. Please copy the address from your browser.");
    }
  };
  return (
    <button type="button" onClick={share} className="btn-maison" data-testid="story-share-btn">
      <Share2 className="h-3.5 w-3.5" strokeWidth={1.2} /> Share this story
    </button>
  );
}

export default function StoryPage() {
  const { content } = useContent();
  const s = content.story;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "The Story of Two Lines",
    description: s.intro,
    url: abs(PATH),
    image: abs("/story-og.jpg"),
    publisher: { "@type": "Organization", name: "Maison Zair" },
    about: [{ "@type": "Thing", name: "Ichthys" }, { "@type": "Product", name: "The Ichthys — Pièce Unique" }],
  };
  return (
    <PageFade>
      <Seo page="story" path={PATH} image="/story-og.jpg" jsonLd={[article, breadcrumbs([{ name: "The Story of Two Lines", path: PATH }])]} />
      <StoryOfTwoLines s={s} asPage />
      <Origins s={s} />
      <section className="relative isolate overflow-x-clip" data-testid="story-closing">
        <Ornament name="seafan-right" from="bottom" opacity={0.5} className="bottom-0 right-0 hidden w-[14%] max-w-[220px] sm:block" />
        <div className="shell flex flex-col items-center py-28 text-center lg:py-40">
        <h2 className="font-display text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.05]">
          <MaskLine inView>{s.signature.split(/(?<=\.)\s+/).slice(0, 2).join(" ")}</MaskLine>
          <MaskLine inView delay={0.12} className="italic text-bordeaux">{s.signature.split(/(?<=\.)\s+/).slice(2).join(" ")}</MaskLine>
        </h2>
        <Reveal delay={0.25} className="mt-14 flex flex-col items-center gap-8 sm:flex-row">
          <ShareButton title="The Story of Two Lines — Maison Zair" text={s.signature} />
          <Link to="/the-ichthys" className="link-line" data-testid="story-to-product">The Ichthys <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
        </Reveal>
        </div>
      </section>
    </PageFade>
  );
}
