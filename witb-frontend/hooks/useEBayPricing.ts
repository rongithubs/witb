import { useState, useCallback } from 'react';
import { WITBItem, EBaySearchResponse } from '@/types/schemas';
import { ebayApi } from '@/utils/ebayApi';
import { EMPTY_PRICE_SUMMARY, PriceSummary, summarizePrices } from '@/lib/pricing';

export type EBayPricingState = {
  priceSummary: PriceSummary | null;
  searchResponse: EBaySearchResponse | null;
  isLoading: boolean;
  hasError: boolean;
};

export type EBayPricingActions = {
  fetchPriceData: () => Promise<void>;
  reset: () => void;
};

export function useEBayPricing(witbItem: WITBItem): EBayPricingState & EBayPricingActions {
  const [priceSummary, setPriceSummary] = useState<PriceSummary | null>(null);
  const [searchResponse, setSearchResponse] = useState<EBaySearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const fetchPriceData = useCallback(async () => {
    if (isLoading) return; // Prevent concurrent requests

    setIsLoading(true);
    setHasError(false);
    
    try {
      const response = await ebayApi.searchForWITBItem(
        witbItem.brand,
        witbItem.model,
        witbItem.category
      );
      
      setSearchResponse(response);
      setPriceSummary(summarizePrices(response.products));
    } catch (error) {
      console.error('Error fetching price data:', error);
      setHasError(true);
      setPriceSummary({ ...EMPTY_PRICE_SUMMARY });
      setSearchResponse(null);
    } finally {
      setIsLoading(false);
    }
  }, [witbItem.brand, witbItem.model, witbItem.category, isLoading]);

  const reset = useCallback(() => {
    setPriceSummary(null);
    setSearchResponse(null);
    setIsLoading(false);
    setHasError(false);
  }, []);

  return {
    priceSummary,
    searchResponse,
    isLoading,
    hasError,
    fetchPriceData,
    reset,
  };
}