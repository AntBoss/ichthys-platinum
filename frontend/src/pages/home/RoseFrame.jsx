import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const GROW = 3.4;
const DELAY = 0.5;
const BASE = "/ornaments/rose-garland-base.webp";
// The vine grows from left to right, as if it were being drawn through the words.
const grow = {
  hidden: { clipPath: "inset(0 100% 0 0)", opacity: 0 },
  shown: { clipPath: "inset(0 0% 0 0)", opacity: 0.6, transition: { duration: GROW, delay: DELAY, ease: EASE } },
};
// Thin windows where the vine passes in front of the letters, so it reads as woven through them.
const WEAVE = "linear-gradient(90deg, transparent 0 22%, #000 22.5% 25%, transparent 25.5% 31%, #000 31.5% 34%, transparent 34.5% 57%, #000 57.5% 60%, transparent 60.5% 72%, #000 72.5% 75%, transparent 75.5%)";
// The roses on the vine, as [file, left%, top%, width%, height%] of the garland. Each blooms as the vine reaches it.
const ROSES = [["l", 1.86, 3.79, 8.64, 45.5], ["lb", 10.84, 1.9, 4.23, 25.59], ["m", 49.28, 19.91, 3.9, 22.75], ["r", 91.96, 24.64, 8.04, 46.45]];

const Rose = ({ id, left, top, w, h, settled, open }) => (
  <motion.img
    src={`/ornaments/rose-g-${id}.webp`}
    alt=""
    aria-hidden="true"
    draggable="false"
    className="absolute max-w-none select-none"
    style={{ left: `${left}%`, top: `${top}%`, width: `${w}%`, height: `${h}%` }}
    animate={settled ? (open ? "open" : "shown") : undefined}
    variants={{
      hidden: { opacity: 0, scale: 0.4, rotate: -25 },
      shown: { opacity: 0.7, scale: 1, rotate: 0, transition: { duration: settled ? 1.1 : 1.6, delay: settled ? 0 : DELAY + GROW * 0.55 * ((left + w / 2) / 100), ease: EASE } },
      open: { opacity: 0.85, scale: 1.16, rotate: 6, transition: { duration: 1.1, ease: EASE } },
    }}
    data-testid={`rose-bloom-${id}`}
  />
);

// A line-drawn petal resting on the vine beneath the right-hand rose. Clicking or tapping the phrase lets it fall; a new one settles in its place.
const PetalShape = (props) => (
  <motion.svg viewBox="0 0 40 30" aria-hidden="true" className="pointer-events-none absolute left-[93.5%] top-[63%] w-[4.6%] text-bordeaux" {...props}>
    <path d="M3,22 C6,8 22,2 36,6 C33,18 20,28 3,22 Z" fill="rgba(101,28,50,0.16)" stroke="currentColor" strokeWidth="1.1" />
    <path d="M5,21 C14,17 24,12 33,7 M14,18 C16,15 17,13 17,10 M23,13 C25,12 27,11 28,9" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.7" />
  </motion.svg>
);

const FALL = {
  opacity: [0.85, 0.85, 0.85, 0],
  x: ["0%", "-160%", "60%", "-220%", "-90%"],
  y: ["0%", "260%", "560%", "860%", "1150%"],
  rotate: [-10, 25, -15, 40, 10],
};

function Petal({ settled, drops }) {
  const [falling, setFalling] = useState(0);
  useEffect(() => {
    if (drops > 0) setFalling(drops);
  }, [drops]);
  return (
    <>
      <PetalShape
        style={{ rotate: -10 }}
        variants={{ hidden: { opacity: 0, scale: 0.4 }, shown: { opacity: 0.85, scale: 1, transition: { delay: DELAY + GROW * 0.9, duration: 1.4, ease: EASE } } }}
        animate={settled ? { opacity: falling ? 0 : 0.85, scale: 1, transition: { duration: falling ? 0 : 1.6, delay: falling ? 0 : 0.8 } } : undefined}
        data-testid="rose-petal"
      />
      {falling > 0 && (
        <PetalShape
          key={falling}
          initial={{ opacity: 0.85, x: "0%", y: "0%", rotate: -10 }}
          animate={FALL}
          transition={{ duration: 6.5, ease: "easeInOut", opacity: { duration: 6.5, times: [0, 0.2, 0.75, 1] } }}
          onAnimationComplete={() => setFalling(0)}
          data-testid="rose-petal-falling"
        />
      )}
    </>
  );
}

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
  const [open, setOpen] = useState(false);
  const [drops, setDrops] = useState(0);
  const touch = useRef(false);
  const onTap = () => {
    if (!settled) return;
    if (touch.current) setOpen((o) => !o);
    setDrops((d) => d + 1);
  };
  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`${text} Let a petal fall`}
      className="relative mx-auto mt-2 w-fit cursor-pointer px-3 py-6 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bordeaux sm:px-10"
      initial={reduce ? "shown" : "hidden"}
      whileInView="shown"
      onViewportEnter={onEnter}
      viewport={{ once: true, amount: 0.4 }}
      onPointerDown={(e) => { touch.current = e.pointerType !== "mouse"; }}
      onHoverStart={(e) => { if (e.pointerType === "mouse") setOpen(true); }}
      onHoverEnd={(e) => { if (e.pointerType === "mouse") setOpen(false); }}
      onClick={onTap}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(); } }}
      data-testid="craft-rose-frame"
    >
      <motion.div className={box} variants={{ hidden: {}, shown: {}, open: {} }}>
        <motion.img src={BASE} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" className="h-full w-full max-w-none select-none" variants={grow} data-testid="rose-garland" />
        {ROSES.map(([id, left, top, w, h]) => <Rose key={id} id={id} left={left} top={top} w={w} h={h} settled={settled} open={open && !reduce} />)}
        <Petal settled={settled || reduce} drops={reduce ? 0 : drops} />
      </motion.div>
      <p className="relative whitespace-nowrap font-display text-[1.6rem] italic text-bordeaux-deep [text-shadow:0_0_3px_#FAF8F4,0_0_6px_#FAF8F4,0_0_10px_#FAF8F4,0_0_16px_#FAF8F4,0_0_22px_#FAF8F4] sm:text-[2.1rem]" data-testid="craft-sentiment">{text}</p>
      <motion.img src={BASE} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" className={`${box} max-w-none select-none`} style={{ WebkitMaskImage: WEAVE, maskImage: WEAVE }} variants={grow} />
    </motion.div>
  );
}
