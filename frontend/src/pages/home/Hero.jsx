import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EASE, mediaUrl } from "@/lib/site";
import { MaskLine } from "@/components/Motion";

export function Hero({ c, product }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const wordY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 50, damping: 18 });
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 50, damping: 18 });

  const onMove = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section ref={ref} onPointerMove={onMove} className="relative flex min-h-[100svh] flex-col overflow-hidden pt-[96px] lg:pt-[110px]" data-testid="home-hero">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[44%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white blur-[90px]" />
      <div className="shell relative flex items-center justify-between gap-6 text-[0.68rem] uppercase tracking-[0.32em]">
        <MaskLine delay={0.1}><span className="text-bordeaux">Maison Zair</span></MaskLine>
        <MaskLine delay={0.2}><span className="text-stone">N° 01 / 01</span></MaskLine>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center py-10" style={{ perspective: 1200 }}>
        <motion.h1 style={{ y: wordY }} className="pointer-events-none relative z-20 w-full select-none text-center font-display font-light leading-[0.82] text-ink">
          <MaskLine delay={0.35} className="text-[clamp(1.6rem,4.2vw,3.6rem)] italic tracking-[0.02em] text-bordeaux">The</MaskLine>
          <MaskLine delay={0.5} className="text-[clamp(4.6rem,20vw,19rem)] tracking-[-0.02em]">Ichthys</MaskLine>
          <span className="sr-only"> — {product.edition}, by Maison Zair</span>
        </motion.h1>

        <div className="pointer-events-none relative z-10 mt-8 flex justify-center sm:absolute sm:inset-0 sm:mt-0 sm:items-center">
        <motion.div
          className="relative w-[min(62vw,300px)] sm:w-[min(27vw,360px)] sm:translate-y-[8%]"
          style={{ y: imgY, rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
        >
          <div className="marquise aspect-[3/4] w-full bg-porcelain">
            <motion.div
              initial={reduce ? false : { clipPath: "inset(50% 0% 50% 0%)", scale: 1.12 }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
              transition={{ duration: 2, ease: EASE, delay: 0.9 }}
              className="h-full w-full"
            >
              <img
                src={mediaUrl(c.heroImage)}
                alt={c.heroImageAlt}
                fetchpriority="high"
                decoding="async"
                className="h-full w-full scale-[1.3] object-cover mix-blend-multiply"
                data-testid="hero-image"
              />
            </motion.div>
          </div>
          <svg aria-hidden="true" viewBox="0 0 100 133" preserveAspectRatio="none" className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] overflow-visible">
            <motion.path
              d="M50,0 C86,26.6 100,47.9 100,66.5 C100,85.1 86,106.4 50,133 C14,106.4 0,85.1 0,66.5 C0,47.9 14,26.6 50,0 Z"
              fill="none"
              stroke="#651C32"
              strokeOpacity="0.45"
              strokeWidth="0.35"
              vectorEffect="non-scaling-stroke"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.6, ease: EASE, delay: 1.1 }}
            />
          </svg>
        </motion.div>
        </div>
      </div>

      <div className="shell relative z-20 grid gap-8 pb-10 sm:grid-cols-[1fr_auto] sm:items-end lg:pb-14">
        <div>
          <MaskLine delay={1.3}><p className="eyebrow mb-3">{product.edition}</p></MaskLine>
          <MaskLine delay={1.45}><p className="font-display text-xl italic text-ink sm:text-2xl">{c.tagline}</p></MaskLine>
        </div>
        <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 1, ease: EASE }} className="flex flex-col items-start gap-4 sm:items-end">
          <Link to="/the-ichthys" className="link-line" data-testid="hero-discover-cta">
            Discover the Creation <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} />
          </Link>
          <span className="text-[0.62rem] uppercase tracking-[0.24em] text-stone">{c.heroImageKind}</span>
        </motion.div>
      </div>
    </section>
  );
}
