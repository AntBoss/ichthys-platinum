import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const GROW = 3.4;
const DELAY = 0.5;
const BASE = "/ornaments/rose-garland-base.webp";
// The vine grows from left to right, as if it were being drawn through the words.
const grow = {
  hidden: { clipPath: "inset(0 100% 0 0)", opacity: 0 },
  shown: { clipPath: "inset(0 0% 0 0)", opacity: 0.7, transition: { duration: GROW, delay: DELAY, ease: EASE } },
};
// Thin windows where the vine passes in front of the letters, so it reads as woven through them.
const WEAVE = "linear-gradient(90deg, transparent 0 22%, #000 22.5% 25%, transparent 25.5% 31%, #000 31.5% 34%, transparent 34.5% 57%, #000 57.5% 60%, transparent 60.5% 72%, #000 72.5% 75%, transparent 75.5%)";
// The roses on the vine, as [file, left%, top%, width%, height%] of the garland. Each blooms as the vine reaches it.
const ROSES = [["l", 1.86, 3.79, 8.64, 45.5], ["lb", 10.84, 1.9, 4.23, 25.59], ["m", 49.28, 19.91, 3.9, 22.75], ["r", 91.96, 24.64, 8.04, 46.45]];

const Rose = ({ id, left, top, w, h, settled }) => (
  <motion.img
    src={`/ornaments/rose-g-${id}.webp`}
    alt=""
    aria-hidden="true"
    draggable="false"
    className="absolute max-w-none select-none"
    style={{ left: `${left}%`, top: `${top}%`, width: `${w}%`, height: `${h}%` }}
    variants={{
      hidden: { opacity: 0, scale: 0.4, rotate: -25 },
      shown: { opacity: 0.7, scale: 1, rotate: 0, transition: { duration: settled ? 1.1 : 1.6, delay: settled ? 0 : DELAY + GROW * 0.55 * ((left + w / 2) / 100), ease: EASE } },
      open: { opacity: 0.85, scale: 1.16, rotate: 6, transition: { duration: 1.1, ease: EASE } },
    }}
    data-testid={`rose-bloom-${id}`}
  />
);

// A single line-drawn petal that drifts down past the phrase once the roses have bloomed.
const Petal = () => (
  <motion.svg
    viewBox="0 0 40 30"
    aria-hidden="true"
    className="pointer-events-none absolute right-[6%] top-[38%] h-5 w-6 text-bordeaux"
    variants={{
      hidden: { opacity: 0, x: 0, y: 0, rotate: -10 },
      shown: {
        opacity: [0, 0.9, 0.9, 0],
        x: [0, -26, 10, -34, -12],
        y: [0, 40, 85, 130, 175],
        rotate: [-10, 25, -15, 40, 10],
        transition: { delay: DELAY + GROW + 0.4, duration: 6.5, ease: "easeInOut", opacity: { delay: DELAY + GROW + 0.4, duration: 6.5, times: [0, 0.12, 0.75, 1] } },
      },
    }}
    data-testid="rose-petal"
  >
    <path d="M3,22 C6,8 22,2 36,6 C33,18 20,28 3,22 Z" fill="rgba(101,28,50,0.08)" stroke="currentColor" strokeWidth="0.9" />
    <path d="M5,21 C14,17 24,12 33,7 M14,18 C16,15 17,13 17,10 M23,13 C25,12 27,11 28,9" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.7" />
  </motion.svg>
);

const box = "pointer-events-none absolute left-1/2 top-1/2 aspect-[1181/211] w-[118%] -translate-x-1/2 -translate-y-[46%]";

// "Life is sweeter with you", with a rose vine twined through the words. The words are always there; only the flowers move.
export function RoseFrame({ text }) {
  const reduce = useReducedMotion();
  const [settled, setSettled] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const onEnter = () => {
    if (!timer.current) timer.current = setTimeout(() => setSettled(true), (DELAY + GROW + 1.6) * 1000);
  };
  return (
    <motion.div className="relative mx-auto mt-2 w-fit px-6 py-6 sm:px-10" initial={reduce ? "shown" : "hidden"} whileInView="shown" onViewportEnter={onEnter} whileHover={reduce ? undefined : "open"} viewport={{ once: true, amount: 0.4 }} data-testid="craft-rose-frame">
      <motion.div className={box} variants={{ hidden: {}, shown: {}, open: {} }}>
        <motion.img src={BASE} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" className="h-full w-full max-w-none select-none" variants={grow} data-testid="rose-garland" />
        {ROSES.map(([id, left, top, w, h]) => <Rose key={id} id={id} left={left} top={top} w={w} h={h} settled={settled} />)}
      </motion.div>
      <p className="relative whitespace-nowrap font-display text-2xl italic text-bordeaux [text-shadow:0_0_3px_#FAF8F4,0_0_6px_#FAF8F4,0_0_10px_#FAF8F4,0_0_14px_#FAF8F4] sm:text-3xl" data-testid="craft-sentiment">{text}</p>
      <motion.img src={BASE} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" className={`${box} max-w-none select-none`} style={{ WebkitMaskImage: WEAVE, maskImage: WEAVE }} variants={grow} />
      {!reduce && <Petal />}
    </motion.div>
  );
}
