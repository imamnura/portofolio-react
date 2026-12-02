import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import type { Certification, Project } from "../types/portfolio";

type ModalsContextValue = {
  project: Project | null;
  cert: Certification | null;
  contactOpen: boolean;
  openProject: (p: Project) => void;
  openCert: (c: Certification) => void;
  openContact: () => void;
  closeAll: () => void;
};

const ModalsContext = createContext<ModalsContextValue | null>(null);

export function ModalsProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<Project | null>(null);
  const [cert, setCert] = useState<Certification | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  const openProject = useCallback((p: Project) => setProject(p), []);
  const openCert = useCallback((c: Certification) => setCert(c), []);
  const openContact = useCallback(() => setContactOpen(true), []);
  const closeAll = useCallback(() => {
    setProject(null);
    setCert(null);
    setContactOpen(false);
  }, []);

  const value = useMemo(
    () => ({ project, cert, contactOpen, openProject, openCert, openContact, closeAll }),
    [project, cert, contactOpen, openProject, openCert, openContact, closeAll],
  );
  return <ModalsContext.Provider value={value}>{children}</ModalsContext.Provider>;
}

export function useModals(): ModalsContextValue {
  const ctx = useContext(ModalsContext);
  if (!ctx) throw new Error("useModals must be used within a ModalsProvider");
  return ctx;
}
