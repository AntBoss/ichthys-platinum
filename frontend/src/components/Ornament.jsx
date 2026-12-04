import { motion, useReducedMotion } from "framer-motion";
import { EASE } from "@/lib/site";

// Decorative engraved fish & coral. The parent section needs `relative isolate overflow-x-clip`
// so the ornament sits behind content (z -1) on the section's own background.
const OFFSET = { left: { x: -90 }, right: { x: 90 }, bottom: { y: 50 } };

export function Ornament({ name, from = "right", opacity = 0.6, className = "", flip = false, delay = 0 }) {
  const reduce = useReducedMotion();
  const motionClass = from === "bottom" ? "orn-sway" : "orn-drift";
  return (
    <motion.div
      aria-hidden="true"
      className={`orn ${motionClass} ${className}`}
      initial={reduce ? false : { opacity: 0, ...OFFSET[from] }}
      whileInView={{ opacity, x: 0, y: 0 }}
      animate={reduce ? { opacity } : undefined}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 2.4, ease: EASE, delay }}
      data-testid={`ornament-${name}`}
    >
      <img src={`/ornaments/${name}.webp`} alt="" loading="lazy" decoding="async" draggable="false" style={flip ? { scale: "-1 1" } : undefined} />
    </motion.div>
  );
}
