import { describe, expect, test } from 'vitest';
import { groupClubs } from '../club-groups';
import type { WITBItem } from '@/types/schemas';

const club = (category: string, model: string): WITBItem => ({ category, brand: 'Brand', model });

describe('groupClubs', () => {
  test('splits a bag into woods, irons and wedges, then the rest, in bag order', () => {
    const bag = [
      club('Driver', 'D'),
      club('Irons', 'I'),
      club('3-wood', 'W3'),
      club('Putter', 'P'),
      club('Wedges', 'WG'),
      club('Hybrid', 'H'),
      club('Ball', 'B'),
    ];

    expect(groupClubs(bag)).toEqual([
      { title: 'Woods', items: [club('Driver', 'D'), club('3-wood', 'W3'), club('Hybrid', 'H')] },
      { title: 'Irons and wedges', items: [club('Irons', 'I'), club('Wedges', 'WG')] },
      { title: 'Putter and ball', items: [club('Putter', 'P'), club('Ball', 'B')] },
    ]);
  });

  test('leaves out groups with no clubs', () => {
    expect(groupClubs([club('Putter', 'P')])).toEqual([
      { title: 'Putter and ball', items: [club('Putter', 'P')] },
    ]);
  });

  test('an empty bag has no groups', () => {
    expect(groupClubs([])).toEqual([]);
  });
});
