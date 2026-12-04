import { useContent } from "@/lib/content";

export function Availability({ className = "" }) {
  const { content, live } = useContent();
  const status = live ? content.product.availability : "Please enquire";
  return (
    <p className={`inline-flex items-center gap-3 border border-bordeaux/40 px-4 py-2 text-[0.66rem] uppercase tracking-[0.28em] text-bordeaux ${className}`} data-testid="availability-status">
      <span className="h-1.5 w-1.5 rotate-45 bg-bordeaux" aria-hidden="true" />
      <span className="sr-only">Availability: </span>
      {status}
    </p>
  );
}
