import { describe, expect, test } from 'vitest';
import { webSpokes } from '../brand-web';
import type { BrandShareItem } from '@/types/schemas';

const brand = (name: string, count: number, rank: number): BrandShareItem => ({
  brand: name,
  count,
  players: 1,
  percentage: 0,
  rank,
});

const TOUR = [
  brand('Titleist', 40, 1),
  brand('TaylorMade', 30, 2),
  brand('Callaway', 15, 3),
  brand('PING', 10, 4),
  brand('Srixon', 3, 5),
  brand('Mizuno', 2, 6),
];
const TOTAL = 100;

describe('webSpokes', () => {
  test('keeps every brand as its own spoke when they fit, as a share of all pieces', () => {
    expect(webSpokes(TOUR, TOTAL, 8)).toEqual([
      { brand: 'Titleist', share: 0.4 },
      { brand: 'TaylorMade', share: 0.3 },
      { brand: 'Callaway', share: 0.15 },
      { brand: 'PING', share: 0.1 },
      { brand: 'Srixon', share: 0.03 },
      { brand: 'Mizuno', share: 0.02 },
    ]);
  });

  test('folds the smallest brands into one Other spoke when there are too many', () => {
    expect(webSpokes(TOUR, TOTAL, 4)).toEqual([
      { brand: 'Titleist', share: 0.4 },
      { brand: 'TaylorMade', share: 0.3 },
      { brand: 'Callaway', share: 0.15 },
      { brand: 'Other', share: 0.15 },
    ]);
  });

  test('adds pieces to a brand already called Other instead of making a second one', () => {
    expect(webSpokes([...TOUR.slice(0, 2), brand('Other', 5, 3), ...TOUR.slice(2)], TOTAL + 5, 4)).toEqual([
      { brand: 'Titleist', share: 40 / 105 },
      { brand: 'TaylorMade', share: 30 / 105 },
      { brand: 'Callaway', share: 15 / 105 },
      { brand: 'Other', share: 20 / 105 },
    ]);
  });

  test('draws nothing when there are no pieces', () => {
    expect(webSpokes([], 0)).toEqual([]);
  });
});
