import { Link } from "react-router-dom";
import { useContent } from "@/lib/content";
import { NAV_LEFT, NAV_RIGHT, mediaUrl } from "@/lib/site";
import { Hairline } from "@/components/Motion";

const legal = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms-of-service", label: "Terms of Service" },
  { to: "/cookie-policy", label: "Cookie Policy" },
];

function Col({ title, children }) {
  return (
    <div>
      <p className="eyebrow mb-6">{title}</p>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}

const Item = ({ to, label }) => (
  <li>
    <Link to={to} className="text-ink/80 transition-colors duration-500 hover:text-bordeaux" data-testid={`footer-link-${to.replace(/\//g, "") || "home"}`}>{label}</Link>
  </li>
);

export function Footer() {
  const { content } = useContent();
  const email = content.contact.email;
  return (
    <footer className="relative bg-porcelain pt-24" data-testid="site-footer">
      <div className="absolute inset-x-0 top-0 h-px bg-bordeaux/60" />
      <div className="shell">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img src={mediaUrl(content.brand.symbol)} alt="The Ichthys symbol" className="w-20" loading="lazy" decoding="async" />
            <p className="mt-8 max-w-sm font-display text-2xl italic leading-snug text-ink">{content.brand.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-12 sm:grid-cols-3 lg:col-span-7">
            <Col title="The Creation">{[NAV_LEFT[0], { to: "/the-story-of-two-lines", label: "The Story of Two Lines" }, ...NAV_LEFT.slice(1)].map((n) => <Item key={n.to} {...n} />)}</Col>
            <Col title="The Maison">
              {NAV_RIGHT.map((n) => <Item key={n.to} {...n} />)}
              {email && !email.startsWith("[") && (
                <li><a href={`mailto:${email}`} className="text-ink/80 hover:text-bordeaux" data-testid="footer-email">{email}</a></li>
              )}
            </Col>
            <Col title="Legal">
              {legal.map((n) => <Item key={n.to} {...n} />)}
              <li>
                <button type="button" onClick={() => window.dispatchEvent(new Event("mz:cookie-preferences"))} className="text-ink/80 hover:text-bordeaux" data-testid="footer-cookie-preferences">
                  Cookie Preferences
                </button>
              </li>
            </Col>
          </div>
        </div>
        <div className="mt-24 overflow-hidden">
          <img src={mediaUrl(content.brand.logo)} alt="" aria-hidden="true" className="mx-auto w-full max-w-[1100px] opacity-[0.07]" loading="lazy" decoding="async" />
        </div>
        <Hairline className="mt-10" />
        <div className="flex flex-col gap-3 py-8 text-xs tracking-[0.12em] text-stone sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Maison Zair. All rights reserved.</p>
          <p>The Ichthys · Pièce Unique</p>
        </div>
      </div>
    </footer>
  );
}
