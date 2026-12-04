import { Link } from "react-router-dom";
import { useContent } from "@/lib/content";
import { Seo, breadcrumbs } from "@/components/Seo";
import { PageFade } from "@/components/Motion";

const DOCS = {
  privacy: { title: "Privacy Policy", path: "/privacy-policy" },
  terms: { title: "Terms of Service", path: "/terms-of-service" },
  cookies: { title: "Cookie Policy", path: "/cookie-policy" },
};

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

export default function Legal({ doc }) {
  const { content } = useContent();
  const meta = DOCS[doc];
  const sections = content.legal[doc] || [];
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
        <div className="mt-14 space-y-12">
          {sections.map((s, i) => (
            <section key={i} className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl">{s.heading}</h2>
              <Body text={s.body} />
            </section>
          ))}
        </div>
        <nav aria-label="Legal" className="mt-20 flex flex-wrap gap-6 border-t border-hairline pt-8 text-xs uppercase tracking-[0.24em]">
          {Object.entries(DOCS).filter(([k]) => k !== doc).map(([k, d]) => <Link key={k} to={d.path} className="hover:text-bordeaux">{d.title}</Link>)}
        </nav>
      </article>
    </PageFade>
  );
}
