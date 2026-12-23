import type { EBayProduct } from '@/types/schemas'

export type PriceSummary = {
  minPrice: number
  maxPrice: number
  averagePrice: number
  listingCount: number
}

export const EMPTY_PRICE_SUMMARY: PriceSummary = {
  minPrice: 0,
  maxPrice: 0,
  averagePrice: 0,
  listingCount: 0,
}

export function summarizePrices(products: EBayProduct[]): PriceSummary {
  if (products.length === 0) {
    return { ...EMPTY_PRICE_SUMMARY }
  }

  const prices = products.map((p) => p.price_info.current_price)
  return {
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    averagePrice: Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length),
    listingCount: products.length,
  }
}

export function formatUsd(price: number, options: { wholeDollars?: boolean } = {}): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    ...(options.wholeDollars ? { maximumFractionDigits: 0 } : {}),
  }).format(price)
}
