export type SectionId =
  | "hero"
  | "operator"
  | "arsenal"
  | "missions"
  | "archives"
  | "records"
  | "connect";

export const SECTION_ORDER: readonly SectionId[] = [
  "hero",
  "operator",
  "arsenal",
  "missions",
  "archives",
  "records",
  "connect",
];

export const NAV_SECTIONS: readonly SectionId[] = SECTION_ORDER.filter(
  (id) => id !== "hero" && id !== "connect",
);

export const LEGACY_HASH_TARGETS: Record<string, SectionId> = {
  "#/about": "operator",
  "#/skills": "arsenal",
  "#/experience": "missions",
  "#/projects": "archives",
};

export function resolveLegacyHash(hash: string): SectionId | null {
  return Object.hasOwn(LEGACY_HASH_TARGETS, hash) ? LEGACY_HASH_TARGETS[hash] : null;
}
