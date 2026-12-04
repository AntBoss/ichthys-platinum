import { motion, useReducedMotion } from "framer-motion";

const STONES = [[30, 292], [91, 242], [145, 185], [205, 134], [272, 92], [345, 63], [423, 48], [502, 50], [578, 67], [651, 98], [719, 139], [779, 189], [835, 245], [889, 303], [944, 359], [1007, 408], [1079, 438], [90, 345], [149, 389], [215, 422], [285, 445], [358, 460], [432, 464], [506, 460], [579, 449], [651, 430], [720, 404], [786, 371], [848, 331], [961, 234], [1013, 182], [1067, 131]];
const FACETS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return `${(Math.cos(a) * 15).toFixed(1)},${(Math.sin(a) * 15).toFixed(1)}`;
}).join(" ");

function Stone({ x, y, i, reduce }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="19" fill="url(#pv-prong)" />
      <circle r="16.5" fill="url(#pv-stone)" />
      <polygon points={FACETS} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.8" />
      <polygon points={FACETS} fill="none" stroke="#8d96a3" strokeOpacity="0.45" strokeWidth="0.6" transform="rotate(22.5) scale(0.55)" />
      <path d="M-15,0 L15,0 M0,-15 L0,15 M-10.6,-10.6 L10.6,10.6 M-10.6,10.6 L10.6,-10.6" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.5" />
      {[0, 90, 180, 270].map((r) => <circle key={r} r="2.4" cx={17 * Math.cos(((r + 45) * Math.PI) / 180)} cy={17 * Math.sin(((r + 45) * Math.PI) / 180)} fill="url(#pv-prong)" />)}
      <motion.path
        d="M0,-13 L1.4,-1.4 L13,0 L1.4,1.4 L0,13 L-1.4,1.4 L-13,0 L-1.4,-1.4 Z"
        fill="#fff"
        initial={false}
        animate={reduce ? { opacity: 0.6 } : { opacity: [0, 0.95, 0], scale: [0.6, 1.1, 0.6] }}
        transition={reduce ? {} : { duration: 2.6, repeat: Infinity, delay: (i * 0.37) % 4.2, repeatDelay: 2 + (i % 5) * 0.6 }}
      />
    </g>
  );
}

export function PaveIllustration({ width, height }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full" role="img" aria-label="Conceptual illustration: 32 natural pavé diamonds set along the lines of the Ichthys emblem in platinum" data-testid="pave-illustration">
      <defs>
        <linearGradient id="pv-plat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef0f2" />
          <stop offset="0.45" stopColor="#b9bec5" />
          <stop offset="0.7" stopColor="#e4e7ea" />
          <stop offset="1" stopColor="#9aa1aa" />
        </linearGradient>
        <radialGradient id="pv-stone" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#eef2f6" />
          <stop offset="0.7" stopColor="#c3cad3" />
          <stop offset="1" stopColor="#8e97a3" />
        </radialGradient>
        <radialGradient id="pv-prong" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f5f6f7" />
          <stop offset="1" stopColor="#9da4ad" />
        </radialGradient>
        <mask id="pv-lines" maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
          <image href="/emblem/ichthys-white.png" width={width} height={height} />
        </mask>
      </defs>
      <rect width={width} height={height} fill="url(#pv-plat)" mask="url(#pv-lines)" />
      {STONES.map(([x, y], i) => <Stone key={i} x={x} y={y} i={i} reduce={reduce} />)}
    </svg>
  );
}
