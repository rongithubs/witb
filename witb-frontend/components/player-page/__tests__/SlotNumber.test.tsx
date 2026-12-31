import React from 'react';
import { describe, expect, test } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { SlotNumber } from '../SlotNumber';

const VALUE = '$3,486';
const LANDING_SPOTS = ['translateY(-23em)', 'translateY(-24em)', 'translateY(-28em)', 'translateY(-26em)'];

const reelStrips = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-reel]')).map((strip) => strip.style.transform);

describe('SlotNumber', () => {
  test('spins four digits and says it is loading while the value is on its way', () => {
    const { container } = render(<SlotNumber text={VALUE} isLoading />);
    expect(container.querySelector('[aria-live]')?.textContent).toBe('Loading');
    expect(screen.queryByText(VALUE)).toBeNull();
    expect(container.querySelectorAll('[data-reel]')).toHaveLength(4);
  });

  test('lands each digit on the value once it arrives, and reads out the whole value', async () => {
    const { container, rerender } = render(<SlotNumber text={VALUE} isLoading />);
    rerender(<SlotNumber text={VALUE} isLoading={false} />);

    expect(container.querySelector('[aria-live]')?.textContent).toBe(VALUE);
    await waitFor(() => expect(reelStrips(container)).toEqual(LANDING_SPOTS));
  });

  test('shows the value plainly, with no spin, when it is already there on the first render', () => {
    const { container } = render(<SlotNumber text={VALUE} isLoading={false} />);
    expect(container.textContent).toBe(VALUE);
    expect(container.querySelectorAll('[data-reel]')).toHaveLength(0);
  });
});
