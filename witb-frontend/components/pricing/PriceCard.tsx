"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Star, MapPin, Truck } from 'lucide-react';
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

  const getConditionColor = (condition: string) => {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('new')) return 'bg-accent text-flag';
    if (conditionLower.includes('excellent') || conditionLower.includes('like new')) return 'bg-accent text-flag';
    if (conditionLower.includes('good') || conditionLower.includes('very good')) return 'bg-accent text-flag';
    return 'bg-muted text-foreground';
  };

  const formatFeedbackPercentage = (percentage?: number) => {
    if (!percentage) return null;
    return `${percentage}%`;
  };

  const shipping = product.price_info.shipping_cost;
  const shippingNote =
    shipping === 0 ? 'Free shipping' : shipping && shipping > 0 ? `+${formatUsd(shipping)} shipping` : null;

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
    <div className={`
      hidden bg-card rounded-lg border border-border 
      p-4 transition-colors hover:border-flag/60 md:block
      ${className}
    `}>
      {/* Header with Image and Title */}
      <div className="flex gap-3 mb-3">
        {product.image_url && (
          <div className="flex-shrink-0">
            <img 
              src={product.image_url} 
              alt={product.title}
              className="w-16 h-16 object-cover rounded-lg border border-border"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          </div>
        )}
        <div className="flex-1 min-w-0 overflow-hidden">
          <h3 className="font-medium text-foreground text-sm mb-1 overflow-hidden">
            <div 
              className="leading-tight"
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {product.title}
            </div>
          </h3>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge className={`text-xs px-2 py-0.5 flex-shrink-0 ${getConditionColor(product.price_info.condition)}`}>
              {product.price_info.condition}
            </Badge>
            <Badge variant="outline" className="text-xs px-2 py-0.5 flex-shrink-0">
              {product.listing_type}
            </Badge>
          </div>
        </div>
      </div>

      {/* Price Section */}
      <div className="mb-3">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-flag">
              {formatUsd(product.price_info.current_price)}
            </span>
            {product.price_info.currency !== 'USD' && (
              <span className="text-sm text-muted-foreground">{product.price_info.currency}</span>
            )}
          </div>
          {product.price_info.buy_it_now_price && 
           product.price_info.buy_it_now_price !== product.price_info.current_price && (
            <span className="text-sm text-muted-foreground line-through">
              {formatUsd(product.price_info.buy_it_now_price)}
            </span>
          )}
        </div>
        
        {shipping !== undefined && shipping > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Truck className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              +{formatUsd(shipping)} shipping
            </span>
          </div>
        )}

        {product.price_info.shipping_cost === 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Truck className="h-3 w-3 text-flag" />
            <span className="text-sm text-flag font-medium">
              Free shipping
            </span>
          </div>
        )}
      </div>

      {/* Seller Info */}
      {product.seller_info && (
        <div className="flex items-center justify-between mb-3 text-sm text-muted-foreground min-w-0">
          <div className="flex items-center gap-1 min-w-0 flex-1">
            <span className="font-medium truncate max-w-24">{product.seller_info.username}</span>
            {product.seller_info.feedback_percentage && (
              <div className="flex items-center gap-0.5 flex-shrink-0">
                <Star className="h-3 w-3 text-flag fill-current" />
                <span>{formatFeedbackPercentage(product.seller_info.feedback_percentage)}</span>
                {product.seller_info.feedback_score && (
                  <span className="text-muted-foreground hidden sm:inline">
                    ({product.seller_info.feedback_score.toLocaleString()})
                  </span>
                )}
              </div>
            )}
          </div>
          {product.location && (
            <div className="flex items-center gap-1 flex-shrink-0">
              <MapPin className="h-3 w-3" />
              <span className="text-xs">{product.location}</span>
            </div>
          )}
        </div>
      )}

      {/* Action Button */}
      <Button
        onClick={handleViewListing}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
        size="sm"
      >
        <ExternalLink className="h-3 w-3 mr-1.5" />
        View on eBay
      </Button>
    </div>
    </>
  );
}