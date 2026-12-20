export const SHELF_CATEGORIES = [
  { id: "New", label: "New (2025–2026)" },
  { id: "Classic Noir", label: "Classic Noir" },
  { id: "Detective", label: "Detective & Hardboiled" },
  { id: "Modern Crime", label: "Modern Crime" },
  { id: "Thriller", label: "Thrillers & Mystery" },
  { id: "True Crime", label: "True Crime" },
] as const;

export type ShelfCategory = (typeof SHELF_CATEGORIES)[number]["id"];

export const SHELF_CATEGORY_IDS = SHELF_CATEGORIES.map((category) => category.id);

export function isShelfCategory(value: string): value is ShelfCategory {
  return (SHELF_CATEGORY_IDS as readonly string[]).includes(value);
}

export function shelfCategoryLabel(id: string) {
  return SHELF_CATEGORIES.find((category) => category.id === id)?.label || id;
}
