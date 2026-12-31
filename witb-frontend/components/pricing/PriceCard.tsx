"use client";

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { EBayProduct } from '@/types/schemas';
import { formatUsd } from '@/lib/pricing';

interface PriceCardProps {
  product: EBayProduct;
  className?: string;
}

export function PriceCard({ product, className = '' }: PriceCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const handleViewListing = () => {
    window.open(product.listing_url, '_blank', 'noopener,noreferrer');
  };

  const shipping = product.price_info.shipping_cost;
  const shippingNote =
    shipping === 0 ? 'Free shipping' : shipping && shipping > 0 ? `+${formatUsd(shipping)} shipping` : null;
  const sellerPercent = product.seller_info?.feedback_percentage;
  const sellerNote = sellerPercent ? `★ ${sellerPercent}% seller` : null;

  return (
    <>
    <button
      type="button"
      onClick={handleViewListing}
      className={`flex w-full items-center gap-3 border-b border-border py-2.5 text-left transition-colors active:bg-accent md:hidden ${className}`}
    >
      {product.image_url && !imageFailed ? (
        <img
          src={product.image_url}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-12 w-12 shrink-0 rounded-md border border-border bg-white object-contain"
        />
      ) : (
        <span aria-hidden="true" className="h-12 w-12 shrink-0 rounded-md bg-muted" />
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="text-base font-bold tabular-nums text-flag">
            {formatUsd(product.price_info.current_price)}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {[product.price_info.condition, shippingNote].filter(Boolean).join(' · ')}
          </span>
        </span>
        <span className="block truncate text-sm text-foreground">{product.title}</span>
      </span>
      <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <span className="sr-only">View on eBay</span>
    </button>
    <button
      type="button"
      onClick={handleViewListing}
      className={`hidden w-full items-center gap-3.5 border-b border-border py-3 text-left transition-colors hover:bg-accent/60 md:flex ${className}`}
    >
      {product.image_url && !imageFailed ? (
        <img
          src={product.image_url}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-16 w-16 shrink-0 rounded-lg border border-border bg-white object-contain"
        />
      ) : (
        <span aria-hidden="true" className="h-16 w-16 shrink-0 rounded-lg bg-muted" />
      )}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm font-medium text-foreground">{product.title}</span>
        <span className="mt-1 block truncate text-xs text-muted-foreground">
          {[product.price_info.condition, shippingNote, sellerNote].filter(Boolean).join(' · ')}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-lg font-bold tabular-nums text-flag">
          {formatUsd(product.price_info.current_price)}
        </span>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          eBay
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
        </span>
      </span>
      <span className="sr-only">View on eBay</span>
    </button>
    </>
  );
}