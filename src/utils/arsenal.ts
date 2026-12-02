import {
  ARSENAL_CATEGORY_ORDER,
  ARSENAL_GROUP_MAP,
  type ArsenalCategoryId,
} from "../constants/arsenal";
import type { SkillsMap } from "../types/portfolio";

export type { ArsenalCategoryId };

export function groupSkills(skills: SkillsMap): { id: ArsenalCategoryId; items: string[] }[] {
  const buckets = new Map<ArsenalCategoryId, string[]>(
    ARSENAL_CATEGORY_ORDER.map((id) => [id, []]),
  );
  const seen = new Set<string>();
  for (const [group, items] of Object.entries(skills)) {
    const id = Object.hasOwn(ARSENAL_GROUP_MAP, group) ? ARSENAL_GROUP_MAP[group] : "tools";
    const bucket = buckets.get(id) as string[];
    for (const item of items) {
      if (seen.has(item)) continue;
      seen.add(item);
      bucket.push(item);
    }
  }
  return ARSENAL_CATEGORY_ORDER.map((id) => ({ id, items: buckets.get(id) as string[] })).filter(
    (c) => c.items.length > 0,
  );
}
