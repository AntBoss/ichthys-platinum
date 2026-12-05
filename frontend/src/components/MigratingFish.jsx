import { useEffect, useRef, useState } from "react";
import { FISH_SRC, drawCurrent, drawFish, schoolPose } from "@/components/FooterSchool";
import { inFlight, getMigrants, subscribe } from "@/lib/escapedFish";

const TAU = Math.PI * 2;
const FLIGHT_ALPHA = 0.72;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (p) => p * p * (3 - 2 * p);
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Where the school is: a fish's own slot once the footer publishes it, else the footer itself.
function targetOf(m) {
  if (m.slot && performance.now() - m.slot.at < 400) return m.slot;
  const el = document.querySelector('[data-testid="footer-school"]');
  if (!el) return { x: window.innerWidth / 2, y: document.documentElement.scrollHeight - 200 };
  const r = el.getBoundingClientRect();
  return { x: r.left + window.scrollX + r.width / 2, y: r.top + window.scrollY + r.height / 2 };
}

const rnd = (a, b) => a + Math.random() * (b - a);

// After venturing off screen a fish slips back in from a side, level with the jewellery box.
function reenter(m) {
  const s = Math.random() < 0.5 ? -1 : 1;
  const vh = window.innerHeight;
  m.returned = true;
  m.x = window.scrollX + (s < 0 ? -m.w : window.innerWidth + m.w);
  m.y = window.scrollY + clamp(m.boxMid - window.scrollY, vh * 0.25, vh * 0.75) + rnd(-50, 50);
  m.heading = s < 0 ? rnd(0.1, 0.45) : Math.PI - rnd(0.1, 0.45);
  m.side = -s;
  m.speed = Math.max(m.speed, 260);
  if (m.stage === "explore") toMigrate(m);
}

function toMigrate(m) {
  m.stage = "migrate";
  const far = targetOf(m);
  m.d0 = Math.hypot(far.x - m.x, far.y - m.y);
  m.vmax = clamp(m.d0 / 6, 480, 1150) * m.cruise;
}

function step(m, dt) {
  m.age += dt;
  if (m.handoff) return;
  m.alpha = FLIGHT_ALPHA * smooth(clamp((m.age - m.reveal) / 0.45));
  if (m.age < m.reveal) return;
  const exploring = m.stage === "explore";
  const tg = exploring ? m.explore : targetOf(m);
  const ddx = tg.x - m.x;
  const ddy = tg.y - m.y;
  const d = Math.hypot(ddx, ddy) || 1;
  if (exploring && (d < 70 || m.age > m.reveal + m.roam)) toMigrate(m);
  const vx = m.x - window.scrollX;
  const vy = m.y - window.scrollY;
  if (!m.returned && !m.settle && (vx < -m.w || vx > window.innerWidth + m.w || vy < -m.w)) reenter(m);
  // Organic steering: a gentle wander, eased turning with a limited turn rate. Wide turns always
  // sweep outward, so rising fish arc over and down instead of doubling back.
  const wander = (0.4 * Math.sin(m.age * 1.3 + m.seed) + 0.18 * Math.sin(m.age * 3.1 + m.seed * 2)) * clamp(d / 700);
  let diff = wrapAngle(Math.atan2(ddy, ddx) + wander - m.heading);
  if (Math.abs(diff) > 1.6) diff = m.side * Math.abs(diff);
  const rate = m.turn;
  m.heading += clamp(diff * Math.min(1, dt * 2.4), -rate * dt, rate * dt);
  let want = exploring ? m.pace * m.cruise : m.vmax * clamp(d / 420, 0.32, 1);
  // Settling in: the fish slows to the school's unhurried pace as it changes into a school fish.
  if (m.settle > 0) want += (m.slot.calm - want) * smooth(m.settle);
  m.speed += (want - m.speed) * Math.min(1, dt * (m.settle > 0 ? 2.6 : 1.1));
  m.x += Math.cos(m.heading) * m.speed * dt;
  m.y += Math.sin(m.heading) * m.speed * dt;
  m.phase += dt * TAU * (1.3 + m.speed / 420) * m.beat;
  if (!exploring && m.slot && (m.settle > 0 || d < Math.max(m.slot.w * 2.6, 220))) {
    m.settle = Math.min(1, m.settle + dt / 1.2);
    // Fully a school fish now: hand its exact position, speed and heading to the school.
    if (m.settle >= 1) m.handoff = { x: m.x, y: m.y, vx: Math.cos(m.heading) * m.speed, vy: Math.sin(m.heading) * m.speed, phase: m.phase };
  }
}

// A tiny, quickly fading wake in the same hand as the school's currents.
function trail(m, trails, t) {
  if (m.age < m.reveal || m.settle > 0.5 || t < m.trailAt) return;
  m.trailAt = t + rnd(0.3, 0.6);
  const back = m.w * rnd(0.6, 0.9);
  const a = Math.cos(m.heading) < 0 ? m.heading + Math.PI : m.heading;
  trails.push({
    x: m.x - Math.cos(m.heading) * back + rnd(-3, 3),
    y: m.y - Math.sin(m.heading) * back + rnd(-3, 3),
    angle: a + rnd(-0.12, 0.12),
    born: t,
    life: rnd(0.45, 0.8),
    len: m.w * rnd(0.3, 0.55),
    amp: rnd(1.2, 2),
    k: rnd(1, 1.6),
    ph: rnd(0, TAU),
    flow: rnd(1.2, 2),
    drift: 0,
    alpha: rnd(0.3, 0.42) * (1 - m.settle * 2),
    lw: 0.6,
  });
}

function draw(ctx, img, sketch, m) {
  const s = m.slot;
  const e = smooth(m.settle);
  const k = s && m.d0 ? clamp(1 - Math.hypot(s.x - m.x, s.y - m.y) / m.d0) : 0;
  const w0 = s ? m.w + (s.w - m.w) * k : m.w;
  const w = s ? w0 + (s.w - w0) * e : w0;
  // Free-swimming pose (faces its heading) blended into the exact pose the school will draw it in.
  const c = Math.cos(m.heading);
  const sn = Math.sin(m.heading);
  const flip = c < 0 ? -1 : 1;
  const free = [c, sn, -sn * flip, c * flip];
  const p = schoolPose(c, sn, 1);
  const pc = Math.cos(p.rot);
  const ps = Math.sin(p.rot);
  const school = [pc * p.sx, ps * p.sx, -ps * p.sy, pc * p.sy];
  const mx = free.map((v, i) => v + (school[i] - v) * e);
  ctx.save();
  ctx.translate(m.x - window.scrollX, m.y - window.scrollY);
  ctx.transform(mx[0], mx[1], mx[2], mx[3], 0, 0);
  ctx.globalAlpha = m.alpha * (1 - e);
  if (e < 1) drawFish(ctx, img, w, m.phase);
  if (e > 0 && sketch.naturalWidth) {
    ctx.globalAlpha = p.alpha * Math.min(1, e * 1.5);
    drawFish(ctx, sketch, w, m.phase);
  }
  ctx.restore();
}

// A full-window layer above the page so released fish stay visible on their whole migration.
export function MigratingFish() {
  const [on, setOn] = useState(inFlight);
  const ref = useRef(null);
  useEffect(() => {
    return subscribe(() => setOn(inFlight()));
  }, []);
  useEffect(() => {
    if (!on) return undefined;
    const c = ref.current;
    const ctx = c.getContext("2d");
    const img = new Image();
    img.src = "/ornaments/fish-solo-filled.webp";
    const sketch = new Image();
    sketch.src = FISH_SRC;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(window.innerWidth * dpr);
      c.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    let last = performance.now();
    let raf = 0;
    let t = 0;
    const trails = [];
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const flying = getMigrants().filter((m) => !m.joined);
      flying.forEach((m) => {
        step(m, dt);
        trail(m, trails, t);
      });
      for (let i = trails.length - 1; i >= 0; i -= 1) if (t - trails[i].born > trails[i].life) trails.splice(i, 1);
      ctx.save();
      ctx.translate(-window.scrollX, -window.scrollY);
      trails.forEach((c) => drawCurrent(ctx, c, t));
      ctx.restore();
      if (img.naturalWidth) flying.forEach((m) => draw(ctx, img, sketch, m));
      if (flying.length || trails.length) raf = requestAnimationFrame(frame);
      else setOn(false);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, [on]);
  if (!on) return null;
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[60] h-full w-full" aria-hidden="true" data-testid="migrating-fish" />;
}
