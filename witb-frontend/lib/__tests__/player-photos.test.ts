import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  PLAYER_PHOTOS,
  findPlayerPhoto,
  getPlayerInitials,
  isReusableLicense,
  type PlayerPhoto,
} from '../player-photos';

const samplePhoto: PlayerPhoto = {
  player: 'Sample Golfer',
  file: 'File:Sample Golfer.jpg',
  imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Sample_Golfer.jpg',
  author: 'Sample Photographer',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  cropped: true,
};

describe('getPlayerInitials', () => {
  test.each([
    ['Scottie Scheffler', 'SS'],
    ['J.J. Spaun', 'JS'],
    ['Ludvig Åberg', 'LÅ'],
    ['Bryson DeChambeau', 'BD'],
    ['Madonna', 'M'],
    ['  ', '?'],
  ])('%s becomes %s', (name, expected) => {
    expect(getPlayerInitials(name)).toBe(expected);
  });
});

describe('isReusableLicense', () => {
  test.each([
    ['CC BY-SA 4.0', true],
    ['CC BY 2.0', true],
    ['CC0 1.0', true],
    ['Public domain', true],
    ['CC BY-NC 2.0', false],
    ['CC BY-ND 4.0', false],
    ['CC BY-NC-SA 3.0', false],
    ['All rights reserved', false],
    ['', false],
  ])('%s is reusable: %s', (license, expected) => {
    expect(isReusableLicense(license)).toBe(expected);
  });
});

describe('findPlayerPhoto', () => {
  const photos = { 'sample golfer': samplePhoto };

  test('matches names regardless of case, accents and punctuation', () => {
    expect(findPlayerPhoto('  SAMPLE   Gólfer ', photos)).toEqual(samplePhoto);
  });

  test('returns null for a player with no photo', () => {
    expect(findPlayerPhoto('Unknown Player', photos)).toBeNull();
  });

  test('ignores an entry whose license does not allow reuse', () => {
    const restricted = { 'sample golfer': { ...samplePhoto, license: 'CC BY-NC 2.0' } };
    expect(findPlayerPhoto('Sample Golfer', restricted)).toBeNull();
  });
});

describe('PLAYER_PHOTOS', () => {
  test.each(Object.entries(PLAYER_PHOTOS))(
    '%s is reusable, credited and served from the site',
    (_name, photo) => {
      expect({
        reusable: isReusableLicense(photo.license),
        localCopy: /^\/players\/[a-z-]+\.jpg$/.test(photo.imageUrl),
        hasAuthor: photo.author.trim().length > 0,
        hasPlayer: photo.player.trim().length > 0,
        licenseLink: photo.licenseUrl.startsWith('https://creativecommons.org/'),
        file: photo.file.startsWith('File:'),
      }).toEqual({
        reusable: true,
        localCopy: true,
        hasAuthor: true,
        hasPlayer: true,
        licenseLink: true,
        file: true,
      });
    },
  );

  test('ranking names find their photos', () => {
    expect(findPlayerPhoto('J.J. Spaun')?.author).toBe('Sdsuaztecfan');
    expect(findPlayerPhoto('Scottie Scheffler')?.license).toBe('CC BY-SA 4.0');
  });
});

describe('local photo files', () => {
  test.each(Object.values(PLAYER_PHOTOS).map((photo) => [photo.player, photo.imageUrl]))(
    '%s has its photo file in public/',
    (_player, imageUrl) => {
      expect(existsSync(join(process.cwd(), 'public', imageUrl))).toBe(true);
    },
  );
});
