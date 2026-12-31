import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bagValueNote, finishLabel, formatToPar, PlayerPageView, splitPlayerName } from '../PlayerPage';
import type { BagValueResponse, Player, PlayerResult } from '@/types/schemas';

vi.mock('@/components/pricing/PriceButton', () => ({ PriceButton: () => null }));
vi.mock('@/components/ui/Header', () => ({ default: () => null }));
vi.mock('@/hooks/usePlayerPage', () => ({ usePlayerPage: vi.fn() }));

const PLAYER: Player = {
  id: 'p1',
  name: 'Scottie Scheffler',
  country: 'USA',
  tour: 'OGWR',
  ranking: 1,
  witb_items: [
    { category: 'Driver', brand: 'TaylorMade', model: 'Qi10', loft: '8°' },
    { category: 'Putter', brand: 'TaylorMade', model: 'Spider Tour X' },
  ],
};

const WIN: PlayerResult = {
  event_id: 'e1',
  event_name: 'Hero World Challenge',
  start_date: '2026-12-03',
  course: 'Albany Golf Course',
  position: '1',
  to_par: -25,
  total_strokes: 263,
  rounds: [{ number: 1, strokes: 65, front: 32, back: 33 }],
};

const VALUE: BagValueResponse = {
  total: 189.5,
  priced_count: 1,
  item_count: 2,
  items: [
    { category: 'Driver', brand: 'TaylorMade', model: 'Qi10', used_price: 189.5 },
    { category: 'Putter', brand: 'TaylorMade', model: 'Spider Tour X', used_price: null },
  ],
};

const view = (overrides: Partial<React.ComponentProps<typeof PlayerPageView>> = {}) => (
  <PlayerPageView
    player={PLAYER}
    results={[WIN]}
    trackingSince="2026-12-28"
    changes={[]}
    bagValue={VALUE}
    isLoadingBagValue={false}
    bagValueFailed={false}
    {...overrides}
  />
);

describe('formatToPar', () => {
  test.each([
    [-25, '−25'],
    [0, 'E'],
    [3, '+3'],
    [null, ''],
  ])('shows %s as %s', (input, expected) => {
    expect(formatToPar(input)).toBe(expected);
  });
});

describe('finishLabel', () => {
  test.each([
    ['1', 'Won'],
    ['T4', 'T4'],
    ['MC', 'Missed cut'],
  ])('shows position %s as %s', (input, expected) => {
    expect(finishLabel(input)).toBe(expected);
  });
});

describe('splitPlayerName', () => {
  test.each([
    ['Scottie Scheffler', { first: 'Scottie', last: 'Scheffler' }],
    ['Min Woo Lee', { first: 'Min Woo', last: 'Lee' }],
    ['J.J. Spaun', { first: 'J.J.', last: 'Spaun' }],
    ['Davis Love III', { first: 'Davis', last: 'Love III' }],
    ['Nicolai Højgaard', { first: 'Nicolai', last: 'Højgaard' }],
    ['Madonna', { first: '', last: 'Madonna' }],
  ])('splits %s into a first line and a surname', (name, expected) => {
    expect(splitPlayerName(name)).toEqual(expected);
  });
});

describe('bagValueNote', () => {
  test('names the clubs that had no used listing', () => {
    expect(bagValueNote(VALUE)).toBe(
      'Adds a typical used eBay price for each club, the middle of what used ones sell for now. It covers 1 of 2 clubs. TaylorMade Spider Tour X had no used listings, so it is left out.',
    );
  });
});

describe('PlayerPageView', () => {
  test('starts with the bag closed and the value on its header', () => {
    render(view());
    const bagToggle = screen.getByRole('button', { name: /In the bag/ });

    expect([bagToggle.getAttribute('aria-expanded'), within(bagToggle).getByText('$190').textContent]).toEqual([
      'false',
      '$190',
    ]);
  });

  test('opening a score shows the course and both nines for each round', async () => {
    render(view());
    await userEvent.click(screen.getByRole('button', { name: /Hero World Challenge/ }));

    expect([
      screen.getByText('Albany Golf Course').textContent,
      screen.getByRole('row', { name: /Round 1/ }).textContent,
    ]).toEqual(['Albany Golf Course', 'Round 1323365']);
  });

  test('says when scores and changes start, instead of showing sample data', () => {
    render(view({ results: [], trackingSince: null }));

    expect([
      screen.getByText(/finishes show up here after the Monday refresh/).textContent?.length !== 0,
      screen.getByText(/No bag changes yet/).textContent?.length !== 0,
    ]).toEqual([true, true]);
  });
});
