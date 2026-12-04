import { createContext, createElement, useCallback, useContext, useEffect, useState } from "react";
import { API } from "@/lib/site";
import { DEFAULT_CONTENT } from "@/lib/defaults";

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

export function deepMerge(base, over) {
  if (!isObj(base) || !isObj(over)) return over === undefined ? base : over;
  const out = { ...base };
  Object.keys(over).forEach((k) => {
    out[k] = isObj(base[k]) && isObj(over[k]) ? deepMerge(base[k], over[k]) : over[k];
  });
  return out;
}

const Ctx = createContext({ content: DEFAULT_CONTENT, live: false, refresh: () => {} });

export function ContentProvider({ children }) {
  const [state, setState] = useState({ content: DEFAULT_CONTENT, live: false });

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`${API}/content`, { cache: "no-store" });
      if (!res.ok) throw new Error("content");
      const json = await res.json();
      const data = isObj(json?.content) ? json.content : {};
      setState({ content: deepMerge(DEFAULT_CONTENT, data), live: res.headers.get("x-mz-offline") !== "1" });
    } catch {
      setState((s) => ({ ...s, live: false }));
    }
  }, []);

  useEffect(() => {
    if (!API.startsWith("http")) return undefined;
    refresh();
    return undefined;
  }, [refresh]);

  return createElement(Ctx.Provider, { value: { ...state, refresh } }, children);
}

export const useContent = () => useContext(Ctx);
