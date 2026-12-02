import { Globe, Mail } from "lucide-react";
import { DATA } from "../../constants";
import { useLang } from "../../hooks/useLang";
import { GithubIcon } from "../icons/GithubIcon";
import { LinkedinIcon } from "../icons/LinkedinIcon";
import { WhatsAppIcon } from "../icons/WhatsAppIcon";

const linkClass =
  "focus-ring inline-flex h-11 w-11 items-center justify-center border-thick bg-surface text-ink transition-colors hover:bg-accent dark:hover:text-surface";

export function Footer() {
  const { t } = useLang();
  const p = DATA.profile;
  return (
    <footer className="border-t-[3px] border-ink bg-surface-2 text-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="min-w-0">
          <p className="font-display text-2xl font-bold">{p.name}</p>
          <p className="mt-2 max-w-md text-sm text-ink-soft">{t.footer.desc}</p>
        </div>
        <ul className="flex flex-wrap gap-3">
          <li>
            <a href={`mailto:${p.email}`} aria-label={t.a11y.sendEmail} className={linkClass}>
              <Mail size={18} aria-hidden="true" />
            </a>
          </li>
          <li>
            <a
              href={p.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.a11y.linkedInProfile}
              className={linkClass}
            >
              <LinkedinIcon size={18} />
            </a>
          </li>
          <li>
            <a
              href={p.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.a11y.githubProfile}
              className={linkClass}
            >
              <GithubIcon size={18} />
            </a>
          </li>
          <li>
            <a
              href={p.website}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.a11y.personalWebsite}
              className={linkClass}
            >
              <Globe size={18} aria-hidden="true" />
            </a>
          </li>
          <li>
            <a
              href={`https://wa.me/${p.wa}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.a11y.whatsappContact}
              className={linkClass}
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 font-mono text-xs uppercase tracking-wider text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} {p.name}. {t.footer.rights}
          </p>
          <a href="#hero" className="focus-ring underline underline-offset-4 hover:no-underline">
            &uarr; {t.sections.hero.title}
          </a>
        </div>
      </div>
    </footer>
  );
}
