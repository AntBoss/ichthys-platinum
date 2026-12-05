import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
// Each spray blooms outward from its principal rose: the line work is revealed in a widening circle while the flower unfurls.
const bloom = (at, rotate) => ({
  hidden: { opacity: 0, scale: 0.86, rotate, clipPath: `circle(0% at ${at})` },
  shown: { opacity: 0.85, scale: 1, rotate: 0, clipPath: `circle(150% at ${at})` },
});

const Spray = ({ name, at, rotate, delay, className }) => (
  <motion.img
    src={`/ornaments/${name}.webp`}
    alt=""
    aria-hidden="true"
    draggable="false"
    loading="lazy"
    decoding="async"
    className={`pointer-events-none absolute h-auto select-none ${className}`}
    style={{ transformOrigin: at }}
    variants={bloom(at, rotate)}
    transition={{ duration: 2.6, delay, ease: EASE }}
    data-testid={`rose-${name}`}
  />
);

// "Life is sweeter with you", embraced by two sprays of burgundy roses that bloom open the first time they are seen.
export function RoseFrame({ text }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="relative mt-12 block w-full max-w-md px-14 py-20 text-center sm:px-16 sm:py-24" initial={reduce ? "shown" : "hidden"} whileInView="shown" viewport={{ once: true, amount: 0.3 }} data-testid="craft-rose-frame">
      <Spray name="rose-left" at="47% 76%" rotate={-8} delay={0.1} className="bottom-0 left-0 w-[34%] max-w-[150px] sm:w-[150px]" />
      <Spray name="rose-right" at="73% 18%" rotate={8} delay={0.55} className="right-0 top-0 w-[34%] max-w-[150px] sm:w-[150px]" />
      <p className="relative whitespace-nowrap font-display text-2xl italic text-bordeaux sm:text-3xl" data-testid="craft-sentiment">{text}</p>
    </motion.div>
  );
}
