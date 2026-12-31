import React from 'react';
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CollapsibleClubGroups } from '../ui/CollapsibleClubGroups';
import type { WITBItem } from '@/types/schemas';

const BAG: WITBItem[] = [
  { category: 'Driver', brand: 'TaylorMade', model: 'Qi10' },
  { category: '3-wood', brand: 'TaylorMade', model: 'Qi35' },
  { category: 'Irons', brand: 'Srixon', model: 'ZX7' },
  { category: 'Putter', brand: 'Scotty Cameron', model: 'Newport 2' },
];

const renderBag = () =>
  render(
    <CollapsibleClubGroups items={BAG} renderItem={(item) => <li key={item.model}>{item.model}</li>} />,
  );

describe('CollapsibleClubGroups', () => {
  test('shows one header per club type with its count and brands, with only the first open', () => {
    renderBag();

    expect(
      screen.getAllByRole('button').map((b) => [b.textContent, b.getAttribute('aria-expanded')]),
    ).toEqual([
      ['Woods2TaylorMade', 'true'],
      ['Irons1Srixon', 'false'],
      ['Putter1Scotty Cameron', 'false'],
    ]);
  });

  test('tapping a folded header opens that group and tapping again folds it', async () => {
    const user = userEvent.setup();
    renderBag();
    const irons = screen.getByRole('button', { name: /Irons/ });
    const panel = document.getElementById(irons.getAttribute('aria-controls') as string) as HTMLElement;

    await user.click(irons);
    const opened = [irons.getAttribute('aria-expanded'), panel.getAttribute('aria-hidden'), panel.textContent];
    await user.click(irons);

    expect([opened, irons.getAttribute('aria-expanded')]).toEqual([['true', 'false', 'ZX7'], 'false']);
  });

  test('opens the first group when a bag has no woods', () => {
    render(
      <CollapsibleClubGroups
        items={BAG.filter((club) => !/driver|wood/i.test(club.category))}
        renderItem={(item) => <li key={item.model}>{item.model}</li>}
      />,
    );

    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-expanded'))).toEqual(['true', 'false']);
  });

  test('draws a faint line between the clubs inside a group, so each club reads as its own row', () => {
    const { container } = renderBag();
    const woods = Array.from(container.querySelectorAll('ul')).find((list) => list.textContent === 'Qi10Qi35');

    expect(woods?.className.split(/\s+/)).toEqual(expect.arrayContaining(['divide-y', 'divide-border']));
  });

  test('underlines the heading of an open club type, and not of a folded one', () => {
    renderBag();
    const underline = (name: RegExp) => screen.getByRole('button', { name }).className.includes('border-flag/40');

    expect([underline(/Woods/), underline(/Irons/)]).toEqual([true, false]);
  });
});
