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
  test('shows one folded header per club type with its count and brands', () => {
    renderBag();

    expect(
      screen.getAllByRole('button').map((b) => [b.textContent, b.getAttribute('aria-expanded')]),
    ).toEqual([
      ['Woods2TaylorMade', 'false'],
      ['Irons1Srixon', 'false'],
      ['Putter1Scotty Cameron', 'false'],
    ]);
  });

  test('tapping a header opens that group and tapping again folds it', async () => {
    const user = userEvent.setup();
    renderBag();
    const woods = screen.getByRole('button', { name: /Woods/ });
    const panel = document.getElementById(woods.getAttribute('aria-controls') as string) as HTMLElement;

    await user.click(woods);
    const opened = [woods.getAttribute('aria-expanded'), panel.getAttribute('aria-hidden'), panel.textContent];
    await user.click(woods);

    expect([opened, woods.getAttribute('aria-expanded')]).toEqual([['true', 'false', 'Qi10Qi35'], 'false']);
  });
});
