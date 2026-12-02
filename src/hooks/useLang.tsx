import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { DICT, type Dictionary, type Lang } from "../constants";

type LangContextValue = { lang: Lang; setLang: (l: Lang) => void; t: Dictionary };

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({
  children,
  initial = "id",
}: {
  children: ReactNode;
  initial?: Lang;
}) {
  const [lang, setLang] = useState<Lang>(initial);

  useEffect(() => {
    document.documentElement.lang = lang === "id" ? "id" : "en";
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: DICT[lang] }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within a LangProvider");
  return ctx;
}
