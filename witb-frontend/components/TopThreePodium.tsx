"use client";

import { useState } from "react";
import { usePlayersData } from "@/hooks/usePlayersData";
import { getPodium, getPrimaryBrand, type Medal, type PodiumSpot } from "@/lib/podium";
import { PlayerPhoto } from "@/components/ui/PlayerPhoto";
import { BrandMark } from "@/components/ui/BrandMark";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PriceButton } from "@/components/pricing/PriceButton";
import { NewTag } from "@/components/ui/NewTag";
import { useNewInBag } from "@/hooks/useNewInBag";
import { isNewInBag } from "@/lib/new-in-bag";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MEDAL_STYLE: Record<
  Medal,
  { label: string; ring: string; text: string; step: string; order: string }
> = {
  gold: {
    label: "Gold",
    ring: "ring-[#d4b47a]/70",
    text: "text-[#d4b47a]",
    step: "md:h-24",
    order: "order-1 md:order-2",
  },
  silver: {
    label: "Silver",
    ring: "ring-[#c4c8d0]/60",
    text: "text-[#c4c8d0]",
    step: "md:h-16",
    order: "order-2 md:order-1",
  },
  bronze: {
    label: "Bronze",
    ring: "ring-[#bd8659]/60",
    text: "text-[#bd8659]",
    step: "md:h-10",
    order: "order-3 md:order-3",
  },
};

function PodiumCard({
  spot,
  onViewBag,
}: {
  spot: PodiumSpot;
  onViewBag: () => void;
}) {
  const { player, medal, rank } = spot;
  const style = MEDAL_STYLE[medal];
  const brand = getPrimaryBrand(player.witb_items);

  return (
    <li className={`flex flex-col ${style.order}`}>
      <article
        className={`group flex flex-1 flex-col items-center rounded-lg bg-card px-5 pb-5 pt-6 text-center ring-1 ${style.ring} transition-transform duration-200 ease-out hover:-translate-y-1.5 focus-within:-translate-y-1.5 motion-reduce:transform-none`}
      >
        <p className={`text-sm font-semibold ${style.text}`}>
          {style.label} · No. {rank}
        </p>
        <div className="mt-4">
          <PlayerPhoto name={player.name} size="xl" />
        </div>
        <h3
          className="mt-4 font-display text-2xl font-extrabold leading-tight text-foreground"
          style={{ fontStretch: "112%" }}
        >
          {player.name}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {player.country}
          {brand ? ` · Mostly ${brand}` : ""}
        </p>
        <button
          type="button"
          onClick={onViewBag}
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          View bag
          <span className="text-xs opacity-80">({player.witb_items.length})</span>
        </button>
      </article>
      <div
        aria-hidden="true"
        className={`mt-2 hidden items-start justify-center rounded-t-md bg-muted md:flex ${style.step}`}
      >
        <span className={`figures pt-2 text-xl font-bold ${style.text}`}>{rank}</span>
      </div>
    </li>
  );
}

export function TopThreePodium() {
  const { players, isLoading, error } = usePlayersData(1, "OGWR");
  const [open, setOpen] = useState<PodiumSpot | null>(null);
  const newInBag = useNewInBag();
  const podium = getPodium(players);

  if (error) return null;

  return (
    <section className="pt-8">
      <SectionHeading title="Top three in the world" meta="Official World Golf Ranking" />

      {isLoading ? (
        <div className="mt-4 grid gap-4 md:grid-cols-3 md:items-end" role="status" aria-label="Loading top three">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`animate-pulse rounded-lg bg-card ${i === 1 ? "h-80" : "h-72"}`} />
          ))}
        </div>
      ) : (
        <ol className="mt-4 grid gap-4 md:grid-cols-3 md:items-end">
          {podium.map((spot) => (
            <PodiumCard key={spot.player.id} spot={spot} onViewBag={() => setOpen(spot)} />
          ))}
        </ol>
      )}

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto border-border bg-popover sm:max-w-xl">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl font-extrabold">
                  {open.player.name}&apos;s bag
                </DialogTitle>
                <DialogDescription>
                  No. {open.rank} in the world · tap a club to check used prices
                </DialogDescription>
              </DialogHeader>
              {open.player.witb_items.length === 0 ? (
                <p className="text-sm text-muted-foreground">No equipment data available</p>
              ) : (
                <ul className="divide-y divide-border">
                  {open.player.witb_items.map((item, index) => (
                    <li key={index}>
                      <PriceButton
                        witbItem={item}
                        className={`grid w-full grid-cols-[5.5rem_4rem_minmax(0,1fr)_auto] items-center gap-x-3 px-1 py-2.5 text-left hover:bg-accent ${
                          isNewInBag(newInBag, open.player.name, item) ? "bg-flag/5" : ""
                        }`}
                        renderTrigger={(priceLabel) => (
                          <>
                            <span className="truncate text-xs text-muted-foreground">{item.category}</span>
                            <BrandMark brand={item.brand} />
                            <span className="min-w-0">
                              <span className="flex items-center gap-2">
                                <span className="truncate text-sm font-semibold text-foreground">
                                  {item.model}
                                </span>
                                {isNewInBag(newInBag, open.player.name, item) && <NewTag />}
                              </span>
                              {(item.loft || item.shaft) && (
                                <span className="block truncate text-xs text-muted-foreground">
                                  {[item.loft, item.shaft].filter(Boolean).join(" · ")}
                                </span>
                              )}
                            </span>
                            <span className="figures text-xs font-medium text-flag">{priceLabel}</span>
                          </>
                        )}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
