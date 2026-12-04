import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";

const INK = "#8A6E55";
const FISH_SRC = "/ornaments/fish-solo.webp";
// Slow emergence, then a smooth, continuous acceleration (never a sudden change).
const SWIM_EASE = [0.45, 0.05, 0.8, 0.55];

/* ---------- Water currents: independent lines that emerge, flow and dissolve ---------- */

// Deterministic pseudo-random so every visit is choreographed, never chaotic.
const rand = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

// A gentle wave as a smooth cubic path (Catmull-Rom → Bézier). Same command structure
// for every variant, so the curve can morph fluidly between keyframes.
function wave(w, amp, k, ph) {
  const pts = Array.from({ length: 7 }, (_, i) => [(i * w) / 6, 15 + amp * Math.sin((k * i * Math.PI * 2) / 6 + ph)]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

const CURRENTS = (() => {
  const r = rand(7);
  const spots = [0.06, 0.15, 0.22, 0.31, 0.4, 0.47, 0.56, 0.64, 0.72, 0.8, 0.88, 0.95];
  return spots.map((at) => {
    const w = 110 + r() * 140;
    const k = 0.7 + r() * 0.8;
    const ph = r() * Math.PI * 2;
    const a = 2.5 + r() * 3.5;
    return {
      at,
      w,
      top: `${10 + r() * 66}%`,
      lag: 0.15 + r() * 0.9,
      dur: 4.8 + r() * 2.6,
      drift: 10 + r() * 22,
      peak: 0.38 + r() * 0.24,
      d: [wave(w, a * 0.35, k, ph), wave(w, a, k, ph + 0.9), wave(w, a * 0.7, k * 1.1, ph + 1.9), wave(w, a * 0.3, k, ph + 2.6)],
    };
  });
})();

function Current({ c, show, rtl }) {
  const at = rtl ? 1 - c.at : c.at;
  const dir = rtl ? -1 : 1;
  const t = { duration: c.dur, delay: c.lag, ease: "easeInOut", times: [0, 0.32, 0.68, 1] };
  return (
    <motion.svg
      viewBox={`0 0 ${c.w.toFixed(0)} 30`}
      className="absolute h-[30px] overflow-visible"
      style={{ left: `calc(${at * 100}% - ${c.w / 2}px)`, top: c.top, width: c.w, scaleX: dir, marginTop: -15 }}
      initial={{ x: 0 }}
      animate={show ? { x: [0, c.drift * dir] } : undefined}
      transition={{ duration: c.dur + c.lag, ease: "easeOut" }}
    >
      {show && (
        <motion.path
          fill="none"
          stroke={INK}
          strokeWidth="0.7"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ d: c.d[0], pathLength: 0, pathOffset: 0, opacity: 0 }}
          animate={{
            d: c.d,
            pathLength: [0, 0.62, 0.5, 0.08],
            pathOffset: [0, 0.06, 0.36, 0.92],
            opacity: [0, c.peak, c.peak * 0.85, 0],
          }}
          transition={t}
        />
      )}
    </motion.svg>
  );
}

/* ---------- Fish: the original engraving, brought to life by a travelling body wave ---------- */

function FishBody({ p, width }) {
  const ref = useRef(null);
  useEffect(() => {
    const cvs = ref.current;
    const ctx = cvs.getContext("2d");
    const img = new Image();
    img.src = FISH_SRC;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pad = 6;
    let raf = 0;
    let phase = 0;
    let beat = 0.7;
    let last = performance.now();

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (img.naturalWidth) {
        const sw = img.naturalWidth;
        const sh = img.naturalHeight;
        const s = width / sw;
        const h = sh * s;
        if (cvs.width !== Math.round(width * dpr)) {
          cvs.width = Math.round(width * dpr);
          cvs.height = Math.round((h + pad * 2) * dpr);
          cvs.style.height = `${h + pad * 2}px`;
        }
        // Tail-beat frequency follows the swimming speed, eased so it never jumps.
        const speed = Math.min(1, Math.abs(p.getVelocity()) / 0.2);
        beat += (0.65 + speed * 1.05 - beat) * Math.min(1, dt * 1.5);
        phase += dt * Math.PI * 2 * beat;
        const bob = Math.sin(phase * 0.31) * 1.1 + Math.sin(phase * 0.13 + 1) * 0.6;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, h + pad * 2);
        const STRIPS = 48;
        const step = sw / STRIPS;
        for (let i = 0; i < STRIPS; i += 1) {
          const sx = i * step;
          const u = 1 - (sx + step / 2) / sw; // 0 at the head, 1 at the tail
          // Carangiform swimming: the head barely moves, the wave grows toward the tail.
          const amp = 0.25 + 2.6 * u * u;
          const y = Math.sin(phase - u * 2.5) * amp;
          ctx.drawImage(img, sx, 0, step + 0.8, sh, sx * s, pad + bob + y, (step + 0.8) * s, h);
        }
      }
      if (p.get() < 1) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [p, width]);
  return <canvas ref={ref} className="block" style={{ width }} />;
}

function Swim({ vw, rtl }) {
  const fishW = vw < 1024 ? 92 : 118;
  const p = useMotionValue(0);
  const x = useTransform(p, (v) => (rtl ? vw - v * (vw + fishW * 2) : -fishW + v * (vw + fishW * 2)));
  const opacity = useTransform(p, [0, 0.08, 0.9, 1], [0, 0.85, 0.85, 0]);
  const [shown, setShown] = useState(() => CURRENTS.map(() => false));
  // Distance the fish's head has travelled into the header, whichever way it swims.
  const reached = (c) => (rtl ? vw - x.get() : x.get() + fishW) >= c.at * vw;

  useMotionValueEvent(p, "change", () => {
    if (CURRENTS.some((c, i) => !shown[i] && reached(c))) setShown(CURRENTS.map(reached));
  });

  useEffect(() => {
    const ctl = animate(p, 1, { delay: 0.5, duration: Math.min(13, Math.max(9, 8 + vw / 300)), ease: SWIM_EASE });
    return () => ctl.stop();
  }, [p, vw]);

  return (
    <>
      {CURRENTS.map((c, i) => <Current key={i} c={c} show={shown[i]} rtl={rtl} />)}
      <motion.div
        className="absolute inset-y-0 left-0 flex items-center"
        style={{ x, opacity, width: fishW, scaleX: rtl ? -1 : 1 }}
        data-testid="header-fish"
        data-direction={rtl ? "rtl" : "ltr"}
      >
        <FishBody p={p} width={fishW} />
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
