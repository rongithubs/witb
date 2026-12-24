"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter } from "lucide-react";
import { WITBItem, EBaySearchResponse } from "@/types/schemas";
import { ebayApi } from "@/utils/ebayApi";
import { formatUsd, PriceSummary, summarizePrices } from "@/lib/pricing";
import { PriceCard } from "./PriceCard";
import { PricingSkeleton } from "./PricingSkeleton";

// Phones get a sheet that slides up over the lower three quarters of the screen; from md up it is the centred window.
const PHONE_SHEET = [
  "max-md:inset-x-0 max-md:bottom-0 max-md:top-auto max-md:left-0 max-md:max-h-[75dvh] max-md:max-w-none",
  "max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-t-2xl max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0 max-md:p-0",
  "max-md:data-[state=open]:slide-in-from-left-0 max-md:data-[state=open]:slide-in-from-bottom-10 max-md:data-[state=open]:zoom-in-100",
  "max-md:data-[state=closed]:slide-out-to-left-0 max-md:data-[state=closed]:slide-out-to-bottom-10 max-md:data-[state=closed]:zoom-out-100",
].join(" ");

/** Where the average sits between the lowest and highest price, as a percentage. */
export function averagePosition({ minPrice, maxPrice, averagePrice }: PriceSummary): number {
  if (maxPrice <= minPrice) return 50;
  const pct = ((averagePrice - minPrice) / (maxPrice - minPrice)) * 100;
  return Math.min(100, Math.max(0, pct));
}

/** Phone summary: a bar from lowest to highest price, with a dot at the average. */
function PriceRangeBar({ summary }: { summary: PriceSummary }) {
  const position = averagePosition(summary);
  const labelPosition = Math.min(78, Math.max(22, position));
  return (
    <div className="mt-3 md:hidden" data-testid="price-range-bar">
      <div className="mb-1 flex justify-between text-[0.7rem] text-muted-foreground">
        <span>Lowest</span>
        <span>{summary.listingCount} listings</span>
        <span>Highest</span>
      </div>
      <div
        className="relative h-1.5 rounded-full"
        style={{
          background:
            "linear-gradient(90deg, color-mix(in oklab, var(--flag) 25%, transparent), color-mix(in oklab, var(--flag) 60%, transparent))",
        }}
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-flag shadow-[0_0_0_3px_var(--background)]"
          style={{ left: `${position}%` }}
        />
      </div>
      <div className="relative mt-1.5 flex justify-between text-sm font-bold tabular-nums text-foreground">
        <span>{formatUsd(summary.minPrice, { wholeDollars: true })}</span>
        <span className="absolute -translate-x-1/2 text-flag" style={{ left: `${labelPosition}%` }}>
          avg {formatUsd(summary.averagePrice, { wholeDollars: true })}
        </span>
        <span>{formatUsd(summary.maxPrice, { wholeDollars: true })}</span>
      </div>
    </div>
  );
}

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  witbItem: WITBItem;
  initialPriceSummary?: PriceSummary | null;
  initialSearchResponse?: EBaySearchResponse | null;
}

export function PricingModal({
  isOpen,
  onClose,
  witbItem,
  initialPriceSummary,
  initialSearchResponse,
}: PricingModalProps) {
  const [searchResponse, setSearchResponse] =
    useState<EBaySearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCondition, setSelectedCondition] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "price-asc" | "price-desc" | "condition"
  >("price-asc");

  const fetchPricingData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await ebayApi.searchForWITBItem(
        witbItem.brand,
        witbItem.model,
        witbItem.category,
      );
      setSearchResponse(response);
    } catch (err) {
      setError("Failed to load pricing data. Please try again.");
      console.error("Error fetching pricing data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      // Use initialSearchResponse if available, otherwise fetch
      if (initialSearchResponse) {
        setSearchResponse(initialSearchResponse);
        setError(null);
      } else if (!searchResponse) {
        fetchPricingData();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialSearchResponse]);

  // Reset data when modal closes or witbItem changes
  useEffect(() => {
    if (!isOpen) {
      setSearchResponse(null);
      setError(null);
    }
  }, [isOpen, witbItem]);

  const filteredAndSortedProducts = () => {
    if (!searchResponse) return [];

    let products = [...searchResponse.products];

    // Filter by condition
    if (selectedCondition !== "all") {
      products = products.filter((p) =>
        p.price_info.condition
          .toLowerCase()
          .includes(selectedCondition.toLowerCase()),
      );
    }

    // Sort products
    products.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price_info.current_price - b.price_info.current_price;
        case "price-desc":
          return b.price_info.current_price - a.price_info.current_price;
        case "condition":
          return a.price_info.condition.localeCompare(b.price_info.condition);
        default:
          return 0;
      }
    });

    return products;
  };

  const getPriceStats = (): PriceSummary | null => {
    const products = filteredAndSortedProducts();
    if (products.length === 0) {
      // Use initial summary if available and no filtered products
      if (initialPriceSummary && initialPriceSummary.listingCount > 0) {
        return initialPriceSummary;
      }
      return null;
    }
    return summarizePrices(products);
  };

  const priceStats = getPriceStats();
  const products = filteredAndSortedProducts();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`flex flex-col gap-0 overflow-hidden ${PHONE_SHEET} md:max-h-[85vh] md:max-w-4xl md:gap-4`}
        closeClassName="max-md:right-2 max-md:top-3 max-md:flex max-md:h-10 max-md:w-10 max-md:items-center max-md:justify-center max-md:rounded-full max-md:[&_svg]:h-5 max-md:[&_svg]:w-5"
      >
        <DialogHeader className="flex-shrink-0 border-b border-border px-4 pb-3 pt-2 text-left md:px-0 md:pt-0">
          <div aria-hidden="true" className="mx-auto mb-2 h-1 w-10 rounded-full bg-muted-foreground/30 md:hidden" />
          <div>
            <DialogTitle className="mb-0.5 pr-10 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:mb-1 md:pr-0 md:text-xl md:normal-case md:tracking-normal md:text-foreground">
              Current Market Pricing
            </DialogTitle>
            <div className="space-y-1">
              <h3 className="pr-10 text-base font-semibold text-foreground md:pr-0 md:text-lg md:font-medium md:text-muted-foreground">
                {witbItem.brand} {witbItem.model}
              </h3>
              <div className="hidden flex-wrap items-center gap-2 md:flex">
                <Badge className="bg-accent text-flag">
                  {witbItem.category}
                </Badge>
                {witbItem.loft && (
                  <Badge variant="outline" className="text-xs">
                    {witbItem.loft} loft
                  </Badge>
                )}
                {witbItem.shaft && (
                  <Badge variant="outline" className="text-xs">
                    {witbItem.shaft} shaft
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Price Summary */}
          {priceStats && (
            <PriceRangeBar summary={priceStats} />
          )}
          {priceStats && (
            <div className="mt-2 hidden grid-cols-4 gap-2 md:grid">
              <div className="text-center px-1 py-1.5 md:px-3 md:py-2 bg-accent rounded">
                <div className="text-sm font-bold tabular-nums md:text-lg text-flag">
                  {formatUsd(priceStats.minPrice)}
                </div>
                <div className="text-[0.65rem] md:text-xs text-flag font-medium">
                  Lowest
                </div>
              </div>
              <div className="text-center px-1 py-1.5 md:px-3 md:py-2 bg-accent rounded">
                <div className="text-sm font-bold tabular-nums md:text-lg text-flag">
                  {formatUsd(priceStats.maxPrice)}
                </div>
                <div className="text-[0.65rem] md:text-xs text-flag font-medium">
                  Highest
                </div>
              </div>
              <div className="text-center px-1 py-1.5 md:px-3 md:py-2 bg-purple-50 dark:bg-purple-900/20 rounded">
                <div className="text-sm font-bold tabular-nums md:text-lg text-purple-600 dark:text-purple-400">
                  {formatUsd(priceStats.averagePrice)}
                </div>
                <div className="text-[0.65rem] md:text-xs text-purple-700 dark:text-purple-300 font-medium">
                  Average
                </div>
              </div>
              <div className="text-center px-1 py-1.5 md:px-3 md:py-2 bg-muted rounded">
                <div className="text-sm font-bold tabular-nums md:text-lg text-muted-foreground">
                  {priceStats.listingCount}
                </div>
                <div className="text-[0.65rem] md:text-xs text-muted-foreground font-medium">
                  Listings
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 md:flex md:items-center md:gap-4">
            <div className="hidden items-center gap-2 md:flex">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">
                Filters:
              </span>
            </div>
            <Select
              value={selectedCondition}
              onValueChange={setSelectedCondition}
            >
              <SelectTrigger className="h-10 w-full md:h-9 md:w-40" aria-label="Condition">
                <SelectValue placeholder="Condition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Conditions</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="excellent">Excellent</SelectItem>
                <SelectItem value="good">Good</SelectItem>
                <SelectItem value="used">Used</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={sortBy}
              onValueChange={(value) =>
                setSortBy(value as "price-asc" | "price-desc" | "condition")
              }
            >
              <SelectTrigger className="h-10 w-full md:h-9 md:w-40" aria-label="Sort by">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="condition">Condition</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <PricingSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-destructive text-4xl mb-4">⚠️</div>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={fetchPricingData} variant="outline">
                Try Again
              </Button>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground text-4xl mb-4">🔍</div>
              <p className="text-muted-foreground mb-2">
                No listings found for your current filters
              </p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your condition filter or search criteria
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 border-t border-border md:grid-cols-2 md:gap-4 md:border-t-0 lg:grid-cols-3">
              {products.map((product) => (
                <PriceCard key={product.product_id} product={product} />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
