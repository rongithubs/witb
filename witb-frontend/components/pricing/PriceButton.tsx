"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink, Loader2 } from 'lucide-react';
import { WITBItem } from '@/types/schemas';
import { useEBayPricing } from '@/hooks/useEBayPricing';
import { PricingModal } from './PricingModal';

interface PriceButtonProps {
  witbItem: WITBItem;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
  /**
   * Render your own clickable surface (such as a whole club tile) instead of
   * the default button. Receives the current price label.
   */
  renderTrigger?: (priceLabel: string, isLoading: boolean) => React.ReactNode;
}

export function PriceButton({ 
  witbItem, 
  variant = 'outline', 
  size = 'sm',
  className = '',
  renderTrigger,
}: PriceButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { priceSummary, searchResponse, isLoading, hasError, fetchPriceData } = useEBayPricing(witbItem);

  const handlePriceCheck = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Fetch data if we don't have it yet or if there was an error
    if (!priceSummary && !isLoading || hasError && !isLoading) {
      await fetchPriceData();
    }
    
    setIsModalOpen(true);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(price);
  };

  const formatPriceRange = () => {
    if (hasError) {
      return 'Error';
    }
    
    if (!priceSummary) {
      return 'Check Price';
    }
    
    if (priceSummary.listingCount === 0) {
      return 'No Data';
    }

    if (priceSummary.minPrice === priceSummary.maxPrice) {
      return formatPrice(priceSummary.minPrice);
    }

    return `${formatPrice(priceSummary.minPrice)} - ${formatPrice(priceSummary.maxPrice)}`;
  };

  const modal = (
    <PricingModal
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      witbItem={witbItem}
      initialPriceSummary={priceSummary}
      initialSearchResponse={searchResponse}
    />
  );

  if (renderTrigger) {
    return (
      <>
        <button
          type="button"
          onClick={handlePriceCheck}
          disabled={isLoading}
          className={className}
          title={`Check current eBay prices for ${witbItem.brand} ${witbItem.model}`}
        >
          {renderTrigger(
            isLoading ? 'Loading...' : priceSummary ? formatPriceRange() : 'See prices',
            isLoading,
          )}
        </button>
        {modal}
      </>
    );
  }

  return (
    <>
      <Button
        onClick={handlePriceCheck}
        variant={variant}
        size={size}
        disabled={isLoading}
        className={`
          h-7 px-2 font-mono
          ${hasError ? 'text-destructive' : ''}
          ${className}
        `}
        title={hasError ? `Error loading prices - click to retry` : `Check current eBay prices for ${witbItem.brand} ${witbItem.model}`}
      >
        <div className="flex items-center gap-1.5">
          {isLoading && (
            <Loader2 className={`${size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} animate-spin text-muted-foreground`} />
          )}
          <span className={`${size === 'sm' ? 'text-xs' : 'text-sm'} font-medium tabular-nums`}>
            {isLoading ? 'Loading...' : formatPriceRange()}
          </span>
          {!isLoading && (
            <ExternalLink className={`${size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3'} text-muted-foreground`} />
          )}
        </div>
      </Button>

      {modal}
    </>
  );
}