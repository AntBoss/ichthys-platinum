import { useEffect, useState } from "react";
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

// A few engraved fish slip out of the box as the lid lifts, each on its own unhurried path.
const rnd = (a, b) => a + Math.random() * (b - a);
function BoxFish({ onDone }) {
  const [fish] = useState(() => Array.from({ length: 3 + Math.floor(Math.random() * 2) }, (_, i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const dx = dir * rnd(260, 480);
    const dy = -rnd(150, 380);
    return { dir, w: rnd(54, 84), delay: 0.55 + i * rnd(0.18, 0.35), dur: rnd(3.2, 4.6), x: [0, dx * 0.25, dx * 0.6, dx], y: [0, dy * 0.45 + rnd(-20, 20), dy * 0.8, dy], r: [dir * rnd(-25, -10), dir * rnd(-12, 4), dir * rnd(-8, 8), dir * rnd(-14, 6)] };
  }));
  useEffect(() => {
    const t = setTimeout(onDone, 6500);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="pointer-events-none absolute left-1/2 top-[48%] z-10" aria-hidden="true" data-testid="box-fish">
      {fish.map((f, i) => (
        <motion.img
          key={i}
          src="/ornaments/fish-solo.webp"
          alt=""
          className="absolute max-w-none select-none"
          style={{ width: f.w, left: -f.w / 2, scaleX: f.dir, filter: "drop-shadow(0 0 1.5px rgba(250,248,244,0.95)) drop-shadow(0 0 4px rgba(250,248,244,0.6))" }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
          animate={{ opacity: [0, 0.85, 0.85, 0], x: f.x, y: f.y, rotate: f.r, scale: [0.4, 0.85, 1, 1.05] }}
          transition={{ duration: f.dur, delay: f.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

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

  const [schools, setSchools] = useState([]);
  const toggle = () => {
    const next = !tapClosed;
    setTapClosed(next);
    animate(shut, next ? 1 : 0, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
    if (!next) setSchools((s) => [...s.slice(-2), Date.now()]);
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
      <button type="button" onClick={toggle} aria-label={tapClosed ? "Open the presentation box" : "Close the presentation box"} className="relative block aspect-[4/5] w-full overflow-hidden bg-porcelain focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bordeaux cursor-pointer" data-testid="box-opening-toggle">
        <motion.img src={closedUrl} alt={CLOSED_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ scale: closedScale, filter: closedBlur }} data-testid="box-opening-closed" />
        <motion.img src={openUrl} alt={OPEN_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: openOpacity, scale: openScale }} data-testid="box-opening-open" />
        <TapHint key={tapClosed ? "open" : "close"} label={`${verb} to ${tapClosed ? "open" : "close"}`} />
      </button>
      {schools.map((id) => <BoxFish key={id} onDone={() => setSchools((s) => s.filter((x) => x !== id))} />)}
      <div className="mt-5 flex items-center gap-4 text-[0.66rem] uppercase tracking-[0.26em] text-stone" aria-hidden="true">
        <span>Closed</span>
        <span className="relative h-px flex-1 bg-ink/15"><motion.span className="absolute inset-y-0 left-0 bg-bordeaux" style={{ width: bar }} data-testid="box-opening-progress" /></span>
        <span>Open</span>
      </div>
    </div>
  );
}
