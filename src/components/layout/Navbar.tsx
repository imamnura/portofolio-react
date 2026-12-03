import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NAV_SECTIONS } from "../../constants/sections";
import { useActiveSection } from "../../hooks/useActiveSection";
import { useLang } from "../../hooks/useLang";
import { useTheme } from "../../hooks/useTheme";
import { MagneticButton } from "../ui/MagneticButton";
import { MotionToggle } from "./MotionToggle";
import { ScrollProgress } from "./ScrollProgress";

const controlClass =
  "focus-ring inline-flex h-10 min-w-10 items-center justify-center border-thick bg-surface px-2 font-mono text-xs font-bold uppercase text-ink transition-colors hover:bg-surface-2";

export function Navbar() {
  const { lang, setLang, t } = useLang();
  const { isDark, toggle } = useTheme();
  const active = useActiveSection(NAV_SECTIONS);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("#mobile-menu a")) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  const linkClass = (id: string) =>
    `focus-ring border-b-[3px] py-1 font-mono text-sm uppercase tracking-wider text-ink transition-colors ${
      active === id ? "border-accent" : "border-transparent hover:border-line"
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-[3px] border-ink bg-surface/90 backdrop-blur">
      <ScrollProgress />
      <nav aria-label={t.a11y.mainNav}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#hero" className="focus-ring font-display text-lg font-bold text-ink">
            IA<span className="sr-only"> — {t.sections.hero.title}</span>
          </a>

          <div className="hidden items-center gap-4 md:flex lg:gap-6">
            {NAV_SECTIONS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                data-nav-link
                aria-current={active === id ? "true" : undefined}
                className={linkClass(id)}
              >
                {t.nav2[id as keyof typeof t.nav2]}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              // The name starts with the visible code so voice control ("click EN") works.
              aria-label={`${lang === "id" ? "ID" : "EN"}, ${t.a11y.toggleLang}`}
              aria-pressed={lang === "id"}
              onClick={() => setLang(lang === "id" ? "en" : "id")}
              className={controlClass}
            >
              {lang === "id" ? "ID" : "EN"}
            </button>
            <button
              type="button"
              aria-label={t.a11y.toggleTheme}
              aria-pressed={isDark}
              onClick={toggle}
              className={controlClass}
            >
              {isDark ? (
                <Sun size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )}
            </button>
            <MotionToggle className={`${controlClass} gap-1.5 tracking-wider`} />
            <MagneticButton
              as="a"
              href="#connect"
              className="focus-ring hidden border-thick bg-accent px-4 py-2 font-mono text-sm font-bold uppercase text-on-accent sm:inline-block"
            >
              {t.nav2.connect}
            </MagneticButton>
            <button
              type="button"
              aria-label={open ? t.a11y.closeMenu : t.a11y.openMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              ref={toggleRef}
              onClick={() => setOpen((o) => !o)}
              className={`${controlClass} md:hidden`}
            >
              {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {open && (
          <div id="mobile-menu" className="border-t-[3px] border-ink bg-surface md:hidden">
            <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
              {NAV_SECTIONS.map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={active === id ? "true" : undefined}
                    className="focus-ring block py-3 font-display text-xl font-bold text-ink"
                  >
                    {t.nav2[id as keyof typeof t.nav2]}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#connect"
                  className="focus-ring mt-2 block border-thick bg-accent px-4 py-3 text-center font-mono text-sm font-bold uppercase text-on-accent"
                >
                  {t.nav2.connect}
                </a>
              </li>
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
