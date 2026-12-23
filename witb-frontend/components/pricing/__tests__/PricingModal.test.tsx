import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PricingModal } from '../PricingModal';
import { PriceCard } from '../PriceCard';
import type { EBayProduct, EBaySearchResponse, WITBItem } from '@/types/schemas';

vi.mock('@/utils/ebayApi', () => ({ ebayApi: { searchForWITBItem: vi.fn() } }));

const CLUB: WITBItem = { category: 'Driver', brand: 'TaylorMade', model: 'Qi10' };
const NO_LISTINGS = { products: [] } as unknown as EBaySearchResponse;

describe('PricingModal', () => {
  test('opens as a bottom sheet on phones with named filter controls', () => {
    render(
      <PricingModal isOpen onClose={() => {}} witbItem={CLUB} initialSearchResponse={NO_LISTINGS} />,
    );

    const sheet = screen.getByRole('dialog');
    const phoneClasses = ['max-md:bottom-0', 'max-md:max-h-[75dvh]', 'max-md:rounded-t-2xl'];

    expect([
      phoneClasses.filter((c) => sheet.classList.contains(c)),
      screen.getAllByRole('combobox').map((box) => box.getAttribute('aria-label')),
      screen.getAllByRole('combobox').every((box) => box.classList.contains('h-10')),
    ]).toEqual([phoneClasses, ['Condition', 'Sort by'], true]);
  });
});

describe('PriceCard on phones', () => {
  const product = (image_url?: string, shipping_cost?: number) =>
    ({
      product_id: 'p1',
      title: 'Qi10 driver 9 degree',
      price_info: { current_price: 249.99, currency: 'USD', condition: 'Used', shipping_cost },
      listing_url: '#',
      listing_type: 'FixedPrice',
      image_url,
    }) as EBayProduct;

  test('shows the listing photo, price and free shipping, never a bare 0', () => {
    const { container } = render(<PriceCard product={product('https://i.ebayimg.com/x.jpg', 0)} />);
    const row = container.querySelector('button') as HTMLElement;

    expect([
      row.querySelector('img')?.getAttribute('src'),
      row.textContent?.includes('Used · Free shipping'),
      /(^|>)0(<|$)/.test(container.innerHTML),
    ]).toEqual(['https://i.ebayimg.com/x.jpg', true, false]);
  });

  test('swaps a broken listing photo for a plain placeholder', () => {
    const { container } = render(<PriceCard product={product('https://i.ebayimg.com/broken.jpg')} />);
    fireEvent.error(container.querySelector('button img') as HTMLImageElement);

    expect(container.querySelector('button img')).toBeNull();
  });
});
