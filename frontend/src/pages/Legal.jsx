import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useContent } from "@/lib/content";
import { Seo, breadcrumbs } from "@/components/Seo";
import { PageFade } from "@/components/Motion";

const DOCS = {
  terms: { title: "Terms of Service", path: "/terms-of-service" },
  cookies: { title: "Cookie Policy", path: "/cookie-policy" },
};

// Terms of Service also carries the Privacy Policy as its second part.
const PARTS = { terms: [["terms", "Terms of Service"], ["privacy", "Privacy Policy"]] };

function Body({ text }) {
  const blocks = (text || "").split("\n").reduce((acc, line) => {
    if (line.startsWith("- ")) {
      const last = acc[acc.length - 1];
      if (Array.isArray(last)) last.push(line.slice(2));
      else acc.push([line.slice(2)]);
    } else if (line.trim()) acc.push(line);
    return acc;
  }, []);
  return blocks.map((b, i) =>
    Array.isArray(b) ? (
      <ul key={i} className="ml-5 list-disc space-y-2">{b.map((li, k) => <li key={k} className="body-copy">{li}</li>)}</ul>
    ) : (
      <p key={i} className="body-copy">{b}</p>
    ),
  );
}

const Sections = ({ items }) => (
  <div className="space-y-12">
    {items.map((s, i) => (
      <section key={i} className="space-y-4">
        <h3 className="font-display text-2xl sm:text-3xl">{s.heading}</h3>
        <Body text={s.body} />
      </section>
    ))}
  </div>
);

export default function Legal({ doc }) {
  const { content } = useContent();
  const { hash } = useLocation();
  const meta = DOCS[doc];
  const parts = PARTS[doc];
  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 400);
    return () => clearTimeout(t);
  }, [hash]);
  return (
    <PageFade>
      <Seo page={doc} path={meta.path} jsonLd={[breadcrumbs([{ name: meta.title, path: meta.path }])]} />
      <article className="shell max-w-4xl pb-28 pt-36 lg:pt-44" data-testid={`legal-${doc}`}>
        <p className="eyebrow mb-6">Maison Zair</p>
        <h1 className="font-display text-5xl font-light sm:text-6xl">{meta.title}</h1>
        <p className="mt-6 text-xs uppercase tracking-[0.2em] text-stone">Version {content.legal.version} · Effective {content.legal.effectiveDate}</p>
        {content.legal.reviewNotice && (
          <p className="mt-8 border-l-2 border-bordeaux bg-porcelain px-5 py-4 text-sm text-ink" data-testid="legal-review-notice">{content.legal.reviewNotice}</p>
        )}
        <div className="mt-14 space-y-20">
          {parts ? parts.map(([key, title]) => (
            <div key={key} id={key} className="scroll-mt-32 space-y-10" data-testid={`legal-part-${key}`}>
              <h2 className="eyebrow border-b border-hairline pb-4 text-sm">{title}</h2>
              <Sections items={content.legal[key] || []} />
            </div>
          )) : <Sections items={content.legal[doc] || []} />}
        </div>
        <nav aria-label="Legal" className="mt-20 flex flex-wrap gap-6 border-t border-hairline pt-8 text-xs uppercase tracking-[0.24em]">
          {Object.entries(DOCS).filter(([k]) => k !== doc).map(([k, d]) => <Link key={k} to={d.path} className="hover:text-bordeaux">{d.title}</Link>)}
        </nav>
      </article>
    </PageFade>
  );
}
