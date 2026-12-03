import { AnimatePresence } from "framer-motion";
import { lazy, Suspense } from "react";
import { Cursor } from "./components/layout/Cursor";
import { FloatingWhatsApp } from "./components/layout/FloatingWhatsApp";
import { Footer } from "./components/layout/Footer";
import { LegacyHashRedirect } from "./components/layout/LegacyHashRedirect";
import { Navbar } from "./components/layout/Navbar";
import { SectionsBoundary } from "./components/layout/SectionsBoundary";
import { SkipLink } from "./components/layout/SkipLink";
import { CertificationModal } from "./components/modals/CertificationModal";
import { ContactModal } from "./components/modals/ContactModal";
import { ProjectModal } from "./components/modals/ProjectModal";
import { HeroSection } from "./components/sections/hero/HeroSection";
import { DATA } from "./constants";
import { useContactForm } from "./hooks/useContactForm";
import { LangProvider } from "./hooks/useLang";
import { ModalsProvider, useModals } from "./hooks/useModals";
import { MotionProvider } from "./hooks/useMotionPreference";
import { retryImport } from "./utils/retryImport";

// Everything below the hero is split out so the first paint ships only the hero. The imports
// start on the first render, so the chunks load in parallel with the hero, not on scroll. A failed
// chunk fetch is retried (retryImport); if it still fails, SectionsBoundary keeps the page usable.
const OperatorSection = lazy(() =>
  retryImport(() => import("./components/sections/operator/OperatorSection")).then((m) => ({
    default: m.OperatorSection,
  })),
);
const ArsenalSection = lazy(() =>
  retryImport(() => import("./components/sections/arsenal/ArsenalSection")).then((m) => ({
    default: m.ArsenalSection,
  })),
);
const MissionsSection = lazy(() =>
  retryImport(() => import("./components/sections/missions/MissionsSection")).then((m) => ({
    default: m.MissionsSection,
  })),
);
const ArchivesSection = lazy(() =>
  retryImport(() => import("./components/sections/archives/ArchivesSection")).then((m) => ({
    default: m.ArchivesSection,
  })),
);
const RecordsSection = lazy(() =>
  retryImport(() => import("./components/sections/records/RecordsSection")).then((m) => ({
    default: m.RecordsSection,
  })),
);
const ConnectSection = lazy(() =>
  retryImport(() => import("./components/sections/connect/ConnectSection")).then((m) => ({
    default: m.ConnectSection,
  })),
);

/**
 * Holds the space of the lazy sections until they arrive (one boundary, so they appear together
 * and anchor targets get their final position at once). Decorative only.
 */
function SectionsSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-sections-skeleton
      className="min-h-[200svh] border-t-2 border-ink bg-surface bg-grid"
    />
  );
}

function Modals() {
  const { project, cert, contactOpen, closeAll } = useModals();
  const contact = useContactForm(closeAll);

  return (
    <AnimatePresence>
      {project ? <ProjectModal key="project" project={project} onClose={closeAll} /> : null}
      {cert ? <CertificationModal key="cert" cert={cert} onClose={closeAll} /> : null}
      {contactOpen ? (
        <ContactModal
          key="contact"
          contactStatus={contact.status}
          onSubmit={contact.submit}
          onClose={contact.requestClose}
        />
      ) : null}
    </AnimatePresence>
  );
}

function Page() {
  return (
    <>
      <SkipLink />
      <Cursor />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <HeroSection />
        <SectionsBoundary>
          <Suspense fallback={<SectionsSkeleton />}>
            <OperatorSection />
            <ArsenalSection />
            <MissionsSection />
            <ArchivesSection />
            <RecordsSection />
            <ConnectSection />
          </Suspense>
        </SectionsBoundary>
      </main>
      <Footer />
      <FloatingWhatsApp waNumber={DATA.profile.wa} />
      <LegacyHashRedirect />
      <Modals />
    </>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <LangProvider>
        <ModalsProvider>
          <Page />
        </ModalsProvider>
      </LangProvider>
    </MotionProvider>
  );
}
