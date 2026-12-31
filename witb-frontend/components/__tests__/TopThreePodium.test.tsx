import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopThreePodium } from '../TopThreePodium';
import type { Player } from '@/types/schemas';

const player = (id: string, name: string, ranking: number): Player => ({
  id,
  name,
  country: 'USA',
  tour: 'OGWR',
  ranking,
  witb_items: [{ category: 'Driver', brand: 'TaylorMade', model: `${name} driver` }],
});

const PLAYERS = [player('a', 'Alpha Golfer', 1), player('b', 'Bravo Golfer', 2), player('c', 'Charlie Golfer', 3)];

vi.mock('@/hooks/usePlayersData', () => ({
  usePlayersData: () => ({ players: PLAYERS, isLoading: false, error: null }),
}));
vi.mock('@/hooks/useNewInBag', () => ({ useNewInBag: () => new Set<string>() }));

const bagOf = (name: string) =>
  document.getElementById(`podium-bag-${PLAYERS.find((p) => p.name === name)?.id}`) as HTMLElement;

describe('TopThreePodium', () => {
  test("the bag icon opens only that player's bag, and clicking again closes it", async () => {
    const user = userEvent.setup();
    render(<TopThreePodium />);

    await user.click(screen.getByRole('button', { name: /^Open Bravo Golfer's bag/ }));
    expect(PLAYERS.map((p) => bagOf(p.name).getAttribute('aria-hidden'))).toEqual(['true', 'false', 'true']);

    await user.click(screen.getByRole('button', { name: /^Close Bravo Golfer's bag/ }));
    expect(bagOf('Bravo Golfer').getAttribute('aria-hidden')).toBe('true');
  });

  test("clicking a player's slot opens their player page", () => {
    render(<TopThreePodium />);
    const bravo = PLAYERS.find((p) => p.name === 'Bravo Golfer');

    expect(
      screen.getByRole('link', { name: "Open Bravo Golfer's player page" }).getAttribute('href'),
    ).toBe(`/players/${bravo?.id}`);
  });

  test('the golf bag icon opens the same bag and names the club count', async () => {
    const user = userEvent.setup();
    render(<TopThreePodium />);

    await user.click(screen.getByRole('button', { name: "Open Alpha Golfer's bag, 1 clubs" }));

    expect(bagOf('Alpha Golfer').getAttribute('aria-hidden')).toBe('false');
  });

  test('opening a bag scrolls it into view, so phones see it below the three players', async () => {
    const scrollIntoView = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const user = userEvent.setup();
    render(<TopThreePodium />);

    await user.click(screen.getByRole('button', { name: /^Open Charlie Golfer's bag/ }));

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.contexts[0]).toBe(bagOf('Charlie Golfer'));
  });

  test('shows each player\'s main brand as a faint logo behind them, not as a text label', () => {
    render(<TopThreePodium />);

    expect([
      screen.getAllByTestId('brand-watermark').map((mark) => mark.querySelector('img')?.getAttribute('src')),
      screen.queryByText(/^Mostly/, { selector: 'p' }),
    ]).toEqual([
      ['/images/brands/taylormade-logo.png', '/images/brands/taylormade-logo.png', '/images/brands/taylormade-logo.png'],
      null,
    ]);
  });

  test('falls back to the brand name in faint letters when there is no logo file', () => {
    PLAYERS[0].witb_items = [{ category: 'Driver', brand: 'Srixon', model: 'ZX' }];
    render(<TopThreePodium />);

    expect(screen.getAllByTestId('brand-watermark').map((mark) => mark.textContent)).toContain('Srixon');
    PLAYERS[0].witb_items = [{ category: 'Driver', brand: 'TaylorMade', model: 'Alpha Golfer driver' }];
  });
});
