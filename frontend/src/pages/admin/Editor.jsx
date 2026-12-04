import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { admin, errMsg } from "@/lib/adminApi";
import { AVAILABILITY, isVideo, mediaUrl } from "@/lib/site";

const MEDIA_KEY = /^(logo|symbol|image|src|media|poster|captions|.*Image|.*Media|.*Poster)$/;
const LONG_KEY = /(text|body|description|statement|transcript|summary|intro|^a$|value)/i;
const human = (k) => String(k).replace(/([A-Z])/g, " $1").replace(/_/g, " ").replace(/^./, (s) => s.toUpperCase());
const blank = (v) => (typeof v === "string" ? "" : typeof v === "boolean" ? false : Array.isArray(v) ? [] : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : v);

function MediaInput({ value, onChange, id }) {
  const [busy, setBusy] = useState(false);
  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await admin.post("/admin/upload", fd);
      onChange(data.url);
      toast.success("Uploaded. Remember to save.");
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };
  const url = mediaUrl(value);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {url && !isVideo(url) && !url.endsWith(".vtt") && <img src={url} alt="" className="h-16 w-16 border border-hairline object-cover" />}
      <input id={id} className="field flex-1 text-sm" value={value} onChange={(e) => onChange(e.target.value)} placeholder="URL, or upload a file" />
      <label className="inline-flex cursor-pointer items-center gap-2 border border-ink px-4 py-2 text-[0.62rem] uppercase tracking-[0.22em] hover:bg-ink hover:text-ivory" data-testid={`upload-${id}`}>
        <Upload className="h-3.5 w-3.5" strokeWidth={1.2} /> {busy ? "Uploading…" : "Upload"}
        <input type="file" className="sr-only" accept="image/*,video/mp4,video/webm,.vtt" onChange={upload} disabled={busy} />
      </label>
    </div>
  );
}

function Leaf({ k, value, onChange, id }) {
  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-[#651C32]" checked={value} onChange={(e) => onChange(e.target.checked)} data-testid={`field-${id}`} /> {human(k)}
      </label>
    );
  }
  let input;
  if (k === "availability") {
    input = (
      <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} data-testid={`field-${id}`}>
        {AVAILABILITY.map((a) => <option key={a}>{a}</option>)}
      </select>
    );
  } else if (MEDIA_KEY.test(k)) input = <MediaInput id={id} value={value || ""} onChange={onChange} />;
  else if (LONG_KEY.test(k) || (value || "").length > 90)
    input = <textarea id={id} rows={Math.min(14, Math.max(3, Math.ceil((value || "").length / 90)))} className="field resize-y text-sm leading-relaxed" value={value} onChange={(e) => onChange(e.target.value)} data-testid={`field-${id}`} />;
  else input = <input id={id} className="field text-sm" value={value ?? ""} onChange={(e) => onChange(e.target.value)} data-testid={`field-${id}`} />;
  return (
    <div>
      <label htmlFor={id} className="field-label">{human(k)}</label>
      {input}
    </div>
  );
}

function ArrayEditor({ k, value, onChange, id }) {
  const move = (i, d) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <fieldset className="border border-hairline p-4 sm:p-6">
      <legend className="px-2 eyebrow">{human(k)}</legend>
      <div className="space-y-6">
        {value.map((item, i) => (
          <div key={i} className="border-l-2 border-bordeaux/30 pl-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs tracking-[0.2em] text-stone">{String(i + 1).padStart(2, "0")}</span>
              <div className="flex gap-1">
                <button type="button" aria-label="Move up" disabled={!i} onClick={() => move(i, -1)} className="p-1.5 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label="Move down" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="p-1.5 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, x) => x !== i))} className="p-1.5 text-bordeaux" data-testid={`remove-${id}-${i}`}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <Editor k={k} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} id={`${id}-${i}`} />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...value, blank(value[0] ?? "")])} className="mt-6 inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em] text-bordeaux" data-testid={`add-${id}`}>
        <Plus className="h-3.5 w-3.5" /> Add entry
      </button>
    </fieldset>
  );
}

export function Editor({ k, value, onChange, id }) {
  if (Array.isArray(value)) return <ArrayEditor k={k} value={value} onChange={onChange} id={id} />;
  if (value && typeof value === "object") {
    return (
      <div className="space-y-6">
        {Object.entries(value).map(([ck, cv]) => (
          <Editor key={ck} k={ck} value={cv} id={`${id}-${ck}`} onChange={(v) => onChange({ ...value, [ck]: v })} />
        ))}
      </div>
    );
  }
  return <Leaf k={k} value={value} onChange={onChange} id={id} />;
}
