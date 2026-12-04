import { ASSETS, isVideo, mediaUrl } from "@/lib/site";

export function MarquiseClipDef() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="marquise-clip" clipPathUnits="objectBoundingBox">
          <path d="M0.5,0 C0.86,0.2 1,0.36 1,0.5 C1,0.64 0.86,0.8 0.5,1 C0.14,0.8 0,0.64 0,0.5 C0,0.36 0.14,0.2 0.5,0 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

export function Placeholder({ label, ratio = "aspect-[4/5]", className = "", testid }) {
  return (
    <div
      data-testid={testid || "media-placeholder"}
      role="img"
      aria-label={`Placeholder: ${label}`}
      className={`relative ${ratio} w-full overflow-hidden border border-hairline bg-porcelain grain flex flex-col items-center justify-center gap-5 px-6 text-center ${className}`}
    >
      <img src={ASSETS.symbol} alt="" aria-hidden="true" className="w-14 opacity-20" loading="lazy" decoding="async" />
      <p className="font-display text-xl italic text-ink/80 max-w-[26ch] leading-snug">{label}</p>
      <span className="eyebrow-muted !text-[0.65rem]">Placeholder · Photograph forthcoming</span>
    </div>
  );
}

export function Frame({ src, alt = "", kind, label, ratio = "aspect-[4/5]", className = "", imgClass = "", priority = false, poster, captions, testid }) {
  const url = mediaUrl(src);
  if (!url) return <Placeholder label={label || alt} ratio={ratio} className={className} testid={testid} />;
  if (isVideo(url)) {
    return (
      <figure className={`relative ${ratio} w-full overflow-hidden bg-porcelain ${className}`} data-testid={testid}>
        <video className="h-full w-full object-cover" controls playsInline preload="none" poster={mediaUrl(poster) || undefined} aria-label={alt}>
          <source src={url} type={url.toLowerCase().includes(".webm") ? "video/webm" : "video/mp4"} />
          {captions && <track kind="captions" src={mediaUrl(captions)} srcLang="en" label="English" default />}
        </video>
      </figure>
    );
  }
  return (
    <figure className={`group relative ${ratio} w-full overflow-hidden bg-ivory ${className}`} data-testid={testid}>
      <img
        src={url}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={`h-full w-full object-cover mix-blend-multiply transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] ${imgClass}`}
      />
      {kind && (
        <figcaption className="absolute bottom-3 left-3 bg-ivory/85 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.24em] text-stone">
          {kind}
        </figcaption>
      )}
    </figure>
  );
}
