import React from 'react';
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SeasonFinishGraph, seasonPoints, smoothPath } from '../SeasonFinishGraph';
import type { PlayerResult } from '@/types/schemas';

const start = (event_id: string, start_date: string, position: string, extra: Partial<PlayerResult> = {}): PlayerResult => ({
  event_id,
  event_name: `Event ${event_id}`,
  start_date,
  course: `Course ${event_id}`,
  position,
  to_par: -10,
  total_strokes: 270,
  rounds: [],
  ...extra,
});

const SEASON = [
  start('d', '2026-12-03', '1', { event_name: 'Hero World Challenge', course: 'Albany', to_par: -22 }),
  start('c', '2026-07-16', 'T4'),
  start('b', '2026-04-09', 'MC'),
  start('a', '2026-01-22', '1'),
  start('z', '2025-11-20', 'T2'),
];

describe('seasonPoints', () => {
  test("keeps the latest year's starts oldest first, reading ties and missed cuts", () => {
    expect(seasonPoints(SEASON).map((p) => [p.result.event_id, p.place, p.won])).toEqual([
      ['a', 1, true],
      ['b', null, false],
      ['c', 4, false],
      ['d', 1, true],
    ]);
  });
});

describe('smoothPath', () => {
  test('draws one curve that starts at the first point and ends on each later point in turn', () => {
    const POINTS: [number, number][] = [[0, 10], [10, 0], [20, 10], [30, 5]];
    const ends = smoothPath(POINTS)
      .split(/(?=[MC])/)
      .map((seg) => seg.slice(1).trim().split(/[\s,]+/).slice(-2).join(','));
    expect(ends).toEqual(['0,10', '10,0', '20,10', '30,5']);
  });

  test('draws nothing for fewer than two points', () => {
    expect(smoothPath([[4, 4]])).toBe('');
  });
});

describe('SeasonFinishGraph', () => {
  test('sums up the season and shows the latest start until another point is tapped', async () => {
    const user = userEvent.setup();
    render(<SeasonFinishGraph results={SEASON} />);
    expect(screen.getByText('2026 season')).toBeTruthy();
    expect(screen.getByText('Albany, Dec 3')).toBeTruthy();

    await user.click(screen.getAllByRole('button', { name: 'Event c, finished T4' })[0]);
    expect(screen.getByText('Course c, Jul 16')).toBeTruthy();
  });

  test('shows the latest start when scores arrive after a first render with none', () => {
    const { rerender } = render(<SeasonFinishGraph results={[]} />);
    rerender(<SeasonFinishGraph results={SEASON} />);

    expect(screen.getByText('Albany, Dec 3')).toBeTruthy();
  });

  test('shows nothing until there are at least two starts to draw', () => {
    const { container } = render(<SeasonFinishGraph results={[SEASON[0]]} />);
    expect(container.innerHTML).toBe('');
  });

  test('the blended laptop version draws a curve with no box and still shows the picked start', async () => {
    const user = userEvent.setup();
    const { container } = render(<SeasonFinishGraph results={SEASON} blended />);
    expect(container.querySelector('section')?.className).not.toMatch(/rounded|bg-/);
    expect(container.querySelector('polyline')).toBeNull();
    expect(screen.getByText('Albany, Dec 3')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Event c, finished T4' }));
    expect(screen.getByText('Course c, Jul 16')).toBeTruthy();
  });

  test('hovering a point with a mouse shows that start, and leaving goes back to the latest', async () => {
    const user = userEvent.setup();
    const { container } = render(<SeasonFinishGraph results={SEASON} blended />);

    await user.hover(screen.getByRole('button', { name: 'Event c, finished T4' }));
    expect(screen.getByText('Course c, Jul 16')).toBeTruthy();

    await user.unhover(container.querySelector('svg')!);
    expect(screen.getByText('Albany, Dec 3')).toBeTruthy();
  });

  test('a clicked start stays shown after the mouse moves away, until it is clicked again', async () => {
    const user = userEvent.setup();
    const { container } = render(<SeasonFinishGraph results={SEASON} blended />);
    const pointC = screen.getByRole('button', { name: 'Event c, finished T4' });

    await user.click(pointC);
    await user.unhover(container.querySelector('svg')!);
    expect(screen.getByText('Course c, Jul 16')).toBeTruthy();

    await user.click(pointC);
    await user.unhover(container.querySelector('svg')!);
    expect(screen.getByText('Albany, Dec 3')).toBeTruthy();
  });
});
