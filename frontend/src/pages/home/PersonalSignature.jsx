import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Reveal, MaskLine } from "@/components/Motion";
import { TapHint } from "@/pages/home/BoxOpening";

const FRONT = "https://customer-assets-eiarnc6j.emergentagent.net/job_ichthys-platinum--39qb730y/artifacts/ffd17a175eb29d9b_Gemini_Generated_Image_7utogn7utogn7uto.webp";
const BACK = "https://customer-assets-eiarnc6j.emergentagent.net/job_ichthys-platinum--39qb730y/artifacts/a6b6c503c5ce2b32_Gemini_Generated_Image_3dgb6q3dgb6q3dgb.webp";
const face = "absolute inset-0 h-full w-full object-cover [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

// The platinum lobster clasp: one side carries a C, the other a T. A tap turns it over.
function Clasp() {
  const reduce = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [verb] = useState(() => (typeof window !== "undefined" && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ? "Click" : "Tap"));
  return (
    <button type="button" onClick={() => setFlipped((f) => !f)} aria-label={flipped ? "Turn the clasp to show the C" : "Turn the clasp to show the T"} className="relative block aspect-[4/3] w-full cursor-pointer [perspective:1800px] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bordeaux" data-testid="clasp-flip-toggle">
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" initial={false} animate={{ rotateY: flipped ? 180 : 0, scale: [1, 0.94, 1] }} transition={reduce ? { duration: 0 } : { duration: 1.6, ease: [0.65, 0, 0.35, 1] }}>
        <img src={FRONT} alt="The platinum lobster clasp, engraved with the initial C" loading="lazy" decoding="async" className={face} data-testid="clasp-front" />
        <img src={BACK} alt="The reverse of the platinum lobster clasp, engraved with the initial T" loading="lazy" decoding="async" className={`${face} [transform:rotateY(180deg)]`} data-testid="clasp-back" />
      </motion.div>
      <TapHint key={flipped ? "back" : "front"} label={`${verb} to turn`} testId="clasp-flip-hint" />
    </button>
  );
}

export function PersonalSignature() {
  return (
    <section className="relative isolate overflow-x-clip py-28 lg:py-40" data-testid="home-signature">
      <div className="shell">
        <Reveal className="mx-auto max-w-3xl">
          <Clasp />
        </Reveal>
        <div className="mx-auto mt-16 max-w-xl text-center">
          <Reveal><p className="eyebrow mb-8">The Clasp</p></Reveal>
          <h2 className="font-display text-[clamp(2.2rem,4.6vw,4rem)] font-light leading-tight" data-testid="signature-heading">
            <MaskLine inView>A Personal <span className="italic text-bordeaux">Signature</span></MaskLine>
          </h2>
          <Reveal delay={0.15}>
            <p className="body-copy mt-8" data-testid="signature-text">
              Delicately engraved upon the platinum lobster clasp are her initials. A discreet yet deeply personal detail, forever connecting the piece to the woman for whom it was conceived. A signature hidden in plain sight, belonging uniquely to her.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
