"use client";

interface PricingSkeletonProps {
  className?: string;
}

export function PricingSkeleton({ className = '' }: PricingSkeletonProps) {
  return (
    <div className={`
      bg-card rounded-lg border border-border 
      p-4 animate-pulse ${className}
    `}>
      {/* Header with Image and Title */}
      <div className="flex gap-3 mb-3">
        {/* Image placeholder */}
        <div className="flex-shrink-0">
          <div className="w-16 h-16 bg-muted rounded-lg" />
        </div>
        <div className="flex-1 min-w-0">
          {/* Title placeholder */}
          <div className="h-4 bg-muted rounded mb-2" />
          <div className="h-4 bg-muted rounded w-3/4 mb-2" />
          {/* Badges placeholder */}
          <div className="flex items-center gap-2">
            <div className="h-5 w-16 bg-muted rounded" />
            <div className="h-5 w-20 bg-muted rounded" />
          </div>
        </div>
      </div>

      {/* Price Section */}
      <div className="mb-3">
        <div className="flex items-baseline justify-between mb-2">
          <div className="h-8 w-24 bg-muted rounded" />
          <div className="h-4 w-16 bg-muted rounded" />
        </div>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 bg-muted rounded" />
          <div className="h-4 w-20 bg-muted rounded" />
        </div>
      </div>

      {/* Seller Info */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1">
          <div className="h-4 w-16 bg-muted rounded" />
          <div className="h-3 w-3 bg-muted rounded" />
          <div className="h-4 w-12 bg-muted rounded" />
        </div>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 bg-muted rounded" />
          <div className="h-4 w-8 bg-muted rounded" />
        </div>
      </div>

      {/* Action Button */}
      <div className="h-8 bg-muted rounded" />
    </div>
  );
}