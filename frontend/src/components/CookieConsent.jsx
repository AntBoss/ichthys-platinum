import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const KEY = "mz-consent-v1";

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
};

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [gpc, setGpc] = useState(false);

  useEffect(() => {
    const signal = navigator.globalPrivacyControl === true;
    setGpc(signal);
    if (!read()) {
      if (signal) localStorage.setItem(KEY, JSON.stringify({ analytics: false, gpc: true, at: new Date().toISOString() }));
      else setOpen(true);
    }
    const reopen = () => setOpen(true);
    window.addEventListener("mz:cookie-preferences", reopen);
    return () => window.removeEventListener("mz:cookie-preferences", reopen);
  }, []);

  const save = (analytics) => {
    localStorage.setItem(KEY, JSON.stringify({ analytics, gpc, at: new Date().toISOString() }));
    setOpen(false);
  };

  if (!open) return null;
  return (
    <div role="dialog" aria-label="Privacy preferences" data-testid="cookie-consent" className="fixed inset-x-3 bottom-3 z-[60] border border-hairline bg-ivory/95 p-6 backdrop-blur-md sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-md">
      <p className="eyebrow mb-3">Privacy</p>
      <p className="text-sm leading-relaxed text-ink/85">
        This website uses only the storage strictly necessary for it to function. No advertising or analytics trackers are active.
        Should optional analytics ever be introduced, they will remain off unless you accept them.
        {gpc && " Your browser's Global Privacy Control signal has been honoured."}{" "}
        <Link to="/cookie-policy" className="underline underline-offset-4 hover:text-bordeaux">Cookie Policy</Link>
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => save(false)} className="border border-ink py-3 text-[0.66rem] uppercase tracking-[0.26em] transition-colors hover:bg-ink hover:text-ivory" data-testid="cookie-reject">Reject non-essential</button>
        <button type="button" onClick={() => save(true)} className="border border-ink py-3 text-[0.66rem] uppercase tracking-[0.26em] transition-colors hover:bg-ink hover:text-ivory" data-testid="cookie-accept">Accept all</button>
      </div>
    </div>
  );
}
