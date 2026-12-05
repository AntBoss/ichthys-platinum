import { Link, useLocation } from "react-router-dom";
import { useContent } from "@/lib/content";
import { NAV_RIGHT, mediaUrl } from "@/lib/site";
import { Hairline } from "@/components/Motion";
import { FooterSchool } from "@/components/FooterSchool";

const legal = [
  { to: "/terms-of-service", label: "Terms of Service" },
  { to: "/cookie-policy", label: "Cookie Policy", onClick: () => window.dispatchEvent(new Event("mz:cookie-preferences")) },
];

function Col({ title, children }) {
  return (
    <div>
      <p className="eyebrow mb-6">{title}</p>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}

const Item = ({ to, label, onClick }) => (
  <li>
    <Link to={to} onClick={onClick} className="text-ink/80 transition-colors duration-500 hover:text-bordeaux" data-testid={`footer-link-${to.replace(/\//g, "") || "home"}`}>{label}</Link>
  </li>
);

export function Footer() {
  const { content } = useContent();
  const email = content.contact.email;
  const showLinks = useLocation().pathname !== "/";
  return (
    <footer className="relative isolate overflow-x-clip bg-porcelain pt-12 sm:pt-14" data-testid="site-footer">
      <div className="absolute inset-x-0 top-0 h-px bg-bordeaux/60" />
      <div className="shell">
        {showLinks && (
          <div className="flex justify-center gap-16 sm:gap-32 lg:gap-40" data-testid="footer-links">
          <Col title="The Maison">
            {NAV_RIGHT.map((n) => <Item key={n.to} {...n} />)}
            {email && !email.startsWith("[") && (
              <li><a href={`mailto:${email}`} className="text-ink/80 hover:text-bordeaux" data-testid="footer-email">{email}</a></li>
            )}
          </Col>
          <Col title="Legal">
            {legal.map((n) => <Item key={n.to} {...n} />)}
          </Col>
          </div>
        )}
        <div className={showLinks ? "-mt-4 sm:-mt-12" : "-mt-16 sm:-mt-36"}>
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
