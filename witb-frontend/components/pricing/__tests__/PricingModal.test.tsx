import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PricingModal } from '../PricingModal';
import type { EBaySearchResponse, WITBItem } from '@/types/schemas';

vi.mock('@/utils/ebayApi', () => ({ ebayApi: { searchForWITBItem: vi.fn() } }));

const CLUB: WITBItem = { category: 'Driver', brand: 'TaylorMade', model: 'Qi10' };
const NO_LISTINGS = { products: [] } as unknown as EBaySearchResponse;

describe('PricingModal', () => {
  test('opens as a full-screen sheet on phones with large, named filter controls', () => {
    render(
      <PricingModal isOpen onClose={() => {}} witbItem={CLUB} initialSearchResponse={NO_LISTINGS} />,
    );

    const sheet = screen.getByRole('dialog');
    const phoneClasses = ['max-md:inset-0', 'max-md:h-dvh', 'max-md:rounded-none'];

    expect([
      phoneClasses.filter((c) => sheet.classList.contains(c)),
      screen.getAllByRole('combobox').map((box) => box.getAttribute('aria-label')),
      screen.getAllByRole('combobox').every((box) => box.classList.contains('h-11')),
    ]).toEqual([phoneClasses, ['Condition', 'Sort by'], true]);
  });
});
