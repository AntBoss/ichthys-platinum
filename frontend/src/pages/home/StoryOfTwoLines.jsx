import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
import { EASE, mediaUrl, paragraphs } from "@/lib/site";
import { MaskLine, Reveal } from "@/components/Motion";
import { PaveIllustration } from "@/pages/home/PaveIllustration";

const W = 1125;
const H = 511;
const HER = "M6,314 L24,297 L36,286 L48,278 L60,271 L72,263 L84,251 L96,236 L108,224 L120,210 L132,198 L144,186 L156,174 L168,164 L180,154 L192,144 L204,135 L216,126 L228,118 L240,110 L252,103 L264,96 L276,90 L288,84 L300,78 L312,74 L324,70 L336,66 L348,62 L360,58 L372,56 L384,53 L396,51 L408,49 L420,48 L432,47 L444,46 L456,46 L468,47 L480,47 L492,48 L504,50 L516,52 L528,54 L540,57 L552,60 L564,63 L576,66 L588,71 L600,75 L612,80 L624,85 L636,90 L648,96 L660,102 L672,109 L684,116 L696,124 L708,132 L720,140 L732,148 L744,158 L756,168 L768,178 L780,190 L792,201 L804,212 L816,224 L828,237 L840,250 L852,262 L923,340 L935,351 L947,362 L959,372 L971,382 L983,392 L995,400 L1007,408 L1019,414 L1031,421 L1043,426 L1055,432 L1067,436 L1079,438 L1091,438 L1101,438 L1121,438";
const HIS = "M6,287 L24,302 L36,312 L48,319 L60,324 L72,329 L84,340 L96,350 L108,360 L120,369 L132,378 L144,386 L156,393 L168,400 L180,406 L192,412 L204,418 L216,422 L228,427 L240,432 L252,436 L264,440 L276,443 L288,446 L300,449 L312,452 L324,454 L336,456 L348,458 L360,460 L372,461 L384,462 L396,463 L408,464 L420,464 L432,464 L444,464 L456,464 L468,464 L480,462 L492,462 L504,460 L516,460 L528,458 L540,456 L552,454 L564,452 L576,450 L588,447 L600,444 L612,441 L624,438 L636,434 L648,431 L660,427 L672,422 L684,418 L696,414 L708,408 L720,404 L732,398 L744,393 L756,387 L768,380 L780,374 L792,368 L804,360 L816,353 L828,344 L840,336 L852,328 L923,268 L935,258 L947,246 L959,236 L971,224 L983,212 L995,200 L1007,188 L1019,175 L1031,162 L1043,150 L1055,138 L1067,131 L1079,127 L1088,126 L1110,124";

const DRAW = 2.8;
const HIS_START = 3.4;
const UNION = 6.8;
const PAVE = 9.8;
const END = 13.4;
// Diamond positions on the pendant photograph (% of image box) and sparkle size in px.
const SPARKS = [[6, 58, 13], [20, 51, 15], [34, 88, 14], [40, 69, 16], [53, 49, 14], [62, 18, 13], [66, 41, 14], [67, 32, 26], [84, 23, 14]];
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const stageOf = (v) => (v >= PAVE ? 4 : v >= UNION ? 3 : v >= HIS_START ? 2 : v > 0 ? 1 : 0);

function Arc({ id, d, src, length }) {
  return (
    <>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          {/* Butt caps: no dot before the line begins and no rounded blob racing ahead of the stroke. */}
          <motion.path d={d} fill="none" stroke="#fff" strokeWidth="78" strokeLinecap="butt" strokeLinejoin="round" style={{ pathLength: length }} />
        </mask>
      </defs>
      <image href={src} width={W} height={H} mask={`url(#${id})`} />
    </>
  );
}

const Label = ({ show, children, className, testid }) => (
  <motion.p className={`pointer-events-none absolute font-display text-lg italic text-bordeaux sm:text-2xl ${className}`} initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 8 }} transition={{ duration: 1.2, ease: EASE }} data-testid={testid}>
    {children}
  </motion.p>
);

const ctrl = "inline-flex items-center gap-2 text-[0.66rem] uppercase tracking-[0.26em] transition-colors hover:text-bordeaux";

export function StoryOfTwoLines({ s, asPage = false, showPageLink = false }) {
  const ref = useRef(null);
  const controls = useRef(null);
  const started = useRef(false);
  const uid = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const t = useMotionValue(0);
  const herLen = useTransform(t, (v) => ease(clamp(v / DRAW)));
  const hisLen = useTransform(t, (v) => ease(clamp((v - HIS_START) / DRAW)));
  // Emblem → pendant: a slow overlapping dissolve. The emblem softens and recedes while the pendant settles in from a gentle blur.
  const emblemFade = useTransform(t, (v) => ease(clamp((v - PAVE) / 2.2)));
  const paveIn = useTransform(t, (v) => ease(clamp((v - PAVE - 0.7) / 2.6)));
  const emblemOpacity = useTransform(emblemFade, (v) => 1 - v);
  const emblemScale = useTransform(emblemFade, (v) => 1 - 0.06 * v);
  const emblemBlur = useTransform(emblemFade, (v) => `blur(${(v * 6).toFixed(2)}px)`);
  const paveOpacity = paveIn;
  const paveScale = useTransform(paveIn, (v) => 1.05 - 0.05 * v);
  const paveBlur = useTransform(paveIn, (v) => `blur(${((1 - v) * 8).toFixed(2)}px)`);
  const signatureOpacity = useTransform(t, [UNION, UNION + 1.4, PAVE, PAVE + 1.1], [0, 1, 1, 0]);
  const captionOpacity = useTransform(t, [PAVE + 1.3, PAVE + 2.8], [0, 1]);
  const [stage, setStage] = useState(0);
  const pave = mediaUrl(s.paveImage);
  const Heading = asPage ? "h1" : "h2";

  useMotionValueEvent(t, "change", (v) => setStage(stageOf(v)));

  const start = () => {
    controls.current?.stop();
    if (t.get() >= END) t.set(0);
    controls.current = animate(t, END, { duration: END - t.get(), ease: "linear" });
  };
  const replay = () => {
    t.set(0);
    start();
  };

  useEffect(() => {
    if (reduce) {
      t.set(END);
      return undefined;
    }
    if (inView && !started.current) {
      started.current = true;
      start();
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce]);

  useEffect(() => () => controls.current?.stop(), []);

  return (
    <section id="the-story-of-two-lines" className={`relative overflow-hidden bg-ivory ${asPage ? "pb-28 pt-36 lg:pb-40 lg:pt-48" : "py-28 lg:py-44"}`} aria-labelledby="two-lines-title" data-testid="two-lines-section">
      <div className="shell">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal><p className="eyebrow mb-8">{s.eyebrow}</p></Reveal>
          <Heading id="two-lines-title" className="font-display text-[clamp(2.6rem,6.5vw,6rem)] font-light leading-[0.95]">
            <MaskLine inView>The Story</MaskLine>
            <MaskLine inView delay={0.12} className="italic text-bordeaux">of Two Lines</MaskLine>
          </Heading>
          <Reveal delay={0.2}><p className="lede mt-10 text-ink/85">{s.intro}</p></Reveal>
        </div>

        <div ref={ref} className="relative mx-auto mt-20 max-w-5xl pb-32 pt-14 sm:pb-20 sm:pt-16" data-testid="two-lines-stage" data-stage={stage}>
          <Label show={stage >= 1 && stage < 3} className="left-[18%] top-0 sm:left-[24%]" testid="label-her-line">{s.herLabel}</Label>
          <Label show={stage >= 2 && stage < 3} className="bottom-20 left-[30%] sm:bottom-6 sm:left-[36%]" testid="label-his-line">{s.hisLabel}</Label>

          <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
            <motion.svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="img" aria-label="The Maison Zair Ichthys emblem: the upper arc drawn by her, the lower arc drawn by its creator" initial={false} style={{ opacity: emblemOpacity, scale: emblemScale, filter: emblemBlur }}>
              <Arc id={`her-${uid}`} d={HER} src="/emblem/her-line.png?v=7" length={herLen} />
              <Arc id={`his-${uid}`} d={HIS} src="/emblem/his-line.png?v=7" length={hisLen} />
            </motion.svg>
            <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: paveOpacity, scale: paveScale, filter: paveBlur }} data-testid="two-lines-pave">
              {pave ? (
                <div className="relative mx-auto h-full" style={{ aspectRatio: "1280 / 1186" }}>
                  <img src={pave} alt="The Ichthys in platinum: the marquise body framed by natural pavé diamonds, with its two-leaf tail" className="h-full w-full object-contain" />
                  {stage >= 4 && (
                    <>
                      <span className="pave-glint" style={{ WebkitMaskImage: `url("${pave}")`, maskImage: `url("${pave}")` }} aria-hidden="true" data-testid="two-lines-pave-glint"><i /></span>
                      {SPARKS.map(([x, y, sz]) => (
                        <svg key={`${x}-${y}`} viewBox="-10 -10 20 20" className="pave-spark" style={{ left: `${x}%`, top: `${y}%`, width: sz, height: sz, animationDelay: `${(1.6 + 9 * (0.06 + 0.52 * (x / 100))).toFixed(2)}s` }} aria-hidden="true">
                          <path d="M0,-10 L1.4,-1.4 L10,0 L1.4,1.4 L0,10 L-1.4,1.4 L-10,0 L-1.4,-1.4 Z" fill="#fff" />
                        </svg>
                      ))}
                    </>
                  )}
                </div>
              ) : <PaveIllustration width={W} height={H} />}
            </motion.div>
          </div>

          <div className="absolute inset-x-0 bottom-0 grid text-center" aria-live="polite">
            <motion.p className="col-start-1 row-start-1 font-display text-xl italic text-ink sm:text-3xl" style={{ opacity: signatureOpacity }} aria-hidden={stage >= 4} data-testid="two-lines-signature">{s.signature}</motion.p>
            <motion.p className="col-start-1 row-start-1 font-display text-xl italic text-ink sm:text-3xl" style={{ opacity: captionOpacity }} aria-hidden={stage < 4} data-testid="two-lines-pave-caption">{s.paveCaption}</motion.p>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-5xl justify-center">
          <button type="button" onClick={replay} className={`${ctrl} text-ink`} data-testid="two-lines-replay"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.2} /> Restart</button>
        </div>

        <div className="mx-auto mt-24 grid max-w-5xl gap-10 lg:grid-cols-12">
          <p className="eyebrow-muted lg:col-span-3">The Emblem</p>
          <div className="space-y-6 lg:col-span-9">
            {paragraphs(s.text).map((p, i) => (
              <Reveal key={i} delay={i * 0.08}><p className={i === 0 ? "lede text-ink" : "body-copy text-lg"}>{p}</p></Reveal>
            ))}
            {showPageLink && (
              <Reveal className="pt-6">
                <Link to="/the-story-of-two-lines" className="link-line" data-testid="two-lines-page-link">The full story <ArrowRight className="h-3.5 w-3.5" strokeWidth={1} /></Link>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
