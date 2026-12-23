import { describe, expect, it } from 'vitest'
import type { EBayProduct } from '@/types/schemas'
import { formatUsd, summarizePrices } from '../pricing'

const listing = (price: number) =>
  ({ price_info: { current_price: price } }) as unknown as EBayProduct

describe('summarizePrices', () => {
  it('returns zeros when there are no listings', () => {
    expect(summarizePrices([])).toEqual({
      minPrice: 0,
      maxPrice: 0,
      averagePrice: 0,
      listingCount: 0,
    })
  })

  it('returns the low, high, rounded average and count', () => {
    expect(summarizePrices([listing(100), listing(250), listing(201)])).toEqual({
      minPrice: 100,
      maxPrice: 250,
      averagePrice: 184,
      listingCount: 3,
    })
  })
})

describe('formatUsd', () => {
  it.each([
    [1234.5, {}, '$1,234.50'],
    [1234.5, { wholeDollars: true }, '$1,235'],
  ])('formats %s with %o as %s', (price, options, expected) => {
    expect(formatUsd(price, options)).toBe(expected)
  })
})
