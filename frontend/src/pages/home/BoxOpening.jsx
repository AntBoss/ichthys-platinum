import { useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { mediaUrl } from "@/lib/site";
import { Frame } from "@/components/Media";

const OPEN_ALT = "The Maison Zair presentation box open, the bracelet resting on its burgundy velvet cushion beneath the inscription I couldn't help but wonder";
const CLOSED_ALT = "The Maison Zair presentation box closed, burgundy velvet with the Ichthys symbol on its lid";

// A soft ring that breathes outward to show the box can be tapped.
const TapHint = ({ label }) => (
  <motion.span className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} data-testid="box-opening-hint">
    <span className="relative flex h-10 w-10 items-center justify-center">
      <span className="box-tap-ring absolute inset-0 rounded-full border border-ivory/80" />
      <span className="box-tap-ring absolute inset-0 rounded-full border border-ivory/80 [animation-delay:1.2s]" />
      <span className="h-2 w-2 rounded-full bg-ivory/90" />
    </span>
    <span className="bg-ink/35 px-3 py-1 text-[0.66rem] uppercase tracking-[0.26em] text-ivory backdrop-blur-sm">{label}</span>
  </motion.span>
);

// Scrolling slowly opens the box; once open, a tap closes it and a second tap opens it again.
export function BoxOpening({ open, closed }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scrollOpen = useSpring(useTransform(scrollYProgress, [0.18, 0.46], [0, 1], { clamp: true }), { stiffness: 60, damping: 24, mass: 0.6 });
  const shut = useMotionValue(0);
  const p = useTransform([scrollOpen, shut], ([s, c]) => Math.min(s, 1 - c));
  const openOpacity = useTransform(p, [0, 1], [0, 1]);
  const openScale = useTransform(p, [0, 1], [1.05, 1]);
  const closedScale = useTransform(p, [0, 1], [1, 1.03]);
  const closedBlur = useTransform(p, (v) => `blur(${(v * 3).toFixed(2)}px)`);
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  const [opened, setOpened] = useState(false);
  const [tapClosed, setTapClosed] = useState(false);
  const openUrl = mediaUrl(open);
  const closedUrl = mediaUrl(closed);

  useMotionValueEvent(scrollOpen, "change", (v) => {
    setOpened(v > 0.92);
    if (v < 0.4 && shut.get() > 0) { shut.set(0); setTapClosed(false); }
  });

  const toggle = () => {
    if (!opened) return;
    const next = !tapClosed;
    setTapClosed(next);
    animate(shut, next ? 1 : 0, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
  };

  if (reduce || !openUrl || !closedUrl) {
    return (
      <div className="grid grid-cols-5 items-end gap-3 sm:gap-5 lg:items-start" data-testid="box-opening-static">
        <Frame src={open} alt={OPEN_ALT} label="The presentation box, lid open" ratio="aspect-[4/5]" className="col-span-3" />
        <Frame src={closed} alt={CLOSED_ALT} label="The presentation box, closed" ratio="aspect-[4/5]" className="col-span-2 lg:mt-40" />
      </div>
    );
  }

  return (
    <div ref={ref} className="mx-auto w-full max-w-xl" data-testid="box-opening">
      <button type="button" onClick={toggle} disabled={!opened} aria-label={tapClosed ? "Open the presentation box" : "Close the presentation box"} className="relative block aspect-[4/5] w-full overflow-hidden bg-porcelain focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bordeaux enabled:cursor-pointer disabled:cursor-default" data-testid="box-opening-toggle">
        <motion.img src={closedUrl} alt={CLOSED_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ scale: closedScale, filter: closedBlur }} data-testid="box-opening-closed" />
        <motion.img src={openUrl} alt={OPEN_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: openOpacity, scale: openScale }} data-testid="box-opening-open" />
        {opened && <TapHint key={tapClosed ? "open" : "close"} label={tapClosed ? "Tap to open" : "Tap to close"} />}
      </button>
      <div className="mt-5 flex items-center gap-4 text-[0.66rem] uppercase tracking-[0.26em] text-stone" aria-hidden="true">
        <span>Closed</span>
        <span className="relative h-px flex-1 bg-ink/15"><motion.span className="absolute inset-y-0 left-0 bg-bordeaux" style={{ width: bar }} data-testid="box-opening-progress" /></span>
        <span>Open</span>
      </div>
    </div>
  );
}
