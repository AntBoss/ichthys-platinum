import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { admin, errMsg } from "@/lib/adminApi";
import { ASSETS } from "@/lib/site";

export default function AdminLogin() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await admin.post("/auth/login", form);
      nav("/admin");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-porcelain px-5">
      <Helmet><title>Administration — Maison Zair</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <form onSubmit={submit} className="w-full max-w-sm border border-hairline bg-ivory p-10" data-testid="admin-login-form">
        <img src={ASSETS.logo} alt="Zair" className="mx-auto h-5" />
        <p className="eyebrow mt-8 text-center">Private Administration</p>
        <div className="mt-10 space-y-6">
          <div><label htmlFor="a-email" className="field-label">Email</label><input id="a-email" type="email" autoComplete="username" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="admin-login-email" /></div>
          <div><label htmlFor="a-pass" className="field-label">Password</label><input id="a-pass" type="password" autoComplete="current-password" className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="admin-login-password" /></div>
        </div>
        <p aria-live="polite" className="mt-5 min-h-5 text-sm text-bordeaux" data-testid="admin-login-error">{error}</p>
        <button type="submit" disabled={busy} className="btn-maison mt-4 w-full" data-testid="admin-login-submit">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
