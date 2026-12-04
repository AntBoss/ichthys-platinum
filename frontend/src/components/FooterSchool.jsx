import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const INK = "#8A6E55";
const FISH_SRC = "/ornaments/fish-solo.webp";
const TAU = Math.PI * 2;

/* The original engraving, bent by a travelling body wave (head steady, tail sweeping). */
function drawFish(ctx, img, w, phase) {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  const s = w / sw;
  const h = sh * s;
  const STRIPS = 28;
  const step = sw / STRIPS;
  for (let i = 0; i < STRIPS; i += 1) {
    const sx = i * step;
    const u = 1 - (sx + step / 2) / sw;
    const y = Math.sin(phase - u * 2.5) * (0.15 + 2.2 * u * u) * (w / 110);
    ctx.drawImage(img, sx, 0, step + 0.8, sh, sx * s - w / 2, y - h / 2, (step + 0.8) * s, h);
  }
}

/* A delicate current: a short wave that draws itself in, flows, then dissolves. */
function drawCurrent(ctx, c, t) {
  const age = (t - c.born) / c.life;
  if (age <= 0 || age >= 1) return;
  const env = age < 0.3 ? age / 0.3 : age > 0.65 ? (1 - age) / 0.35 : 1;
  const len = c.len * Math.min(1, age / 0.35);
  ctx.save();
  ctx.translate(c.x + c.drift * age, c.y);
  ctx.rotate(c.angle);
  ctx.globalAlpha = c.alpha * env;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const u = i / 24;
    const px = -c.len / 2 + u * len;
    const py = Math.sin(u * c.k * TAU + c.ph + t * c.flow) * c.amp * (0.6 + 0.4 * Math.sin(t * 0.7 + c.ph));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function makeSchool(n) {
  const r = Math.random;
  return Array.from({ length: n }, (_, i) => ({
    lag: i * (0.07 + r() * 0.05) + (r() - 0.5) * 0.06,
    rad: 0.86 + r() * 0.28,
    lift: (r() - 0.5) * 0.7,
    size: 0.8 + r() * 0.35,
    seed: r() * TAU,
    beat: 1.1 + r() * 0.5,
    phase: r() * TAU,
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
  }));
}

export function FooterSchool({ logoSrc }) {
  const reduce = useReducedMotion();
  const wrap = useRef(null);
  const back = useRef(null);
  const front = useRef(null);
  const logoRef = useRef(null);
  const pointer = useRef(null);
  const track = (e) => {
    const r = wrap.current.getBoundingClientRect();
    pointer.current = { ...pointer.current, x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const scatter = (e) => {
    track(e);
    pointer.current.click = performance.now();
  };

  useEffect(() => {
    if (reduce) return undefined;
    const fish = new Image();
    fish.src = FISH_SRC;
    const logo = new Image();
    logo.src = logoSrc;
    const school = makeSchool(7 + Math.floor(Math.random() * 3));
    const currents = [];
    let raf = 0;
    let running = false;
    let last = performance.now();
    let t = 0;
    let orbit = Math.random() * TAU;
    let nextCurrent = 1;
    let dims = null;

    const measure = () => {
      const el = wrap.current;
      const lg = logoRef.current;
      if (!el || !lg) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = el.offsetWidth;
      const H = el.offsetHeight;
      [back.current, front.current].forEach((c) => {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      });
      const lr = lg.getBoundingClientRect();
      const wr = el.getBoundingClientRect();
      dims = { W, H, dpr, lx: lr.left - wr.left, ly: lr.top - wr.top, lw: lr.width, lh: lr.height };
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      if (dims && fish.naturalWidth) {
        const { W, H, dpr, lx, ly, lw, lh } = dims;
        const cx = lx + lw / 2;
        const cy = ly + lh / 2;
        const R = lw * 0.5;
        const tilt = Math.max(0.42, (lh * 0.9) / R);
        const fishW = Math.max(40, Math.min(100, lw * 0.085));
        // Rhythmic, gently surging orbit.
        orbit += dt * 0.2 * (1 + 0.18 * Math.sin(t * 0.55));

        const bctx = back.current.getContext("2d");
        const fctx = front.current.getContext("2d");
        [bctx, fctx].forEach((c) => {
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
          c.clearRect(0, 0, W, H);
          c.globalAlpha = 1;
          c.globalCompositeOperation = "source-over";
        });

        const placed = school.map((f) => {
          // Each fish drifts a little ahead or behind, wider or tighter, in its own rhythm.
          const th = orbit - f.lag + 0.06 * Math.sin(t * 0.37 + f.seed);
          const rr = R * (f.rad + 0.05 * Math.sin(t * 0.29 + f.seed * 2));
          const z = Math.sin(th);
          const x = cx + rr * Math.cos(th);
          const y = cy + rr * tilt * 0.5 * z + lh * (f.lift + 0.12 * Math.sin(t * 0.45 + f.seed));
          const dx = -Math.sin(th);
          const dy = tilt * 0.5 * Math.cos(th);
          // Drawn to the cursor like food: nearby fish gather in close and circle it tightly,
          // each on its own quick, slightly wobbling loop; away from it, a damped spring returns
          // them to the circle. A click scatters them for a moment before curiosity wins again.
          const cur = pointer.current;
          if (cur?.click && cur.click !== f.clicked) {
            f.clicked = cur.click;
            const ex = x + f.ox - cur.x;
            const ey = y + f.oy - cur.y;
            const d = Math.hypot(ex, ey) || 1;
            if (d < fishW * 8) {
              const spin = (Math.random() - 0.5) * 1.2;
              const ux = ex / d;
              const uy = ey / d;
              const burst = 520 + Math.random() * 380;
              f.vx += (ux * Math.cos(spin) - uy * Math.sin(spin)) * burst;
              f.vy += (ux * Math.sin(spin) + uy * Math.cos(spin)) * burst * 0.8;
              f.calm = t + 0.7 + Math.random() * 0.7;
              f.pull = 0;
            }
          }
          let w = 0;
          let tx = 0;
          let ty = 0;
          if (cur && !(f.calm > t)) {
            const d = Math.hypot(x + f.ox - cur.x, y + f.oy - cur.y);
            const reach = fishW * 7;
            w = d < reach ? (1 - d / reach) ** 0.35 : 0;
            const a = t * (1.6 + f.beat * 0.6) * (f.seed > Math.PI ? 1 : -1) + f.seed;
            const ring = fishW * (0.32 + f.rad * 0.3 + 0.1 * Math.sin(t * 1.7 + f.seed));
            tx = cur.x + Math.cos(a) * ring - x;
            ty = cur.y + Math.sin(a) * ring * 0.7 - y;
          }
          f.pull = (f.pull ?? 0) + (w - (f.pull ?? 0)) * Math.min(1, dt * 4);
          const k = f.pull;
          // Gentle personal space so curious fish never pile on top of one another.
          let sx = 0;
          let sy = 0;
          if (k > 0.05) {
            school.forEach((o) => {
              if (o === f || o.lx == null || f.lx == null) return;
              const ex = f.lx - o.lx;
              const ey = (f.ly - o.ly) * 1.6;
              const d = Math.hypot(ex, ey) || 1;
              const room = fishW * 0.5;
              if (d < room) {
                sx += (ex / d) * (1 - d / room) * 700;
                sy += (ey / d) * (1 - d / room) * 500;
              }
            });
          }
          const fx = (1 - k) * -9 * f.ox + k * 16 * (tx - f.ox) - (5 + k * 2) * f.vx + sx * k;
          const fy = (1 - k) * -9 * f.oy + k * 16 * (ty - f.oy) - (5 + k * 2) * f.vy + sy * k;
          f.vx += fx * dt;
          f.vy += fy * dt;
          f.ox += f.vx * dt;
          f.oy += f.vy * dt;
          // Heading follows the fish's real motion (orbit + curiosity).
          const hx = dx * R * 0.2 + f.vx;
          const hy = dy * R * 0.2 + f.vy;
          const hn = Math.hypot(hx, hy) || 1;
          f.lx = x + f.ox;
          f.ly = y + f.oy;
          return { f, x: x + f.ox, y: y + f.oy, z: z + k * (1 - z) * 0.9, dx: hx / hn, dy: hy / hn };
        });

        // Occasionally a current forms in a fish's wake, then lives on its own.
        if (t > nextCurrent && currents.length < 5) {
          const p = placed[Math.floor(Math.random() * placed.length)];
          currents.push({
            x: p.x - Math.sign(p.dx || 1) * fishW * (0.9 + Math.random() * 0.6),
            y: p.y + (Math.random() - 0.5) * fishW * 0.5,
            angle: Math.max(-0.2, Math.min(0.2, Math.atan2(p.dy, Math.abs(p.dx) + 0.6) * Math.sign(p.dx || 1) * 0.5)),
            front: p.z > 0,
            born: t,
            life: 2.6 + Math.random() * 1.6,
            len: fishW * (1.1 + Math.random() * 1.2),
            amp: 2.6 + Math.random() * 2.2,
            k: 1 + Math.random() * 0.8,
            ph: Math.random() * TAU,
            flow: 0.8 + Math.random() * 0.8,
            drift: (Math.random() - 0.5) * 14,
            alpha: 0.4 + Math.random() * 0.2,
          });
          nextCurrent = t + 0.7 + Math.random() * 0.9;
        }
        for (let i = currents.length - 1; i >= 0; i -= 1) if (t - currents[i].born > currents[i].life) currents.splice(i, 1);
        currents.forEach((c) => drawCurrent(c.front ? fctx : bctx, c, t));

        placed
          .sort((a, b) => a.z - b.z)
          .forEach(({ f, x, y, z, dx, dy }) => {
            const ctx = z > 0 ? fctx : bctx;
            f.phase += dt * TAU * f.beat * (0.9 + 0.2 * Math.sin(t * 0.55));
            // Depth: nearer fish are larger and clearer; at the sides they turn edge-on.
            const depth = 0.78 + 0.26 * z;
            const turn = Math.sign(dx || 1) * Math.max(0.14, Math.abs(dx));
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.max(-0.35, Math.min(0.35, Math.atan2(dy, Math.abs(dx) + 0.35))) * Math.sign(dx || 1));
            ctx.scale(turn * depth, depth);
            ctx.globalAlpha = 0.42 + 0.4 * (z + 1) / 2;
            drawFish(ctx, fish, fishW * f.size, f.phase);
            ctx.restore();
          });

        // Fish behind the wordmark are hidden where its letters pass in front of them.
        if (logo.naturalWidth) {
          bctx.globalCompositeOperation = "destination-out";
          bctx.globalAlpha = 1;
          bctx.drawImage(logo, lx, ly, lw, lh);
          bctx.globalCompositeOperation = "source-over";
        }
      }
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap.current);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "120px" });
    io.observe(wrap.current);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, [reduce, logoSrc]);

  return (
    <div ref={wrap} onPointerMove={track} onPointerDown={scatter} onPointerLeave={() => { pointer.current = null; }} className="relative translate-y-6 py-16 sm:translate-y-12 sm:py-20" data-testid="footer-school">
      {!reduce && <canvas ref={back} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" data-testid="footer-school-back" />}
      <img ref={logoRef} src={logoSrc} alt="" aria-hidden="true" className="relative z-10 mx-auto w-full max-w-[1100px] opacity-[0.07]" loading="lazy" decoding="async" />
      {!reduce && <canvas ref={front} className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden="true" data-testid="footer-school-front" />}
    </div>
  );
}
