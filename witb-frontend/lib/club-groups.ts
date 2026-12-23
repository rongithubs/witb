import type { WITBItem } from "@/types/schemas";

export type ClubGroup = { title: string; items: WITBItem[] };

type GroupRule = { title: string; match: (category: string) => boolean };

/** Three wide columns, used in the open bag on larger screens. */
export const BAG_COLUMNS: GroupRule[] = [
  { title: "Woods", match: (c) => /driver|wood|hybrid|utility/i.test(c) },
  { title: "Irons and wedges", match: (c) => /iron|wedge/i.test(c) },
  { title: "Putter and ball", match: () => true },
];

/** Finer groups for phones, each folded shut until tapped. */
export const CLUB_TYPES: GroupRule[] = [
  { title: "Woods", match: (c) => /driver|wood|hybrid|utility/i.test(c) },
  { title: "Irons", match: (c) => /iron/i.test(c) },
  { title: "Wedges", match: (c) => /wedge/i.test(c) },
  { title: "Putter", match: (c) => /putter/i.test(c) },
  { title: "Ball and grips", match: () => true },
];

/** Splits a bag into groups, keeping bag order and dropping empty groups. The last rule catches the rest. */
export function groupClubs(items: WITBItem[], rules: GroupRule[] = BAG_COLUMNS): ClubGroup[] {
  const groups: ClubGroup[] = rules.map(({ title }) => ({ title, items: [] }));
  for (const item of items) {
    const index = rules.findIndex((rule) => rule.match(item.category));
    groups[index].items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}

/** The brands in a group, most used first, for a one-line summary. */
export function groupBrands(items: WITBItem[]): string[] {
  const counts = new Map<string, number>();
  for (const { brand } of items) {
    if (brand) counts.set(brand, (counts.get(brand) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([brand]) => brand);
}
