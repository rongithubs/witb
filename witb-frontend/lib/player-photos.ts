/**
 * Player photos from Wikimedia Commons.
 *
 * Every photo shown on the site is listed here, with the credit its license
 * asks for. To add one, open the file's own Commons page, copy the author and
 * license from its Licensing section (not from a search result), and add an
 * entry keyed by the player's name in lower case.
 *
 * Only licenses that allow reuse on a public, possibly commercial site are
 * shown: public domain, CC0, CC BY and CC BY-SA. NonCommercial (NC) and
 * NoDerivatives (ND) files are skipped, because the site crops photos.
 */

export type PlayerPhoto = {
  /** Commons file title, e.g. "File:Name (cropped).jpg" */
  file: string;
  /** Direct image URL on upload.wikimedia.org */
  imageUrl: string;
  /** Photographer as credited on the file page */
  author: string;
  /** License name as shown on the file page, e.g. "CC BY-SA 4.0" */
  license: string;
  /** Link to the license deed */
  licenseUrl: string;
  /** True when the Commons file is itself a crop, or the site crops it */
  cropped?: boolean;
};

export const PLAYER_PHOTOS: Record<string, PlayerPhoto> = {};

const REUSABLE = /^(public domain|pd\b|cc0\b|cc by(-sa)? \d(\.\d)?$)/i;
const RESTRICTED = /\b(nc|nd)\b/i;

export function isReusableLicense(license: string): boolean {
  const name = license.trim();
  return name !== "" && REUSABLE.test(name) && !RESTRICTED.test(name);
}

function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function findPlayerPhoto(
  playerName: string,
  photos: Record<string, PlayerPhoto> = PLAYER_PHOTOS,
): PlayerPhoto | null {
  const wanted = normalizeName(playerName);
  for (const [key, photo] of Object.entries(photos)) {
    if (normalizeName(key) === wanted) {
      return isReusableLicense(photo.license) ? photo : null;
    }
  }
  return null;
}

export function getPlayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function commonsFileUrl(file: string): string {
  return `https://commons.wikimedia.org/wiki/${encodeURIComponent(
    file.replace(/ /g, "_"),
  ).replace(/%3A/g, ":")}`;
}
