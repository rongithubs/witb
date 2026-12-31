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

// Checked on each file's Commons page (Dec 22 and Dec 31, 2026).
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
  "akshay bhatia": {
    player: "Akshay Bhatia",
    file: "File:Akshay Bhatia Image (cropped).jpg",
    imageUrl: "/players/akshay-bhatia.jpg",
    author: "Aneshb23",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "ben griffin": {
    player: "Ben Griffin",
    file: "File:Ben Griffin Ryder Cup 2025-143 (cropped).jpg",
    imageUrl: "/players/ben-griffin.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "brian harman": {
    player: "Brian Harman",
    file: "File:Brian Harman at 2015 Sony Open in Hawaii 01 (cropped).png",
    imageUrl: "/players/brian-harman.jpg",
    author: "Staff Sgt. Christopher Hubenthal, U.S. Air Force",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    cropped: true,
  },
  "chris gotterup": {
    player: "Chris Gotterup",
    file: "File:Chris Gotterup 2026.jpg",
    imageUrl: "/players/chris-gotterup.jpg",
    author: "Joyce N. Boghosian, The White House",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    cropped: true,
  },
  "gary woodland": {
    player: "Gary Woodland",
    file: "File:Keegan Bradley Gary Woodland Ryder Cup 2025-059.jpg",
    imageUrl: "/players/gary-woodland.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "harris english": {
    player: "Harris English",
    file: "File:Harris English Ryder Cup 2025-047 (cropped).jpg",
    imageUrl: "/players/harris-english.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "jacob bridgeman": {
    player: "Jacob Bridgeman",
    file: "File:Jacob Bridgeman Travelers-093.jpg",
    imageUrl: "/players/jacob-bridgeman.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "jason day": {
    player: "Jason Day",
    file: "File:Jason Day Travelers-057 (cropped).jpg",
    imageUrl: "/players/jason-day.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "justin rose": {
    player: "Justin Rose",
    file: "File:Justin Rose Ryder Cup 2025-168 (cropped).jpg",
    imageUrl: "/players/justin-rose.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "justin thomas": {
    player: "Justin Thomas",
    file: "File:Justin Thomas Ryder Cup 2025-052 (cropped).jpg",
    imageUrl: "/players/justin-thomas.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "keegan bradley": {
    player: "Keegan Bradley",
    file: "File:Keegan Bradley Ryder Cup 2025-056 (cropped).jpg",
    imageUrl: "/players/keegan-bradley.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "nicolai højgaard": {
    player: "Nicolai Højgaard",
    file: "File:World Amateur Team Championship (Eisenhower Trophy) 2018, Nicolai Højgaard.jpg",
    imageUrl: "/players/nicolai-hojgaard.jpg",
    author: "Golfkids",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "patrick cantlay": {
    player: "Patrick Cantlay",
    file: "File:Patrick Cantlay Ryder Cup 2025-146 (cropped).jpg",
    imageUrl: "/players/patrick-cantlay.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "robert macintyre": {
    player: "Robert MacIntyre",
    file: "File:Robert MacIntyre Ryder Cup 2025-109 (cropped).jpg",
    imageUrl: "/players/robert-macintyre.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "sam burns": {
    player: "Sam Burns",
    file: "File:Sam Burns Ryder Cup 2025-227 (cropped).jpg",
    imageUrl: "/players/sam-burns.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "tyrrell hatton": {
    player: "Tyrrell Hatton",
    file: "File:Tyrrell Hatton Ryder Cup 2025-177 (cropped).jpg",
    imageUrl: "/players/tyrrell-hatton.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "viktor hovland": {
    player: "Viktor Hovland",
    file: "File:Viktor Hovland Ryder Cup 2025-205 (cropped).jpg",
    imageUrl: "/players/viktor-hovland.jpg",
    author: "Bryan Berlin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    cropped: true,
  },
  "wyndham clark": {
    player: "Wyndham Clark",
    file: "File:Wyndham Clark 2023 01a (cropped).png",
    imageUrl: "/players/wyndham-clark.jpg",
    author: "Titleist",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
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
