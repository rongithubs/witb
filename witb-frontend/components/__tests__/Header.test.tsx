import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from '../ui/Header';

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/components/ui/MobileMenu', () => ({ MobileMenu: () => null }));
vi.mock('@/providers/auth-provider', () => ({
  useAuth: () => ({ user: null, loading: false, signInWithGoogle: vi.fn(), signOut: vi.fn() }),
}));
vi.mock('@/components/theme-toggle', () => ({ ThemeToggle: () => <button type="button">Theme</button> }));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Header on phones', () => {
  test('keeps everything on one row: links, a search button and an icon-only sign in', () => {
    vi.stubEnv('NEXT_PUBLIC_ENABLE_ACCOUNTS', 'true');
    const { container } = render(<Header onSearch={() => {}} />);

    expect([
      container.querySelectorAll('header > div > div').length,
      screen.getAllByRole('link', { name: 'Rankings' }).length,
      screen.getByRole('button', { name: 'Open search' }).getAttribute('aria-expanded'),
      screen.getAllByRole('button', { name: 'Sign in with Google' }).map((b) => b.textContent?.trim()),
    ]).toEqual([1, 1, 'false', ['Sign in with Google', '']]);
  });

  test('hides sign in on phone and laptop while accounts are switched off', () => {
    vi.stubEnv('NEXT_PUBLIC_ENABLE_ACCOUNTS', 'false');
    render(<Header onSearch={() => {}} />);

    expect(screen.queryAllByRole('button', { name: 'Sign in with Google' })).toEqual([]);
  });

  test('the search button opens a full-row search box, and Cancel clears and closes it', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<Header onSearch={onSearch} />);

    await user.click(screen.getByRole('button', { name: 'Open search' }));
    const boxes = screen.getAllByRole('textbox', { name: 'Search players or equipment' });
    await user.type(boxes[boxes.length - 1], 'Qi10');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect([
      boxes.length,
      onSearch.mock.calls.at(-2)?.[0],
      onSearch.mock.calls.at(-1)?.[0],
      screen.queryByRole('button', { name: 'Cancel' }),
    ]).toEqual([2, 'Qi10', '', null]);
  });
});
