import { describe, expect, test } from 'vitest';
import { playerPageHref } from '../player-links';

describe('playerPageHref', () => {
  test.each([
    [{ id: '4f2c', slug: 'scottie-scheffler' }, '/players/scottie-scheffler'],
    [{ id: '4f2c' }, '/players/4f2c'],
  ])('links %o to %s', (player, expected) => {
    expect(playerPageHref(player)).toBe(expected);
  });
});
