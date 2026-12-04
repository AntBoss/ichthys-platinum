import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";

const INK = "#8A6E55";
const FISH_SRC = "/ornaments/fish-solo.webp";
// Slow emergence, then a smooth, continuous acceleration (never a sudden change).
const SWIM_EASE = [0.45, 0.05, 0.8, 0.55];

/* ---------- Water currents: independent lines that emerge, flow and dissolve ---------- */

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

// A fresh set of currents for every page view: 5-8 lines alternating between an upper and a
// lower band, so the fish's own lane stays open. Each successive line is born a little closer
// to the fish (smaller wake offset, nearer its lane) than the one before, then stays, gently
// flowing, until the fish has left the header.
const MIN_SPACING = 90;
function makeCurrents(vw) {
  const r = Math.random;
  // Narrow headers (phones) get proportionally shorter lines, wake offsets and spacing.
  const s = Math.min(1, vw / 1200);
  const ws = Math.max(0.55, s);
  const count = 5 + Math.floor(r() * 4);
  const span = 0.78 / count;
  let upper = r() < 0.5;
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 1;
    upper = r() < 0.8 ? !upper : upper;
    const w = (100 + r() * 110) * ws;
    const k = 0.7 + r() * 0.8;
    const ph = r() * Math.PI * 2;
    const a = 3 + r() * 3.5;
    const band = 12 * t + (r() - 0.5) * 5;
    return {
      at: 0.1 + span * i + r() * span * 0.5,
      behind: (170 - 140 * t + (r() - 0.5) * 30) * s,
      w,
      top: `${upper ? 14 + band : 86 - band}%`,
      gap: 0.35 + r() * 0.5,
      draw: 1.8 + r() * 0.8,
      flow: 3.6 + r() * 2.4,
      drift: 6 + r() * 10,
      peak: 0.6 + r() * 0.15,
      d: [wave(w, a * 0.45, k, ph), wave(w, a, k, ph + 0.9), wave(w, a * 0.7, k * 1.1, ph + 1.9)],
    };
  });
}

function Current({ c, spawnX, rtl, gone }) {
  const dir = rtl ? -1 : 1;
  if (spawnX == null) return null;
  return (
    <motion.svg
      viewBox={`0 0 ${c.w.toFixed(0)} 30`}
      className="absolute h-[30px] overflow-visible"
      style={{ left: spawnX - c.w / 2, top: c.top, width: c.w, scaleX: dir, marginTop: -15 }}
      initial={{ x: 0, opacity: 0 }}
      animate={gone ? { opacity: 0 } : { opacity: 1, x: [0, c.drift * dir, c.drift * 0.4 * dir] }}
      transition={
        gone
          ? { duration: 0.9, ease: "easeOut" }
          : { opacity: { duration: 1.2, ease: "easeOut" }, x: { duration: c.flow * 1.6, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" } }
      }
      data-testid="header-current"
    >
      <motion.path
        fill="none"
        stroke={INK}
        strokeWidth="0.9"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity={c.peak}
        initial={{ d: c.d[0], pathLength: 0 }}
        animate={{ d: c.d, pathLength: 1 }}
        transition={{
          pathLength: { duration: c.draw, ease: [0.22, 1, 0.36, 1] },
          d: { duration: c.flow, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" },
        }}
      />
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
  const [currents] = useState(() => makeCurrents(vw));
  const spacing = MIN_SPACING * Math.min(1, vw / 1200);
  const [spawns, setSpawns] = useState(() => currents.map(() => null));
  const [gone, setGone] = useState(false);
  const sched = useRef({ next: 0, last: null });
  // Distance the fish's head has travelled into the header, whichever way it swims; a line waits
  // until its wake position (behind the fish) is inside the header.
  const reached = (c) => (rtl ? vw - x.get() : x.get() + fishW) >= Math.max(c.at * vw, c.behind + fishW * 0.6 + 10);

  // Lines appear in order as the fish progresses, each born in its wake a little closer to it
  // than the last, with irregular pauses and a minimum spacing between them. They stay until
  // the fish has completely left the header, then all fade away together.
  useMotionValueEvent(p, "change", () => {
    const centre = x.get() + fishW / 2;
    if (!gone && (rtl ? x.get() + fishW <= 0 : x.get() >= vw)) {
      setGone(true);
      return;
    }
    if (gone) return;
    const i = spawns.indexOf(null);
    if (i < 0 || !reached(currents[i])) return;
    const now = performance.now() / 1000;
    const s = sched.current;
    const c = currents[i];
    const at = centre - (rtl ? -1 : 1) * c.behind;
    if (now < s.next || (s.last != null && Math.abs(at - s.last) < spacing)) return;
    s.next = now + c.gap;
    s.last = at;
    setSpawns((prev) => prev.map((v, k) => (k === i ? at : v)));
  });

  useEffect(() => {
    const ctl = animate(p, 1, { delay: 0.5, duration: Math.min(13, Math.max(9, 8 + vw / 300)), ease: SWIM_EASE });
    return () => ctl.stop();
  }, [p, vw]);

  return (
    <>
      {currents.map((c, i) => <Current key={i} c={c} spawnX={spawns[i]} rtl={rtl} gone={gone} />)}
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
