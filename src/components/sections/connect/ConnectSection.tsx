import { ArrowUpRight, Globe, Mail, Send } from "lucide-react";
import type { ReactNode } from "react";
import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { useModals } from "../../../hooks/useModals";
import { GithubIcon } from "../../icons/GithubIcon";
import { LinkedinIcon } from "../../icons/LinkedinIcon";
import { WhatsAppIcon } from "../../icons/WhatsAppIcon";
import { MagneticButton } from "../../ui/MagneticButton";
import { Reveal } from "../../ui/Reveal";
import { SectionShell } from "../../ui/SectionShell";
import { SplitText } from "../../ui/SplitText";
import { StatusDot } from "../../ui/StatusDot";
import { CopyEmailButton } from "./CopyEmailButton";

type Channel = {
  key: string;
  label: string;
  value: string;
  href: string;
  icon: ReactNode;
  external: boolean;
};

const stripProtocol = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export function ConnectSection() {
  const { t } = useLang();
  const { openContact } = useModals();
  const s = t.sections.connect;
  const c = t.connect2;
  const p = DATA.profile;

  const channels: Channel[] = [
    {
      key: "email",
      label: c.email,
      value: p.email,
      href: `mailto:${p.email}`,
      icon: <Mail size={18} aria-hidden="true" />,
      external: false,
    },
    {
      key: "linkedin",
      label: c.labels.linkedin,
      value: stripProtocol(p.linkedin),
      href: p.linkedin,
      icon: <LinkedinIcon size={18} />,
      external: true,
    },
    {
      key: "github",
      label: c.labels.github,
      value: stripProtocol(p.github),
      href: p.github,
      icon: <GithubIcon size={18} />,
      external: true,
    },
    {
      key: "website",
      label: c.labels.website,
      value: stripProtocol(p.website),
      href: p.website,
      icon: <Globe size={18} aria-hidden="true" />,
      external: true,
    },
    {
      key: "whatsapp",
      label: c.labels.whatsapp,
      value: `+${p.wa}`,
      href: `https://wa.me/${p.wa}`,
      icon: <WhatsAppIcon className="h-[18px] w-[18px]" aria-hidden="true" />,
      external: true,
    },
  ];

  return (
    <SectionShell id="connect" code={s.code} title={s.title} subtitle={s.subtitle}>
      <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="min-w-0">
          <h3 className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-ink sm:text-6xl lg:text-7xl xl:text-8xl">
            <SplitText text={c.headline} by="word" />
          </h3>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-xl text-lg text-ink-soft md:text-xl">{c.body}</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <MagneticButton
                onClick={openContact}
                className="focus-ring inline-flex min-h-12 items-center gap-3 border-thick bg-accent px-7 py-4 font-display text-lg font-bold uppercase tracking-wide text-ink shadow-hard dark:text-surface transition-transform active:translate-x-0.5 active:translate-y-0.5"
              >
                <Send size={20} aria-hidden="true" />
                <span>{c.cta}</span>
              </MagneticButton>
              <CopyEmailButton email={p.email} />
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="min-w-0">
          <div className="relative border-thick bg-surface-2 shadow-hard">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink px-4 py-3">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
                {c.channel}
              </span>
              <StatusDot status="online" label={c.status} />
            </div>
            <p className="px-4 pb-2 pt-4 font-mono text-xs uppercase tracking-widest text-ink-soft">
              {c.links}
            </p>
            <ul>
              {channels.map((ch) => (
                <li key={ch.key} className="border-t border-line">
                  <a
                    href={ch.href}
                    {...(ch.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="focus-ring group flex min-h-12 items-center gap-4 px-4 py-3 text-ink transition-colors hover:bg-surface focus-visible:bg-surface"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink bg-surface">
                      {ch.icon}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-mono text-xs uppercase tracking-widest text-ink-soft">
                        {ch.label}
                      </span>
                      <span className="truncate font-medium">{ch.value}</span>
                    </span>
                    {ch.external ? <span className="sr-only">{c.newTab}</span> : null}
                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </a>
                </li>
              ))}
            </ul>
            <p className="border-t-2 border-ink px-4 py-3 font-mono text-xs uppercase tracking-widest text-ink-soft">
              {p.location}
            </p>
          </div>
        </Reveal>
      </div>
    </SectionShell>
  );
}
