import { describe, expect, test } from 'vitest';
import { getRankMovement } from '../rank-movement';

describe('getRankMovement', () => {
  test.each([
    { ranking: 3, previous: 7, expected: { kind: 'up', places: 4 } },
    { ranking: 12, previous: 9, expected: { kind: 'down', places: 3 } },
    { ranking: 48, previous: null, expected: { kind: 'new' } },
    { ranking: 5, previous: 5, expected: null },
    { ranking: 5, previous: undefined, expected: null },
    { ranking: null, previous: 4, expected: null },
    { ranking: undefined, previous: null, expected: null },
  ])('rank $ranking after $previous last week gives $expected', ({ ranking, previous, expected }) => {
    expect(getRankMovement(ranking, previous)).toEqual(expected);
  });
});
