import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { averagePosition, PricingModal } from '../PricingModal';
import type { PriceSummary } from '@/lib/pricing';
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

describe('PriceCard on laptops', () => {
  const SELLER_PERCENT = 99.6;
  const listing = {
    product_id: 'p2',
    title: 'Qi10 driver head only',
    price_info: { current_price: 189.5, currency: 'USD', condition: 'Good', shipping_cost: 0 },
    seller_info: { username: 'golfseller', feedback_percentage: SELLER_PERCENT },
    listing_url: '#',
    listing_type: 'FixedPrice',
    image_url: 'https://i.ebayimg.com/y.jpg',
  } as EBayProduct;

  test('shows a wide row with a larger photo, seller rating and price, not a card', () => {
    render(<PriceCard product={listing} />);
    const row = screen.getAllByRole('button')[1];

    expect([
      ['hidden', 'md:flex'].every((c) => row.classList.contains(c)),
      row.querySelector('img')?.classList.contains('h-16'),
      row.textContent,
      screen.queryByText('View on eBay', { selector: 'button' }),
    ]).toEqual([
      true,
      true,
      `Qi10 driver head onlyGood · Free shipping · ★ ${SELLER_PERCENT}% seller$189.50eBayView on eBay`,
      null,
    ]);
  });
});

describe('averagePosition', () => {
  const summary = (minPrice: number, maxPrice: number, averagePrice: number) =>
    ({ minPrice, maxPrice, averagePrice, listingCount: 3 }) as PriceSummary;

  test.each([
    ['midway between lowest and highest', summary(100, 300, 200), 50],
    ['a quarter of the way up', summary(100, 500, 200), 25],
    ['at the middle when every listing costs the same', summary(250, 250, 250), 50],
    ['clamped to the bar when the average falls outside it', summary(100, 200, 260), 100],
  ])('places the average %s', (_label, input, expected) => {
    expect(averagePosition(input)).toBe(expected);
  });
});

describe('PricingModal price range bar', () => {
  test('shows one range bar on every screen size, with no separate price tiles', () => {
    const listing = (id: string, price: number) => ({
      product_id: id,
      title: `Listing ${id}`,
      price_info: { current_price: price, currency: 'USD', condition: 'Used' },
      listing_url: '#',
      listing_type: 'FixedPrice',
    });
    const response = { products: [listing('1', 100), listing('2', 200), listing('3', 300)] } as unknown as EBaySearchResponse;
    render(<PricingModal isOpen onClose={() => {}} witbItem={CLUB} initialSearchResponse={response} />);

    expect([
      screen.getByTestId('price-range-bar').textContent,
      screen.queryByText('Average'),
    ]).toEqual(['Lowest3 listingsHighest$100avg $200$300', null]);
  });
});
