import { Helmet } from "react-helmet-async";
import { useContent } from "@/lib/content";
import { abs, mediaUrl } from "@/lib/site";

export const breadcrumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...items].map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

export function Seo({ page, path, image, jsonLd = [], noindex = false, title: fallbackTitle }) {
  const { content } = useContent();
  const meta = content?.seo?.[page] || {};
  const title = meta.title || fallbackTitle || "Maison Zair";
  const description = meta.description || "";
  const url = abs(path);
  const img = image?.startsWith("/") && !image.startsWith("/api/") ? abs(image) : mediaUrl(image) || abs("/og-image.jpg");
  return (
    <Helmet>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url} />
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"} />
      <meta property="og:type" content={page === "ichthys" ? "product" : "website"} />
      <meta property="og:site_name" content="Maison Zair" />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={img} />
      {jsonLd.map((j, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(j)}</script>
      ))}
    </Helmet>
  );
}
