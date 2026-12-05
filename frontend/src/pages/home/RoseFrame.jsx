import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const SRC = "/ornaments/rose-garland.webp";
// The vine grows from left to right, as if it were being drawn through the words.
const grow = {
  hidden: { clipPath: "inset(0 100% 0 0)", opacity: 0 },
  shown: { clipPath: "inset(0 0% 0 0)", opacity: 0.7, transition: { duration: 2.6, ease: EASE } },
};
// Thin windows where the vine passes in front of the letters, so it reads as woven through them.
const WEAVE = "linear-gradient(90deg, transparent 0 22%, #000 22.5% 25%, transparent 25.5% 31%, #000 31.5% 34%, transparent 34.5% 57%, #000 57.5% 60%, transparent 60.5% 72%, #000 72.5% 75%, transparent 75.5%)";
const garland = "pointer-events-none absolute left-1/2 top-1/2 h-auto w-[118%] max-w-none -translate-x-1/2 -translate-y-[46%] select-none";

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
        transition: { delay: 2.9, duration: 6.5, ease: "easeInOut", opacity: { delay: 2.9, duration: 6.5, times: [0, 0.12, 0.75, 1] } },
      },
    }}
    data-testid="rose-petal"
  >
    <path d="M3,22 C6,8 22,2 36,6 C33,18 20,28 3,22 Z" fill="rgba(101,28,50,0.08)" stroke="currentColor" strokeWidth="0.9" />
    <path d="M5,21 C14,17 24,12 33,7 M14,18 C16,15 17,13 17,10 M23,13 C25,12 27,11 28,9" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.7" />
  </motion.svg>
);

// "Life is sweeter with you", with a rose vine twined through the words.
export function RoseFrame({ text }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="relative mx-auto mt-2 w-fit px-6 py-6 sm:px-10" initial={reduce ? "shown" : "hidden"} whileInView="shown" viewport={{ once: true, amount: 0.4 }} data-testid="craft-rose-frame">
      <motion.img src={SRC} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" className={garland} variants={grow} data-testid="rose-garland" />
      <p className="relative whitespace-nowrap font-display text-2xl italic text-bordeaux [text-shadow:0_0_3px_#FAF8F4,0_0_6px_#FAF8F4,0_0_10px_#FAF8F4,0_0_14px_#FAF8F4] sm:text-3xl" data-testid="craft-sentiment">{text}</p>
      <motion.img src={SRC} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" className={garland} style={{ WebkitMaskImage: WEAVE, maskImage: WEAVE }} variants={grow} />
      {!reduce && <Petal />}
    </motion.div>
  );
}
