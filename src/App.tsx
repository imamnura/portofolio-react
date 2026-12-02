import { AnimatePresence } from "framer-motion";
import { lazy, Suspense, useState } from "react";
import { Cursor } from "./components/layout/Cursor";
import { FloatingWhatsApp } from "./components/layout/FloatingWhatsApp";
import { Footer } from "./components/layout/Footer";
import { LegacyHashRedirect } from "./components/layout/LegacyHashRedirect";
import { Navbar } from "./components/layout/Navbar";
import { SkipLink } from "./components/layout/SkipLink";
import { CertificationModal } from "./components/modals/CertificationModal";
import { ContactModal } from "./components/modals/ContactModal";
import { ProjectModal } from "./components/modals/ProjectModal";
import { BootSequence, shouldSkipBoot } from "./components/sections/hero/BootSequence";
import { HeroSection } from "./components/sections/hero/HeroSection";
import { IntelligenceCore } from "./components/three/IntelligenceCore";
import { DATA } from "./constants";
import { useContactForm } from "./hooks/useContactForm";
import { LangProvider } from "./hooks/useLang";
import { useLenis } from "./hooks/useLenis";
import { ModalsProvider, useModals } from "./hooks/useModals";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { ThemeProvider } from "./hooks/useTheme";

// Everything below the hero is split out so the first paint ships only the hero. The imports
// start on the first render, so the chunks load in parallel with the hero, not on scroll.
const OperatorSection = lazy(() =>
  import("./components/sections/operator/OperatorSection").then((m) => ({
    default: m.OperatorSection,
  })),
);
const ArsenalSection = lazy(() =>
  import("./components/sections/arsenal/ArsenalSection").then((m) => ({
    default: m.ArsenalSection,
  })),
);
const MissionsSection = lazy(() =>
  import("./components/sections/missions/MissionsSection").then((m) => ({
    default: m.MissionsSection,
  })),
);
const ArchivesSection = lazy(() =>
  import("./components/sections/archives/ArchivesSection").then((m) => ({
    default: m.ArchivesSection,
  })),
);
const RecordsSection = lazy(() =>
  import("./components/sections/records/RecordsSection").then((m) => ({
    default: m.RecordsSection,
  })),
);
const ConnectSection = lazy(() =>
  import("./components/sections/connect/ConnectSection").then((m) => ({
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
          onClose={() => {
            if (contact.status === "submitting") return;
            contact.dismiss();
            closeAll();
          }}
        />
      ) : null}
    </AnimatePresence>
  );
}

function Page() {
  const [booted, setBooted] = useState(shouldSkipBoot);
  const reduced = usePrefersReducedMotion();
  const { project, cert, contactOpen } = useModals();
  // Dialogs lock body scroll themselves; Lenis is paused meanwhile so the two never fight.
  useLenis(!reduced && !project && !cert && !contactOpen);

  return (
    <>
      <SkipLink />
      <BootSequence onDone={() => setBooted(true)} />
      <Cursor />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <HeroSection ready={booted} core={<IntelligenceCore />} />
        <Suspense fallback={<SectionsSkeleton />}>
          <OperatorSection />
          <ArsenalSection />
          <MissionsSection />
          <ArchivesSection />
          <RecordsSection />
          <ConnectSection />
        </Suspense>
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
    <LangProvider>
      <ThemeProvider>
        <ModalsProvider>
          <Page />
        </ModalsProvider>
      </ThemeProvider>
    </LangProvider>
  );
}
