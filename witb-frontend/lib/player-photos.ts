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
  /** Player's name as shown on the site */
  player: string;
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
  /**
   * Where the face is, in percent of the image, and how far to zoom in, for
   * photos that are not already a head-and-shoulders portrait.
   */
  focus?: { x: number; y: number; zoom?: number };
};

// Checked on each file's Commons page on Dec 22, 2026. Skipped for now:
// Rory McIlroy and Matt Fitzpatrick (only distant action shots) and
// Justin Rose (Commons limited requests before the photo could be checked).
export const PLAYER_PHOTOS: Record<string, PlayerPhoto> = {
  "scottie scheffler": {
    player: "Scottie Scheffler",
    file: "File:Scottie Scheffler Ryder Cup 2025 (cropped).jpg",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/e/ef/Scottie_Scheffler_Ryder_Cup_2025_%28cropped%29.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "cameron young": {
    player: "Cameron Young",
    file: "File:Cameron Young Travelers-023 (cropped).jpg",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/a/ad/Cameron_Young_Travelers-023_%28cropped%29.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "tommy fleetwood": {
    player: "Tommy Fleetwood",
    file: "File:Tommy Fleetwood Ryder Cup 2025-204 (cropped).jpg",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/f/f7/Tommy_Fleetwood_Ryder_Cup_2025-204_%28cropped%29.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "russell henley": {
    player: "Russell Henley",
    file: "File:Russell Henley Ryder Cup 2025-043 (cropped).jpg",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/5/53/Russell_Henley_Ryder_Cup_2025-043_%28cropped%29.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "collin morikawa": {
    player: "Collin Morikawa",
    file: "File:Collin Morikawa Travelers-019 (cropped).jpg",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/c/cb/Collin_Morikawa_Travelers-019_%28cropped%29.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "xander schauffele": {
    player: "Xander Schauffele",
    file: "File:Xander Schauffele Ryder Cup 2025 (cropped).jpg",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/a/a0/Xander_Schauffele_Ryder_Cup_2025_%28cropped%29.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "jj spaun": {
    player: "J.J. Spaun",
    file: "File:JJ Spaun.jpg",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/f/ff/JJ_Spaun.jpg",
    author: "Sdsuaztecfan",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
    focus: { x: 33, y: 20, zoom: 2.2 },
  },
};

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
