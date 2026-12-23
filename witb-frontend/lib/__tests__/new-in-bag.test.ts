import { describe, expect, test } from 'vitest';
import { getNewInBagKeys, isNewInBag } from '../new-in-bag';
import type { BagChangeItem, WITBItem } from '@/types/schemas';

const change = (over: Partial<BagChangeItem>): BagChangeItem => ({
  id: 'c',
  player_id: 'p1',
  player_name: 'Scottie Scheffler',
  category: 'Driver',
  change_type: 'switched',
  new_brand: 'Titleist',
  new_model: 'GT3',
  detected_at: '2026-12-21T09:00:00Z',
  ...over,
});

const driver: WITBItem = { category: 'Driver', brand: 'Titleist', model: 'GT3' };

describe('getNewInBagKeys / isNewInBag', () => {
  test('marks a club that was added or switched in the latest update', () => {
    const keys = getNewInBagKeys([change({})]);
    expect(isNewInBag(keys, 'Scottie Scheffler', driver)).toBe(true);
  });

  test('matches names and models regardless of case and accents', () => {
    const keys = getNewInBagKeys([change({ player_name: 'Ludvig Åberg', new_model: 'gt3' })]);
    expect(isNewInBag(keys, 'Ludvig Aberg', driver)).toBe(true);
  });

  test('ignores removals, other players and other models', () => {
    const keys = getNewInBagKeys([
      change({ change_type: 'removed', new_model: undefined, old_model: 'GT3' }),
      change({ player_name: 'Rory McIlroy' }),
      change({ new_model: 'GT2' }),
    ]);
    expect(isNewInBag(keys, 'Scottie Scheffler', driver)).toBe(false);
  });

  test('only counts changes from the latest update, within a week of the newest', () => {
    const keys = getNewInBagKeys([
      change({ id: 'new', category: 'Putter', new_model: 'X', detected_at: '2026-12-21T09:00:00Z' }),
      change({ id: 'old', detected_at: '2026-12-01T09:00:00Z' }),
    ]);
    expect(isNewInBag(keys, 'Scottie Scheffler', driver)).toBe(false);
  });

  test('returns no keys when there are no changes', () => {
    expect(getNewInBagKeys([]).size).toBe(0);
  });
});
