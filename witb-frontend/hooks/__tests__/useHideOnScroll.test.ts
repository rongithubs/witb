import { describe, expect, test } from 'vitest';
import { ALWAYS_SHOW_ABOVE, nextHeaderHidden } from '../useHideOnScroll';

describe('nextHeaderHidden', () => {
  test.each([
    ['hides on a real scroll down', false, 400, 440, true],
    ['ignores a tiny scroll down', false, 400, 405, false],
    ['comes back on a small scroll up', true, 440, 430, false],
    ['stays hidden while holding still', true, 440, 440, true],
    ['always shows near the top', true, 200, ALWAYS_SHOW_ABOVE, false],
  ])('%s', (_label, wasHidden, lastY, y, expected) => {
    expect(nextHeaderHidden(wasHidden, lastY, y)).toBe(expected);
  });
});
