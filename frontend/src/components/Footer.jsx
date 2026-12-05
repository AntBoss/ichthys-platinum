import { Link } from "react-router-dom";
import { useContent } from "@/lib/content";
import { NAV_RIGHT, mediaUrl } from "@/lib/site";
import { Hairline } from "@/components/Motion";
import { FooterSchool } from "@/components/FooterSchool";

const legal = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms-of-service", label: "Terms of Service" },
  { to: "/cookie-policy", label: "Cookie Policy" },
];

function Col({ title, children, right = false }) {
  return (
    <div className={right ? "flex flex-col items-end text-right" : ""}>
      <p className="eyebrow mb-6">{title}</p>
      <ul className={`space-y-3 text-sm ${right ? "flex flex-col items-end" : ""}`}>{children}</ul>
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
    <footer className="relative isolate overflow-x-clip bg-porcelain pt-12 sm:pt-14" data-testid="site-footer">
      <div className="absolute inset-x-0 top-0 h-px bg-bordeaux/60" />
      <div className="shell">
        <div className="flex justify-between gap-12">
          <Col title="The Maison">
            {NAV_RIGHT.map((n) => <Item key={n.to} {...n} />)}
            {email && !email.startsWith("[") && (
              <li><a href={`mailto:${email}`} className="text-ink/80 hover:text-bordeaux" data-testid="footer-email">{email}</a></li>
            )}
          </Col>
          <Col title="Legal" right>
            {legal.map((n) => <Item key={n.to} {...n} />)}
            <li>
              <button type="button" onClick={() => window.dispatchEvent(new Event("mz:cookie-preferences"))} className="text-right text-ink/80 hover:text-bordeaux" data-testid="footer-cookie-preferences">
                Cookie Preferences
              </button>
            </li>
          </Col>
        </div>
        <div className="-mt-4 sm:-mt-12">
          <FooterSchool logoSrc={mediaUrl(content.brand.logo)} />
        </div>
        <Hairline className="mt-2" />
        <div className="flex flex-col gap-3 py-8 text-xs tracking-[0.12em] text-stone sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Maison Zair. All rights reserved.</p>
          <p>The Ichthys · Pièce Unique</p>
        </div>
      </div>
    </footer>
  );
}
