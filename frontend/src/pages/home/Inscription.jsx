import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Reveal, MaskLine } from "@/components/Motion";
import { TapHint } from "@/pages/home/BoxOpening";

const SIDE = "https://customer-assets-eiarnc6j.emergentagent.net/job_ichthys-platinum--39qb730y/artifacts/a93d337edfabfd2b_Gemini_Generated_Image.jpeg";
const CLOSE = "https://customer-assets-eiarnc6j.emergentagent.net/job_ichthys-platinum--39qb730y/artifacts/75303cc5a6a0fce1_ChatGPT%20Image%20Dec%205%2C%202026%2C%2010_34_42%20AM.png";
// The girdle of the principal marquise in the side-profile photograph.
const GIRDLE = "59.5% 45%";
const face = "absolute inset-0 h-full w-full object-cover";
const band = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

// The words appear one letter at a time, each struck with a brief glow, as though a laser were writing them.
function Inscribed({ text }) {
  const reduce = useReducedMotion();
  if (reduce) return <span className="text-bordeaux">{text}</span>;
  return (
    <motion.span className="text-bordeaux" aria-label={text} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.6 }} transition={{ staggerChildren: 0.085, delayChildren: 0.5 }} data-testid="inscription-words">
      {text.split(" ").map((word, w, words) => (
        <span key={w} className="whitespace-nowrap">
          {[...word].map((ch, i) => (
            <motion.span key={i} aria-hidden="true" className="inline-block" variants={{ hidden: { opacity: 0, filter: "blur(3px)" }, shown: { opacity: 1, filter: "blur(0px)", textShadow: ["0 0 0px rgba(255,214,214,0)", "0 0 10px rgba(201,90,110,0.9)", "0 0 0px rgba(255,214,214,0)"] } }} transition={{ duration: 0.9, ease: "easeOut" }}>
              {ch}
            </motion.span>
          ))}
          {w < words.length - 1 && " "}
        </span>
      ))}
    </motion.span>
  );
}

// A jeweller's loupe: the side profile is magnified into the girdle until the inscription resolves out of the blur.
function Loupe() {
  const reduce = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);
  const [verb] = useState(() => (typeof window !== "undefined" && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ? "Click" : "Tap"));
  const p = useMotionValue(0);
  const sideScale = useTransform(p, (v) => 1 + 9 * v * v);
  const sideBlur = useTransform(p, (v) => `blur(${(band(v, 0.35, 0.75) * 10).toFixed(2)}px)`);
  const sideOpacity = useTransform(p, (v) => 1 - band(v, 0.5, 0.82));
  const closeOpacity = useTransform(p, (v) => band(v, 0.48, 0.85));
  const closeScale = useMotionValue(1.6);
  // The close-up settles from 1.6 to 1 on the way in; on the way out it only ever shrinks.
  // Each run starts from the scale on screen, so reversing mid-way never jumps.
  const run = useRef({ out: false, p0: 0, s0: 1.6 });
  useEffect(() => {
    return p.on("change", (v) => {
      const { out, p0, s0 } = run.current;
      const base = out ? 1 - 0.15 * (1 - band(v, 0.45, 1)) : 1.6 - 0.6 * band(v, 0.45, 1);
      const at = out ? 1 - 0.15 * (1 - band(p0, 0.45, 1)) : 1.6 - 0.6 * band(p0, 0.45, 1);
      const left = out ? (p0 > 0 ? v / p0 : 0) : p0 < 1 ? (1 - v) / (1 - p0) : 0;
      closeScale.set(base + (s0 - at) * Math.min(1, Math.max(0, left)));
    });
  }, [p, closeScale]);
  const closeBlur = useTransform(p, (v) => `blur(${((1 - band(v, 0.55, 1)) * 12).toFixed(2)}px)`);
  const lens = useTransform(p, (v) => Math.sin(Math.PI * v) * 0.95);
  const toggle = () => {
    const next = !zoomed;
    setZoomed(next);
    // While the close-up is still hidden, a run starts on its usual curve.
    const p0 = p.get();
    run.current = { out: !next, p0, s0: !next || p0 > 0.45 ? closeScale.get() : 1.6 };
    if (next && p0 <= 0.45) closeScale.set(1.6);
    animate(p, next ? 1 : 0, reduce ? { duration: 0 } : next ? { duration: 2.4, ease: [0.65, 0, 0.35, 1] } : { duration: 2.4, ease: [0.3, 0, 0.3, 1] });
  };
  return (
    <button type="button" onClick={toggle} aria-label={zoomed ? "Step back from the inscription" : "Magnify the girdle of the principal marquise"} className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-porcelain focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bordeaux" data-testid="loupe-toggle">
      <motion.img src={SIDE} alt="Side profile of The Ichthys: the principal marquise in its platinum prongs above a row of pavé" loading="lazy" decoding="async" className={face} style={{ scale: sideScale, filter: sideBlur, opacity: sideOpacity, transformOrigin: GIRDLE }} data-testid="loupe-side" />
      <motion.img src={CLOSE} alt="The girdle of the principal marquise under magnification, laser-inscribed I LOVE YOU MUNCHKIN" loading="lazy" decoding="async" className={face} style={{ scale: closeScale, filter: closeBlur, opacity: closeOpacity }} data-testid="loupe-inscription" />
      <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity: lens, background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 30%, rgba(26,14,16,0.35) 52%, rgba(26,14,16,0.88) 72%)" }} />
      <motion.span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ivory/40" style={{ opacity: lens }} />
      <TapHint key={zoomed ? "out" : "in"} label={`${verb} to ${zoomed ? "step back" : "magnify"}`} testId="loupe-hint" />
    </button>
  );
}

export function Inscription() {
  return (
    <section className="relative isolate overflow-x-clip pb-28 lg:pb-40" data-testid="home-inscription">
      <div className="shell">
        <Reveal className="mx-auto max-w-3xl">
          <Loupe />
        </Reveal>
        <div className="mx-auto mt-16 max-w-xl text-center">
          <Reveal><p className="eyebrow mb-8">The Inscription</p></Reveal>
          <h2 className="font-display text-[clamp(2.2rem,4.6vw,4rem)] font-light leading-tight" data-testid="inscription-heading">
            <MaskLine inView>More Than Meets <span className="italic text-bordeaux">the Eye</span></MaskLine>
          </h2>
          <Reveal delay={0.15}>
            <p className="body-copy mt-8" data-testid="inscription-text">
              The principal marquise diamond was sent directly to the International Gemological Institute (IGI) in New York City to have four words permanently inscribed upon its girdle: <Inscribed text="I LOVE YOU MUNCHKIN." />
            </p>
            <p className="body-copy mt-6">
              Invisible to the naked eye, yet forever etched into the diamond itself, the inscription carries a message intended for her alone. Should there ever come a moment of doubt, she need only look down at her wrist to know.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
