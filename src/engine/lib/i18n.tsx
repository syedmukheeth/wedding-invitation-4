"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang, Localized } from "../types";
import { UI, type UIKey } from "./ui-strings";

const RTL: readonly Lang[] = ["ur"];
const STORAGE_KEY = "invite-lang";

interface LangState {
  lang: Lang;
  languages: Lang[];
  dir: "ltr" | "rtl";
  setLang: (l: Lang) => void;
  /** Interface string. */
  t: (key: UIKey) => string;
  /** Content string from the wedding config, falling back to English. */
  pick: (value?: Localized) => string;
}

const LangContext = createContext<LangState | null>(null);

export function LangProvider({ languages, children }: { languages: Lang[]; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(languages[0]);

  // Restore a returning guest's choice after hydration (server always renders the default).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as Lang | null;
      // Runs once after hydration; the server cannot know the stored choice.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && languages.includes(saved)) setLangState(saved);
    } catch {
      /* storage blocked: keep default */
    }
  }, [languages]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL.includes(lang) ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<LangState>(
    () => ({
      lang,
      languages,
      dir: RTL.includes(lang) ? "rtl" : "ltr",
      setLang,
      t: (key) => (UI[key] as Localized)[lang] ?? UI[key].en,
      pick: (v) => (v ? (v[lang] ?? v.en) : ""),
    }),
    [lang, languages, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside <LangProvider>");
  return ctx;
}
