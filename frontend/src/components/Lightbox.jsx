import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { EASE, mediaUrl } from "@/lib/site";

export function Lightbox({ items, index, onChange, onClose }) {
  const open = index !== null && index >= 0;
  const item = open ? items[index] : null;
  const go = (d) => onChange((index + d + items.length) % items.length);

  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="h-[100svh] w-screen max-w-none border-0 bg-ivory p-0 sm:rounded-none [&>button]:hidden" data-testid="lightbox">
        <DialogTitle className="sr-only">{item?.label}</DialogTitle>
        <DialogDescription className="sr-only">{item?.alt}</DialogDescription>
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between px-6 py-5">
            <p className="eyebrow-muted">{String((index ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · {item?.label}</p>
            <button type="button" onClick={onClose} aria-label="Close gallery" data-testid="lightbox-close" className="p-2 hover:text-bordeaux"><X className="h-5 w-5" strokeWidth={1} /></button>
          </div>
          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence initial={false}>
              {item && (
                <motion.img
                  key={item.src}
                  src={mediaUrl(item.src)}
                  alt={item.alt}
                  className="absolute inset-0 m-auto max-h-full max-w-full object-contain mix-blend-multiply"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: EASE }}
                />
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between px-6 py-5">
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" data-testid="lightbox-prev" className="p-2 hover:text-bordeaux"><ChevronLeft className="h-6 w-6" strokeWidth={1} /></button>
            <p className="text-xs uppercase tracking-[0.24em] text-stone">{item?.kind}</p>
            <button type="button" onClick={() => go(1)} aria-label="Next image" data-testid="lightbox-next" className="p-2 hover:text-bordeaux"><ChevronRight className="h-6 w-6" strokeWidth={1} /></button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
