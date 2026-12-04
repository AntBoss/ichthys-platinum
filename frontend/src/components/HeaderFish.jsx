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

// A fresh set of currents for every page view: 7-10 lines spread over four bands (two framing
// the header's edges, two hugging the typography), keeping the fish's own lane open. Each line
// is born just behind the fish (progressively closer), flows on its own, then dissolves while
// newer lines form; once the fish has left the header, any remaining lines vanish quickly.
const MIN_SPACING = 60;
const BANDS = [[14, 24], [30, 38], [62, 70], [76, 86]];
function makeCurrents(vw) {
  const r = Math.random;
  // Narrow headers (phones) get proportionally shorter lines, wake offsets and spacing.
  const s = Math.min(1, vw / 1200);
  const ws = Math.max(0.55, s);
  const count = 9 + Math.floor(r() * 4);
  let prev = -1;
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 1;
    // Favour the two bands around the typography; never repeat the previous band.
    let b;
    do b = r() < 0.6 ? 1 + Math.floor(r() * 2) : (r() < 0.5 ? 0 : 3);
    while (b === prev);
    prev = b;
    const [lo, hi] = BANDS[b];
    const w = (90 + r() * 100) * ws;
    const k = 0.7 + r() * 0.8;
    const ph = r() * Math.PI * 2;
    const a = 3 + r() * 3.5;
    return {
      behind: Math.max(6, (60 - 45 * t + (r() - 0.5) * 16) * s),
      w,
      top: `${lo + r() * (hi - lo)}%`,
      gap: (130 + r() * 70) * s,
      life: 2.8 + r() * 1.2,
      draw: 1.6 + r() * 0.7,
      flow: 3.6 + r() * 2.4,
      drift: 6 + r() * 10,
      peak: 0.6 + r() * 0.15,
      d: [wave(w, a * 0.45, k, ph), wave(w, a, k, ph + 0.9), wave(w, a * 0.7, k * 1.1, ph + 1.9)],
    };
  });
}

function Current({ c, spawnX, rtl, gone, exitDelay }) {
  const dir = rtl ? -1 : 1;
  if (spawnX == null) return null;
  return (
    <motion.svg
      viewBox={`0 0 ${c.w.toFixed(0)} 30`}
      className="absolute h-[30px] overflow-visible"
      style={{ left: spawnX - c.w / 2, top: c.top, width: c.w, scaleX: dir, marginTop: -15 }}
      initial={{ x: 0, opacity: 0 }}
      animate={gone ? { opacity: 0 } : { opacity: [0, 1, 1, 0], x: [0, c.drift * dir, c.drift * 0.4 * dir] }}
      transition={
        gone
          ? { duration: 0.45, delay: exitDelay, ease: "easeOut" }
          : { opacity: { duration: c.life, times: [0, 0.25, 0.65, 1], ease: "easeInOut" }, x: { duration: c.flow * 1.6, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" } }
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
  const sched = useRef({ next: 0, last: null, born: [] });
  const [exitDelays, setExitDelays] = useState([]);
  // Distance the fish's head has travelled into the header, whichever way it swims; a line waits
  // until its wake position (behind the fish) is inside the header.
  const reached = (c) => (rtl ? vw - x.get() : x.get() + fishW) >= Math.max(vw * 0.06, c.behind + fishW * 0.6 + 10);

  // Lines appear in order as the fish progresses, each born in its wake a little closer to it
  // than the last, with irregular pauses and a minimum spacing between them. Each dissolves after
  // its own lifetime; any still visible fade quickly once the fish has completely left the header.
  useMotionValueEvent(p, "change", () => {
    const centre = x.get() + fishW / 2;
    if (!gone && (rtl ? x.get() + fishW <= 0 : x.get() >= vw)) {
      // Lines still alive dissolve one after another, in the order they appeared.
      const now = performance.now() / 1000;
      const born = sched.current.born;
      let rank = 0;
      setExitDelays(currents.map((c, k) => (born[k] != null && now - born[k] < c.life ? 0.16 * rank++ : 0)));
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
    if (s.last != null && Math.abs(at - s.last) < Math.max(spacing, currents[i - 1]?.gap ?? 0)) return;
    if (now < s.next) return;
    s.next = now + 0.3;
    s.last = at;
    s.born[i] = now;
    setSpawns((prev) => prev.map((v, k) => (k === i ? at : v)));
  });

  useEffect(() => {
    const ctl = animate(p, 1, { delay: 0.5, duration: Math.min(13, Math.max(9, 8 + vw / 300)), ease: SWIM_EASE });
    return () => ctl.stop();
  }, [p, vw]);

  return (
    <>
      {currents.map((c, i) => <Current key={i} c={c} spawnX={spawns[i]} rtl={rtl} gone={gone} exitDelay={exitDelays[i] || 0} />)}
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
