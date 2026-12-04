import { useState } from "react";
import { toast } from "sonner";
import { admin, errMsg } from "@/lib/adminApi";

export function Account() {
  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const change = async (e) => {
    e.preventDefault();
    try {
      await admin.post("/admin/password", pw);
      setPw({ current_password: "", new_password: "" });
      toast.success("Password updated");
    } catch (err) {
      toast.error(errMsg(err));
    }
  };
  const ping = async () => {
    try {
      const { data } = await admin.post("/admin/indexnow");
      toast[data.ok ? "success" : "error"](`IndexNow responded ${data.status}`);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };
  return (
    <div className="grid gap-12 lg:grid-cols-2" data-testid="admin-account">
      <form onSubmit={change} className="space-y-6 border border-hairline p-6">
        <p className="eyebrow">Change password</p>
        <div><label htmlFor="cp" className="field-label">Current password</label><input id="cp" type="password" autoComplete="current-password" className="field" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} data-testid="account-current-password" /></div>
        <div><label htmlFor="np" className="field-label">New password (min. 12 characters)</label><input id="np" type="password" autoComplete="new-password" minLength={12} className="field" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} data-testid="account-new-password" /></div>
        <button type="submit" className="btn-maison" data-testid="account-change-password">Update password</button>
      </form>
      <div className="space-y-6 border border-hairline p-6">
        <p className="eyebrow">Search engines</p>
        <p className="body-copy text-sm">After publishing meaningful updates on the live domain, notify Bing, Yandex and other IndexNow partners. Requires INDEXNOW_KEY and SITE_URL on the server and the key file at the site root.</p>
        <button type="button" onClick={ping} className="btn-maison" data-testid="account-indexnow">Notify IndexNow</button>
      </div>
    </div>
  );
}
