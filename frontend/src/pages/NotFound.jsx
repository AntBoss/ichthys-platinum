import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[80vh] flex-col items-center justify-center pt-24 text-center" data-testid="not-found">
      <Seo page="notfound" path="/404" title="Page not found — Maison Zair" noindex />
      <p className="eyebrow mb-6">404</p>
      <h1 className="font-display text-5xl font-light italic sm:text-6xl">This page does not exist.</h1>
      <Link to="/" className="link-line mt-12" data-testid="notfound-home-link">Return to the Maison</Link>
    </section>
  );
}
