import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";

const INK = "#8A6E55";
// Slow emergence, then a smooth, continuous acceleration (never a sudden change).
const SWIM_EASE = [0.45, 0.05, 0.8, 0.55];

// Delicate current lines: each appears once the fish reaches it, lingers, then dissolves.
const PATHS = [
  ["M2,15 C28,7 50,21 80,13 S138,5 178,13", "M36,23 C62,18 88,27 122,21 S160,17 176,20"],
  ["M2,12 C34,18 60,6 96,12 S150,20 178,10", "M20,21 C48,26 70,17 104,22"],
  ["M4,18 C30,10 58,10 86,17 S140,24 176,15", "M50,8 C76,4 104,11 136,7"],
];
const CURRENTS = [
  { at: 0.1, top: "18%", w: 150, p: 0 },
  { at: 0.25, top: "56%", w: 190, p: 1 },
  { at: 0.4, top: "26%", w: 165, p: 2 },
  { at: 0.55, top: "60%", w: 210, p: 0 },
  { at: 0.7, top: "22%", w: 170, p: 1 },
  { at: 0.86, top: "54%", w: 185, p: 2 },
];

function Current({ c, show, rtl }) {
  const at = rtl ? 1 - c.at : c.at;
  const drift = rtl ? -1 : 1;
  return (
    <motion.svg
      viewBox="0 0 180 30"
      preserveAspectRatio="none"
      className="absolute h-[22px]"
      style={{ left: `calc(${at * 100}% - ${c.w * 0.55}px)`, top: c.top, width: c.w, scaleX: drift }}
      initial={{ opacity: 0, x: 0 }}
      animate={show ? { opacity: [0, 0.6, 0.6, 0], x: [0, 4 * drift, 9 * drift, 14 * drift] } : { opacity: 0 }}
      transition={{ duration: 5.6, times: [0, 0.28, 0.62, 1], ease: "easeInOut" }}
    >
      {PATHS[c.p].map((d, i) => (
        <motion.path
          key={i}
          d={d}
          fill="none"
          stroke={INK}
          strokeWidth="0.7"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: show ? 1 : 0 }}
          transition={{ duration: 2.6, delay: i * 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      ))}
    </motion.svg>
  );
}

function Swim({ vw, rtl }) {
  const fishW = vw < 1024 ? 92 : 118;
  const p = useMotionValue(0);
  const x = useTransform(p, (v) => (rtl ? vw - v * (vw + fishW * 2) : -fishW + v * (vw + fishW * 2)));
  const opacity = useTransform(p, [0, 0.07, 0.9, 1], [0, 0.85, 0.85, 0]);
  const [shown, setShown] = useState(() => CURRENTS.map(() => false));
  // Distance the fish's head has travelled into the header, whichever way it swims.
  const reached = (c) => (rtl ? vw - x.get() : x.get() + fishW) >= c.at * vw;

  useMotionValueEvent(p, "change", () => {
    if (CURRENTS.some((c, i) => !shown[i] && reached(c))) setShown(CURRENTS.map(reached));
  });

  useEffect(() => {
    const ctl = animate(p, 1, { delay: 0.5, duration: Math.min(12, Math.max(8, 7 + vw / 300)), ease: SWIM_EASE });
    return () => ctl.stop();
  }, [p, vw]);

  return (
    <>
      {CURRENTS.map((c, i) => <Current key={i} c={c} show={shown[i]} rtl={rtl} />)}
      <motion.div className="absolute inset-y-0 left-0 flex items-center" style={{ x, opacity, width: fishW, scaleX: rtl ? -1 : 1 }}>
        <motion.img
          src="/ornaments/fish-solo.webp"
          alt=""
          draggable="false"
          className="block w-full"
          animate={{ y: [0, -2.5, 0, 2, 0], rotate: [0, -1.6, 0, 1.2, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          data-testid="header-fish"
          data-direction={rtl ? "rtl" : "ltr"}
        />
      </motion.div>
    </>
  );
}

// Alternates direction with each new page visited (idempotent per path, safe under StrictMode).
let lastPath = null;
let rightToLeft = true;
const directionFor = (path) => {
  if (path !== lastPath) {
    lastPath = path;
    rightToLeft = !rightToLeft;
  }
  return rightToLeft;
};

export function HeaderFish({ path }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [vw, setVw] = useState(0);
  const [rtl] = useState(() => directionFor(path));
  useEffect(() => {
    setVw(ref.current?.offsetWidth || window.innerWidth);
  }, []);
  if (reduce) return null;
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" data-testid="header-fish-layer">
      {vw > 0 && <Swim vw={vw} rtl={rtl} />}
    </div>
  );
}
