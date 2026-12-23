import type { WITBItem } from "@/types/schemas";

export type ClubGroup = { title: string; items: WITBItem[] };

const GROUPS: { title: string; match: (category: string) => boolean }[] = [
  { title: "Woods", match: (c) => /driver|wood|hybrid|utility/i.test(c) },
  { title: "Irons and wedges", match: (c) => /iron|wedge/i.test(c) },
  { title: "Putter and ball", match: () => true },
];

/** Splits a bag into woods, irons and wedges, and everything else, keeping bag order and dropping empty groups. */
export function groupClubs(items: WITBItem[]): ClubGroup[] {
  const groups: ClubGroup[] = GROUPS.map(({ title }) => ({ title, items: [] }));
  for (const item of items) {
    const index = GROUPS.findIndex((group) => group.match(item.category));
    groups[index].items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}
