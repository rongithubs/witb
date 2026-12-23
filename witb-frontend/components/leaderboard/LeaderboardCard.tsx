import { ArrowUpRight } from "lucide-react";
import { isChampionItem } from "@/lib/leaderboard-utils";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ClubImage } from "@/components/ui/ClubImage";
import type { ClubUsageItem } from "@/hooks/useLeaderboardData";

interface LeaderboardCardProps {
  item: ClubUsageItem & { category?: string };
  index: number;
}

export function LeaderboardCard({ item }: LeaderboardCardProps) {
  const isChampion = isChampionItem(item);
  const share = Math.min(item.percentage, 100);

  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <span className="figures w-7 shrink-0 text-base font-bold leading-6 text-foreground">
          #{item.rank}
        </span>

        <div className="min-w-0 flex-1">
          {isChampion && item.category && (
            <p className="kicker text-sm">
              Most played {item.category}
            </p>
          )}
          <div className="flex items-center gap-2">
            <BrandLogo
              brandName={item.brand}
              width={72}
              height={24}
              className="h-5 w-auto object-contain"
              fallbackClassName="text-sm"
            />
          </div>
          <p className="truncate text-sm font-semibold text-foreground">{item.model}</p>

          <div className="mt-2 flex items-center gap-2">
            <div className="h-1 flex-1 bg-muted" aria-hidden="true">
              <div className="h-full bg-flag" style={{ width: `${share}%` }} />
            </div>
            <span className="figures text-xs text-muted-foreground">
              {item.percentage}%
            </span>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {isChampion
                ? `In ${item.percentage}% of tour bags`
                : `${item.count} players`}
            </p>
            {item.brand_url && (
              <button
                type="button"
                onClick={() => window.open(item.brand_url, "_blank")}
                className="inline-flex items-center gap-0.5 text-xs font-medium text-flag underline-offset-4 hover:underline"
              >
                Brand site
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {isChampion && (
          <ClubImage
            brandName={item.brand}
            modelName={item.model}
            category={item.category}
            width={72}
            height={72}
            className="h-16 w-16 shrink-0 object-contain"
          />
        )}
      </div>
    </li>
  );
}
