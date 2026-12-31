import React from 'react';
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from '../theme-toggle';
import { ThemeProvider } from '@/providers/theme-provider';

describe('ThemeToggle', () => {
  test('opens its menu without locking page scroll, so the sticky header stays put', async () => {
    render(
      <ThemeProvider defaultTheme="light">
        <ThemeToggle />
      </ThemeProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));

    expect([
      screen.getByRole('menuitem', { name: 'Dark' }) !== null,
      document.body.hasAttribute('data-scroll-locked'),
      document.body.style.pointerEvents,
    ]).toEqual([true, false, '']);
  });
});
