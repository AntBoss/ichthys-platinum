import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE, NAV_LEFT, NAV_RIGHT, mediaUrl } from "@/lib/site";
import { useContent } from "@/lib/content";

const linkCls = ({ isActive }) =>
  `relative py-2 text-[0.68rem] uppercase tracking-[0.28em] transition-colors duration-500 hover:text-bordeaux after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:bg-bordeaux after:origin-left after:transition-transform after:duration-700 ${
    isActive ? "text-bordeaux after:scale-x-100" : "text-ink after:scale-x-0 hover:after:scale-x-100"
  }`;

const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-");

function MobileMenu({ open, onClose }) {
  const items = [{ to: "/", label: "Home" }, ...NAV_LEFT, ...NAV_RIGHT];
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          data-testid="mobile-menu"
          className="fixed inset-0 z-40 bg-ivory pt-28 lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <nav aria-label="Mobile" className="shell flex flex-col">
            {items.map((it, i) => (
              <motion.div key={it.to} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.06, duration: 0.8, ease: EASE }} className="border-b border-hairline">
                <NavLink to={it.to} onClick={onClose} data-testid={`mobile-nav-${slug(it.label)}`} className={({ isActive }) => `flex items-baseline justify-between py-5 font-display text-3xl ${isActive ? "text-bordeaux" : "text-ink"}`}>
                  {it.label}
                  <span className="font-sans text-[0.65rem] tracking-[0.3em] text-stone">0{i + 1}</span>
                </NavLink>
              </motion.div>
            ))}
            <p className="mt-10 eyebrow">Pièce Unique</p>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function HeaderFish({ path }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.img
        key={path}
        src="/ornaments/single-fish.webp"
        alt=""
        draggable="false"
        className="absolute inset-y-0 left-0 my-auto w-[150px] lg:w-[200px]"
        initial={{ x: "-220px", y: 0, opacity: 0 }}
        animate={{ x: ["-220px", "20vw", "50vw", "80vw", "105vw"], y: [0, -4, 3, -3, 0], opacity: [0, 0.75, 0.75, 0.75, 0] }}
        transition={{ delay: 0.6, duration: 8, ease: "easeInOut", times: [0, 0.2, 0.5, 0.8, 1] }}
        data-testid="header-fish"
      />
    </div>
  );
}

export function Header() {
  const { content } = useContent();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    return undefined;
  }, [open]);

  return (
    <>
      <header
        data-testid="site-header"
        className={`fixed inset-x-0 top-0 z-50 border-t-2 border-bordeaux transition-[background-color,border-color] duration-700 ${
          scrolled || open ? "bg-ivory/90 backdrop-blur-md border-b border-b-hairline/70" : "bg-transparent border-b border-b-transparent"
        }`}
      >
        <HeaderFish path={pathname} />
        <div className="shell relative grid h-[72px] grid-cols-[1fr_auto_1fr] items-center lg:h-[84px]">
          <nav aria-label="Primary left" className="hidden items-center gap-9 lg:flex">
            {NAV_LEFT.map((it) => (
              <NavLink key={it.to} to={it.to} className={linkCls} data-testid={`nav-${slug(it.label)}`}>{it.label}</NavLink>
            ))}
          </nav>
          <button
            type="button"
            className="justify-self-start text-[0.68rem] uppercase tracking-[0.28em] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            data-testid="mobile-menu-toggle"
          >
            {open ? "Close" : "Menu"}
          </button>
          <Link to="/" aria-label="Maison Zair — Home" data-testid="header-logo" className="block px-4">
            <img src={mediaUrl(content.brand.logo)} alt="Zair" className="h-[18px] w-auto lg:h-[22px]" width="81" height="22" fetchpriority="high" />
          </Link>
          <nav aria-label="Primary right" className="hidden items-center justify-end gap-9 lg:flex">
            {NAV_RIGHT.map((it) => (
              <NavLink key={it.to} to={it.to} className={linkCls} data-testid={`nav-${slug(it.label)}`}>{it.label}</NavLink>
            ))}
          </nav>
          <Link to="/contact" className="justify-self-end text-[0.68rem] uppercase tracking-[0.28em] text-bordeaux lg:hidden" data-testid="mobile-enquire-link">Enquire</Link>
        </div>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
