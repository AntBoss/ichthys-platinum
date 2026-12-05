import { useRef, useState } from "react";
import { launchMigrants } from "@/lib/escapedFish";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { mediaUrl } from "@/lib/site";
import { Frame } from "@/components/Media";

const OPEN_ALT = "The Maison Zair presentation box open, the bracelet resting on its burgundy velvet cushion beneath the inscription I couldn't help but wonder";
const CLOSED_ALT = "The Maison Zair presentation box closed, burgundy velvet with the Ichthys symbol on its lid";

// A soft ring that breathes outward to show the box can be tapped.
export const TapHint = ({ label, testId = "box-opening-hint" }) => (
  <motion.span className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-3" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} data-testid={testId}>
    <span className="relative flex h-10 w-10 items-center justify-center">
      <span className="box-tap-ring absolute inset-0 rounded-full border border-ivory/80" />
      <span className="box-tap-ring absolute inset-0 rounded-full border border-ivory/80 [animation-delay:1.2s]" />
      <span className="h-2 w-2 rounded-full bg-ivory/90" />
    </span>
    <span className="bg-ink/35 px-3 py-1 text-[0.66rem] uppercase tracking-[0.26em] text-ivory backdrop-blur-sm">{label}</span>
  </motion.span>
);

// Once the box is fully open, a small school appears around the pendant, swims up out of the box,
// then curves down the page to join the school circling ZAIR. Only once per page load.
const rnd = (a, b) => a + Math.random() * (b - a);
let released = false;
const makeMigrants = (r) => {
  const left = r.left + window.scrollX;
  const top = r.top + window.scrollY;
  return Array.from({ length: 4 + Math.floor(Math.random() * 4) }, () => {
    const ox = rnd(-0.11, 0.11);
    const side = (Math.sign(ox) || 1) * (Math.random() < 0.85 ? 1 : -1);
    return {
      x: left + r.width * (0.5 + ox),
      y: top + r.height * (0.57 + rnd(-0.07, 0.05)),
      heading: -Math.PI / 2 + side * rnd(0.3, 0.85),
      exit: { x: left + r.width * (0.5 + side * rnd(0.55, 1)), y: top - rnd(40, 180) },
      boxTop: top,
      w: r.width * rnd(0.09, 0.14),
      age: 0, reveal: rnd(0, 0.5), go: rnd(1.1, 2), speed: 0,
      cruise: rnd(0.85, 1.2), turn: rnd(1.9, 2.8), beat: rnd(0.85, 1.2),
      seed: rnd(0, 6.28), phase: rnd(0, 6.28),
      stage: "exit", blend: 0, joined: false, alpha: 0,
    };
  });
};

// The box rests closed; a tap opens it and a second tap closes it again.
export function BoxOpening({ open, closed }) {
  const reduce = useReducedMotion();
  const shut = useMotionValue(1);
  const p = useTransform(shut, (c) => 1 - c);
  const openOpacity = useTransform(p, [0, 1], [0, 1]);
  const openScale = useTransform(p, [0, 1], [1.05, 1]);
  const closedScale = useTransform(p, [0, 1], [1, 1.03]);
  const closedBlur = useTransform(p, (v) => `blur(${(v * 3).toFixed(2)}px)`);
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  const [tapClosed, setTapClosed] = useState(true);
  const [verb] = useState(() => (typeof window !== "undefined" && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ? "Click" : "Tap"));
  const openUrl = mediaUrl(open);
  const closedUrl = mediaUrl(closed);

  const boxRef = useRef(null);
  const toggle = () => {
    const next = !tapClosed;
    setTapClosed(next);
    const run = animate(shut, next ? 1 : 0, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
    if (!next && !released) {
      run.then(() => {
        if (released || shut.get() !== 0 || !boxRef.current) return;
        released = true;
        launchMigrants(makeMigrants(boxRef.current.getBoundingClientRect()));
      });
    }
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
    <div className="relative mx-auto w-full max-w-xl" data-testid="box-opening">
      <button ref={boxRef} type="button" onClick={toggle} aria-label={tapClosed ? "Open the presentation box" : "Close the presentation box"} className="relative block aspect-[4/5] w-full overflow-hidden bg-porcelain focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bordeaux cursor-pointer" data-testid="box-opening-toggle">
        <motion.img src={closedUrl} alt={CLOSED_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ scale: closedScale, filter: closedBlur }} data-testid="box-opening-closed" />
        <motion.img src={openUrl} alt={OPEN_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: openOpacity, scale: openScale }} data-testid="box-opening-open" />
        <TapHint key={tapClosed ? "open" : "close"} label={`${verb} to ${tapClosed ? "open" : "close"}`} />
      </button>
      <div className="mt-5 flex items-center gap-4 text-[0.66rem] uppercase tracking-[0.26em] text-stone" aria-hidden="true">
        <span>Closed</span>
        <span className="relative h-px flex-1 bg-ink/15"><motion.span className="absolute inset-y-0 left-0 bg-bordeaux" style={{ width: bar }} data-testid="box-opening-progress" /></span>
        <span>Open</span>
      </div>
    </div>
  );
}
