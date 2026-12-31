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
  /** A 330px copy of the Commons file, saved in public/players. Wikimedia refuses hotlinked
   *  full-size originals from servers (HTTP 429), so the image optimizer can't fetch them. */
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
    imageUrl: "/players/scottie-scheffler.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "cameron young": {
    player: "Cameron Young",
    file: "File:Cameron Young Travelers-023 (cropped).jpg",
    imageUrl: "/players/cameron-young.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "tommy fleetwood": {
    player: "Tommy Fleetwood",
    file: "File:Tommy Fleetwood Ryder Cup 2025-204 (cropped).jpg",
    imageUrl: "/players/tommy-fleetwood.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "russell henley": {
    player: "Russell Henley",
    file: "File:Russell Henley Ryder Cup 2025-043 (cropped).jpg",
    imageUrl: "/players/russell-henley.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "collin morikawa": {
    player: "Collin Morikawa",
    file: "File:Collin Morikawa Travelers-019 (cropped).jpg",
    imageUrl: "/players/collin-morikawa.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "xander schauffele": {
    player: "Xander Schauffele",
    file: "File:Xander Schauffele Ryder Cup 2025 (cropped).jpg",
    imageUrl: "/players/xander-schauffele.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "jj spaun": {
    player: "J.J. Spaun",
    file: "File:JJ Spaun.jpg",
    imageUrl: "/players/jj-spaun.jpg",
    author: "Sdsuaztecfan",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
    focus: { x: 33, y: 20, zoom: 2.2 },
  },
  "rory mcilroy": {
    player: "Rory McIlroy",
    file: "File:Players Championship - 2014 - Rory McIlroy (14165373965) (cropped).jpg",
    imageUrl: "/players/rory-mcilroy.jpg",
    author: "Active Magazine",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    cropped: true,
  },
  "sepp straka": {
    player: "Sepp Straka",
    file: "File:Sepp Straka Ryder Cup 2025 (cropped).jpg",
    imageUrl: "/players/sepp-straka.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "hideki matsuyama": {
    player: "Hideki Matsuyama",
    file: "File:Hideki Matsuyama ClevelandGolf4-21 (cropped).jpg",
    imageUrl: "/players/hideki-matsuyama.jpg",
    author: "Srixon/Cleveland Golf",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },  "matt fitzpatrick": {
    player: "Matt Fitzpatrick",
    file: "File:Matt Fitzpatrick Travelers-021 (cropped).jpg",
    imageUrl: "/players/matt-fitzpatrick.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "jon rahm": {
    player: "Jon Rahm",
    file: "File:Jon Rahm Ryder Cup 2025-028 (cropped).jpg",
    imageUrl: "/players/jon-rahm.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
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
