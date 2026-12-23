import { describe, expect, test } from 'vitest';
import { getPodium, getPrimaryBrand } from '../podium';
import type { Player, WITBItem } from '@/types/schemas';

const club = (brand: string, category = 'Driver'): WITBItem => ({ category, brand, model: 'M' });
const player = (name: string, ranking?: number, items: WITBItem[] = []): Player => ({
  id: name,
  name,
  country: 'USA',
  tour: 'OGWR',
  ranking,
  witb_items: items,
});

describe('getPodium', () => {
  test('orders the top three for display as silver, gold, bronze', () => {
    const players = [player('C', 3), player('A', 1), player('D', 4), player('B', 2)];
    expect(getPodium(players).map((p) => [p.medal, p.player.name])).toEqual([
      ['silver', 'B'],
      ['gold', 'A'],
      ['bronze', 'C'],
    ]);
  });

  test('skips players without a ranking', () => {
    const players = [player('X'), player('A', 1), player('B', 2), player('C', 3)];
    expect(getPodium(players).map((p) => p.player.name)).toEqual(['B', 'A', 'C']);
  });

  test('returns only the medals it can fill', () => {
    expect(getPodium([player('A', 1)]).map((p) => p.medal)).toEqual(['gold']);
    expect(getPodium([])).toEqual([]);
  });
});

describe('getPrimaryBrand', () => {
  test('picks the brand that appears most in the bag', () => {
    const items = [club('Titleist'), club('Ping'), club('Titleist', 'Ball')];
    expect(getPrimaryBrand(items)).toBe('Titleist');
  });

  test('returns null for an empty bag', () => {
    expect(getPrimaryBrand([])).toBeNull();
  });
});
