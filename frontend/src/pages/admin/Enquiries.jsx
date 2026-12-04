import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, Trash2 } from "lucide-react";
import { admin, errMsg } from "@/lib/adminApi";

const STATUSES = ["new", "in_progress", "responded", "archived"];

const toCsv = (rows) => {
  const cols = ["reference", "created_at", "name", "email", "phone", "country", "preferred_contact", "subject", "message", "status", "consent_version", "consent_at"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
};

export function Enquiries() {
  const [rows, setRows] = useState([]);
  const load = async () => {
    try {
      const { data } = await admin.get("/admin/enquiries");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };
  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    await admin.patch(`/admin/enquiries/${id}`, { status });
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
  };
  const remove = async (id) => {
    if (!window.confirm("Permanently delete this enquiry? Use this for data-deletion requests.")) return;
    await admin.delete(`/admin/enquiries/${id}`);
    setRows((r) => r.filter((x) => x.id !== id));
    toast.success("Enquiry deleted");
  };
  const exportCsv = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
    a.download = "maison-zair-enquiries.csv";
    a.click();
  };

  return (
    <div data-testid="admin-enquiries">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-stone">{rows.length} enquiries</p>
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em]" data-testid="enquiries-export"><Download className="h-3.5 w-3.5" /> Export CSV</button>
      </div>
      {!rows.length && <p className="body-copy">No enquiries yet.</p>}
      <div className="space-y-4">
        {rows.map((r) => (
          <article key={r.id} className="border border-hairline bg-ivory p-5" data-testid={`enquiry-row-${r.reference}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-display text-2xl">{r.name}</p>
                <p className="text-sm"><a className="hover:text-bordeaux" href={`mailto:${r.email}`}>{r.email}</a>{r.phone && ` · ${r.phone}`}{r.country && ` · ${r.country}`}</p>
                <p className="mt-1 text-xs text-stone">{r.reference} · {new Date(r.created_at).toLocaleString()} · prefers {r.preferred_contact} · consent {r.consent_version}</p>
              </div>
              <div className="flex items-center gap-3">
                <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="border border-hairline bg-transparent px-2 py-1 text-xs" aria-label="Status" data-testid={`enquiry-status-${r.reference}`}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                </select>
                <button type="button" onClick={() => remove(r.id)} aria-label="Delete enquiry" className="p-1 text-bordeaux" data-testid={`enquiry-delete-${r.reference}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone">{r.subject}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{r.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
