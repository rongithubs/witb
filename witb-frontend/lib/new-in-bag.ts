import type { BagChangeItem, WITBItem } from "@/types/schemas";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const norm = (value: string | undefined): string =>
  (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const keyOf = (player: string, category: string, model: string): string =>
  `${norm(player)}|${norm(category)}|${norm(model)}`;

/**
 * Clubs that went into a bag in the latest weekly update: added or switched
 * changes detected within a week of the newest change.
 */
export function getNewInBagKeys(changes: BagChangeItem[]): Set<string> {
  if (changes.length === 0) return new Set();
  const newest = Math.max(...changes.map((c) => Date.parse(c.detected_at)));
  return new Set(
    changes
      .filter(
        (c) =>
          c.change_type !== "removed" &&
          c.player_name &&
          c.new_model &&
          newest - Date.parse(c.detected_at) <= WEEK_MS,
      )
      .map((c) => keyOf(c.player_name as string, c.category, c.new_model as string)),
  );
}

export function isNewInBag(
  keys: Set<string>,
  playerName: string,
  item: WITBItem,
): boolean {
  return keys.has(keyOf(playerName, item.category, item.model));
}
