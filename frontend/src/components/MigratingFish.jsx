import { useEffect, useRef, useState } from "react";
import { drawCurrent, drawFish } from "@/components/FooterSchool";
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
  if (!m.returned && m.blend === 0 && (vx < -m.w || vx > window.innerWidth + m.w || vy < -m.w)) reenter(m);
  // Organic steering: a gentle wander, eased turning with a limited turn rate. Wide turns always
  // sweep outward, so rising fish arc over and down instead of doubling back.
  const wander = (0.4 * Math.sin(m.age * 1.3 + m.seed) + 0.18 * Math.sin(m.age * 3.1 + m.seed * 2)) * clamp(d / 700);
  let diff = wrapAngle(Math.atan2(ddy, ddx) + wander - m.heading);
  if (Math.abs(diff) > 1.6) diff = m.side * Math.abs(diff);
  const rate = m.turn * (m.blend > 0 ? 2 : 1);
  m.heading += clamp(diff * Math.min(1, dt * 2.4), -rate * dt, rate * dt);
  const want = exploring ? m.pace * m.cruise : m.vmax * clamp(d / 420, 0.32, 1);
  m.speed += (want - m.speed) * Math.min(1, dt * 1.1);
  m.x += Math.cos(m.heading) * m.speed * dt;
  m.y += Math.sin(m.heading) * m.speed * dt;
  m.phase += dt * TAU * (1.3 + m.speed / 420) * m.beat;
  if (!exploring && m.slot && (m.blend > 0 || d < Math.max(260, m.speed * 0.5))) {
    m.blend = Math.min(1, m.blend + dt / 1.3);
    if (m.blend >= 1) m.joined = true;
  }
}

// A tiny, quickly fading wake in the same hand as the school's currents.
function trail(m, trails, t) {
  if (m.age < m.reveal || m.blend > 0.5 || t < m.trailAt) return;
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
    alpha: rnd(0.3, 0.42) * (1 - m.blend * 2),
    lw: 0.6,
  });
}

function draw(ctx, img, m) {
  const s = m.slot;
  const e = smooth(m.blend);
  const k = s && m.d0 ? clamp(1 - Math.hypot(s.x - m.x, s.y - m.y) / m.d0) : 0;
  const px = s ? m.x + (s.x - m.x) * e : m.x;
  const py = s ? m.y + (s.y - m.y) * e : m.y;
  const ang = s && e > 0 ? m.heading + wrapAngle(s.ang - m.heading) * e : m.heading;
  const w = s ? m.w + (s.w - m.w) * Math.max(k, e) : m.w;
  ctx.save();
  ctx.translate(px - window.scrollX, py - window.scrollY);
  ctx.rotate(ang);
  ctx.scale(s ? 1 + (s.sx - 1) * e : 1, (Math.cos(ang) < 0 ? -1 : 1) * (s ? 1 + (s.sy - 1) * e : 1));
  ctx.globalAlpha = m.alpha * (1 - e);
  drawFish(ctx, img, w, e > 0 ? s.phase : m.phase);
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
      if (img.naturalWidth) flying.forEach((m) => draw(ctx, img, m));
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
