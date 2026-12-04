import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EASE, mediaUrl } from "@/lib/site";
import { MaskLine } from "@/components/Motion";

export function HeroBracelet({ c, product, tagline }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -70]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(useTransform(mx, [-0.5, 0.5], [14, -14]), { stiffness: 40, damping: 20 });
  const py = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 40, damping: 20 });

  const onMove = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section ref={ref} onPointerMove={onMove} className="relative overflow-hidden bg-[#F4EBEB] lg:h-[100svh] lg:min-h-[680px] lg:bg-ivory" data-testid="home-hero">
      <motion.div style={{ y: textY }} className="shell relative z-20 pb-10 pt-28 lg:absolute lg:inset-x-0 lg:top-[22%] lg:pb-0 lg:pt-0">
        <MaskLine delay={0.5}><p className="eyebrow">Maison Zair</p></MaskLine>
        <h1 className="mt-6 font-display font-light leading-[0.92] text-ink">
          <MaskLine delay={0.65} className="text-[clamp(3.2rem,7.4vw,7.6rem)]">{c.heroTitle}</MaskLine>
          <MaskLine delay={0.8} className="mt-2 text-[clamp(1.5rem,2.6vw,2.4rem)] italic text-bordeaux">{product.edition}</MaskLine>
        </h1>
      </motion.div>

      <div className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-[4/3] lg:absolute lg:inset-x-0 lg:bottom-0 lg:top-[86px] lg:aspect-auto">
        <motion.div className="absolute -inset-6" style={{ y, x: px, translateY: py }}>
          <motion.img
            src={mediaUrl(c.heroImage)}
            alt={c.heroImageAlt}
            fetchpriority="high"
            decoding="async"
            className="h-full w-full object-cover object-[60%_45%] lg:object-[58%_50%]"
            initial={reduce ? false : { scale: 1.14, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 2.6, ease: EASE, delay: 0.1 }}
            data-testid="hero-image"
          />
        </motion.div>
        {!reduce && (
          <motion.img
            src="/ornaments/single-fish.webp"
            alt=""
            aria-hidden="true"
            draggable="false"
            className="pointer-events-none absolute left-0 top-[2%] z-10 w-[38%] mix-blend-multiply sm:w-[26%] lg:top-[4%] lg:w-[17%]"
            initial={{ x: "-45vw", y: 0, opacity: 0 }}
            animate={{ x: ["-45vw", "10vw", "45vw", "80vw", "110vw"], y: [0, -14, 6, -10, 0], opacity: [0, 0.7, 0.7, 0.7, 0] }}
            transition={{ delay: 1.2, duration: 9, ease: "easeInOut", times: [0, 0.2, 0.5, 0.8, 1] }}
            data-testid="hero-fish"
          />
        )}
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 1.2, ease: EASE }}
        className="shell relative z-20 flex flex-col items-start gap-6 py-10 lg:absolute lg:inset-x-0 lg:bottom-12 lg:flex-row lg:items-end lg:justify-between lg:py-0"
      >
        <span aria-hidden="true" />
        <div className="flex flex-col items-start gap-5 lg:items-end">
          <p className="max-w-xs font-display text-xl italic text-ink lg:text-right">{tagline}</p>
          <Link to="/the-ichthys" className="link-line" data-testid="hero-discover-cta">
            Discover the Creation <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} />
          </Link>
        </div>
      </motion.div>

      <motion.span
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 z-20 hidden h-16 w-px origin-top bg-bordeaux/60 lg:block"
        initial={reduce ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 2.2, duration: 1.4, ease: EASE }}
      />
    </section>
  );
}
