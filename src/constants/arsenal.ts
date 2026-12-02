export type ArsenalCategoryId = "frontend" | "backend" | "infra" | "quality" | "tools";

export const ARSENAL_CATEGORY_ORDER: readonly ArsenalCategoryId[] = [
  "frontend",
  "backend",
  "infra",
  "quality",
  "tools",
];

export const ARSENAL_GROUP_MAP: Record<string, ArsenalCategoryId> = {
  Frontend: "frontend",
  "UI & Styling": "frontend",
  "State Management": "frontend",
  Backend: "backend",
  "DevOps & Quality": "infra",
  "Security & Auth": "infra",
  "Testing & Docs": "quality",
  "Performance & SEO": "quality",
  Tools: "tools",
};
