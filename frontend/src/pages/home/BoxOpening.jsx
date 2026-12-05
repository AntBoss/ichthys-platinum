import { useEffect, useState } from "react";
import { releaseFish } from "@/lib/escapedFish";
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

// A small school waits around the pendant and swims out of the box the first time it is opened after the page loads.
const rnd = (a, b) => a + Math.random() * (b - a);
const PENDANT = { x: 50, y: 57 };
let school = null;
let schoolSwum = false;
const makeSchool = () => Array.from({ length: 4 + Math.floor(Math.random() * 4) }, () => {
  const ox = rnd(-11, 11);
  const dir = ox === 0 ? 1 : Math.sign(ox) * (Math.random() < 0.85 ? 1 : -1);
  const dx = dir * rnd(200, 480);
  const dy = -Math.abs(dx) * rnd(0.45, 0.95);
  const wig = rnd(10, 30) * (Math.random() < 0.5 ? -1 : 1);
  const ang = (dir > 0 ? Math.atan2(dy, dx) : Math.atan2(-dy, -dx)) * (180 / Math.PI);
  return {
    left: PENDANT.x + ox, top: PENDANT.y + rnd(-7, 5), w: rnd(9, 14), dir,
    x: [0, dx * rnd(0.12, 0.2) + wig, dx * rnd(0.4, 0.5) - wig * 0.6, dx * rnd(0.7, 0.8) + wig * 0.4, dx],
    y: [0, dy * rnd(0.1, 0.2), dy * rnd(0.4, 0.55), dy * rnd(0.72, 0.85), dy],
    rotate: [ang * rnd(0.2, 0.5), ang + wig * 0.4, ang - wig * 0.3, ang + wig * 0.2, ang],
    delay: rnd(0, 0.9), dur: rnd(3.6, 5.8), beat: rnd(0.55, 0.85),
  };
});

function BoxFish({ onDone }) {
  const [fish] = useState(() => school);
  useEffect(() => {
    let released = false;
    const free = () => { if (!released) { released = true; releaseFish(fish.length); } };
    const t = setTimeout(() => { free(); onDone(); }, 7500);
    return () => { clearTimeout(t); free(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 aspect-[4/5]" aria-hidden="true" data-testid="box-fish">
      {fish.map((f, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: `${f.left}%`, top: `${f.top}%`, width: `${f.w}%`, marginLeft: `-${f.w / 2}%`, marginTop: `-${f.w * 0.11}%` }}
          initial={{ x: 0, y: 0, rotate: f.rotate[0], opacity: 1 }}
          animate={{ x: f.x, y: f.y, rotate: f.rotate, opacity: [1, 1, 1, 1, 0] }}
          transition={{ duration: f.dur, delay: f.delay, ease: [0.42, 0, 0.4, 1], times: [0, 0.22, 0.5, 0.78, 1] }}
        >
          <span className="fish-swim block" style={{ animationDuration: `${f.beat}s`, animationDelay: `-${f.beat * Math.random()}s` }}>
            <img src="/ornaments/fish-solo-filled.webp" alt="" draggable="false" className={`block w-full max-w-none select-none ${f.dir < 0 ? "-scale-x-100" : ""}`} />
          </span>
        </motion.div>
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

  const [swimming, setSwimming] = useState(false);
  const toggle = () => {
    const next = !tapClosed;
    setTapClosed(next);
    animate(shut, next ? 1 : 0, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
    if (!next && !schoolSwum) {
      schoolSwum = true;
      school = makeSchool();
      setSwimming(true);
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
      <button type="button" onClick={toggle} aria-label={tapClosed ? "Open the presentation box" : "Close the presentation box"} className="relative block aspect-[4/5] w-full overflow-hidden bg-porcelain focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bordeaux cursor-pointer" data-testid="box-opening-toggle">
        <motion.img src={closedUrl} alt={CLOSED_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ scale: closedScale, filter: closedBlur }} data-testid="box-opening-closed" />
        <motion.img src={openUrl} alt={OPEN_ALT} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: openOpacity, scale: openScale }} data-testid="box-opening-open" />
        <TapHint key={tapClosed ? "open" : "close"} label={`${verb} to ${tapClosed ? "open" : "close"}`} />
      </button>
      {swimming && <BoxFish onDone={() => setSwimming(false)} />}
      <div className="mt-5 flex items-center gap-4 text-[0.66rem] uppercase tracking-[0.26em] text-stone" aria-hidden="true">
        <span>Closed</span>
        <span className="relative h-px flex-1 bg-ink/15"><motion.span className="absolute inset-y-0 left-0 bg-bordeaux" style={{ width: bar }} data-testid="box-opening-progress" /></span>
        <span>Open</span>
      </div>
    </div>
  );
}
