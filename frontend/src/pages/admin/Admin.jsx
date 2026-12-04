import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { admin, errMsg } from "@/lib/adminApi";
import { API, ASSETS } from "@/lib/site";
import { DEFAULT_CONTENT } from "@/lib/defaults";
import { deepMerge, useContent } from "@/lib/content";
import { Editor } from "@/pages/admin/Editor";
import { Enquiries } from "@/pages/admin/Enquiries";
import { Account } from "@/pages/admin/Account";

const SECTIONS = [
  ["product", "The Ichthys"], ["home", "Home"], ["brand", "Brand & Logos"], ["making", "The Making Of"],
  ["presentation", "The Presentation"], ["maison", "The Maison"], ["contact", "Contact"], ["seo", "SEO"], ["legal", "Legal"],
];
const TABS = [...SECTIONS, ["enquiries", "Enquiries"], ["account", "Account"]];

export default function Admin() {
  const nav = useNavigate();
  const { refresh } = useContent();
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("product");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await admin.get("/auth/me").catch(async () => {
          await admin.post("/auth/refresh");
          return admin.get("/auth/me");
        });
        setUser(me.data);
        const res = await fetch(`${API}/content`, { cache: "no-store" });
        if (!res.ok) {
          toast.error("Could not load the published content. Please reload before editing.");
          return;
        }
        const json = await res.json();
        setData(deepMerge(DEFAULT_CONTENT, json?.content || {}));
      } catch {
        nav("/admin/login");
      }
    })();
  }, [nav]);

  const save = async () => {
    setSaving(true);
    try {
      await admin.put("/admin/content", { data });
      await refresh();
      toast.success("Published");
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };
  const logout = async () => {
    await admin.post("/auth/logout");
    nav("/admin/login");
  };

  if (!user || !data) return <main className="flex min-h-screen items-center justify-center text-sm text-stone">Verifying access…</main>;
  const isSection = SECTIONS.some(([k]) => k === tab);

  return (
    <main className="min-h-screen bg-porcelain" data-testid="admin-dashboard">
      <Helmet><title>Administration — Maison Zair</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <header className="sticky top-0 z-30 border-b border-hairline bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-4"><img src={ASSETS.logo} alt="Zair" className="h-4" /><span className="eyebrow hidden sm:inline">Administration</span></div>
          <div className="flex items-center gap-5 text-[0.65rem] uppercase tracking-[0.22em]">
            <Link to="/" target="_blank" className="hover:text-bordeaux">View site</Link>
            <button type="button" onClick={logout} className="hover:text-bordeaux" data-testid="admin-logout">Sign out</button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {TABS.map(([k, label]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`whitespace-nowrap px-3 py-2 text-left text-sm ${tab === k ? "bg-ivory text-bordeaux" : "hover:text-bordeaux"}`} data-testid={`admin-tab-${k}`}>{label}</button>
          ))}
        </nav>
        <section className="min-w-0 border border-hairline bg-ivory p-5 sm:p-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display text-3xl">{TABS.find(([k]) => k === tab)[1]}</h1>
            {isSection && <button type="button" onClick={save} disabled={saving} className="btn-maison !py-3" data-testid="admin-save">{saving ? "Publishing…" : "Save & publish"}</button>}
          </div>
          {isSection && <Editor k={tab} value={data[tab]} id={tab} onChange={(v) => setData({ ...data, [tab]: v })} />}
          {tab === "enquiries" && <Enquiries />}
          {tab === "account" && <Account />}
        </section>
      </div>
    </main>
  );
}
