import axios from "axios";
import { API } from "@/lib/site";

export const admin = axios.create({ baseURL: API, withCredentials: true });

admin.interceptors.response.use(
  (r) => r,
  async (error) => {
    const cfg = error.config;
    if (error.response?.status === 401 && cfg && !cfg._retry && !cfg.url.includes("/auth/")) {
      cfg._retry = true;
      try {
        await axios.post(`${API}/auth/refresh`, {}, { withCredentials: true });
        return admin(cfg);
      } catch {
        /* fall through */
      }
    }
    return Promise.reject(error);
  },
);

export function errMsg(e) {
  const d = e?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x?.msg).filter(Boolean).join(" ");
  return e?.message || "Something went wrong.";
}
