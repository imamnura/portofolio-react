import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { SectionShell } from "../../ui/SectionShell";
import { CertificationGrid } from "./CertificationGrid";
import { ProfileCard } from "./ProfileCard";

export function OperatorSection() {
  const { t } = useLang();
  const s = t.sections.operator;
  return (
    <SectionShell id="operator" code={s.code} title={s.title} subtitle={s.subtitle}>
      <div className="space-y-12">
        <ProfileCard />
        <CertificationGrid certifications={DATA.certifications} />
      </div>
    </SectionShell>
  );
}
