"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { memo, useEffect, useRef, useState } from "react";
import { WITBItem } from "@/types/schemas";
import { ChevronDown } from "lucide-react";
import { PriceButton } from "./pricing/PriceButton";
import { BrandMark } from "@/components/ui/BrandMark";
import { ClubImage } from "@/components/ui/ClubImage";
import { ClubSilhouette } from "@/components/ui/ClubSilhouette";
import { getClubHeadImagePath } from "@/lib/image-utils";
import { PlayerPhoto } from "@/components/ui/PlayerPhoto";
import { NewTag } from "@/components/ui/NewTag";
import { useNewInBag } from "@/hooks/useNewInBag";
import { isNewInBag } from "@/lib/new-in-bag";

type TournamentWinner = {
  winner: string;
  tournament: string;
  date: string;
  score: string;
  witb_items?: WITBItem[];
};

const TournamentWinnerWithBag = memo(function TournamentWinnerWithBag() {
  const [showEquipment, setShowEquipment] = useState(false);
  const newInBag = useNewInBag();
  // The button label changes length when the bag opens, which shifts the
  // score and button sideways. Measure both labels so the width can ease
  // between them instead of jumping.
  const openLabelRef = useRef<HTMLSpanElement>(null);
  const closedLabelRef = useRef<HTMLSpanElement>(null);
  const [labelWidths, setLabelWidths] = useState<{
    open: number;
    closed: number;
  } | null>(null);
  const {
    data: winnerData,
    error,
    isLoading,
  } = useSWR<TournamentWinner>("/tournament-winner", fetcher);

  const sortEquipmentByClubLength = (items: WITBItem[]) => {
    const clubOrder = {
      'driver': 1,
      '1-wood': 2,
      '2-wood': 3,
      '3-wood': 4,
      '4-wood': 5,
      '5-wood': 6,
      '6-wood': 7,
      '7-wood': 8,
      '9-wood': 9,
      'hybrid': 10,
      '1-hybrid': 10,
      '2-hybrid': 11,
      '3-hybrid': 12,
      '4-hybrid': 13,
      '5-hybrid': 14,
      '6-hybrid': 15,
      'iron': 16,
      '1-iron': 16,
      '2-iron': 17,
      '3-iron': 18,
      '4-iron': 19,
      '5-iron': 20,
      '6-iron': 21,
      '7-iron': 22,
      '8-iron': 23,
      '9-iron': 24,
      'pitching wedge': 25,
      'pw': 25,
      'gap wedge': 26,
      'gw': 26,
      'approach wedge': 27,
      'aw': 27,
      'sand wedge': 28,
      'sw': 28,
      'lob wedge': 29,
      'lw': 29,
      'wedge': 30,
      'putter': 31,
      'ball': 32,
    };

    return [...items].sort((a, b) => {
      const getClubOrder = (category: string) => {
        const normalizedCategory = category.toLowerCase();
        
        // Direct match
        if (clubOrder[normalizedCategory as keyof typeof clubOrder]) {
          return clubOrder[normalizedCategory as keyof typeof clubOrder];
        }
        
        // Check for partial matches
        for (const [key, value] of Object.entries(clubOrder)) {
          if (normalizedCategory.includes(key)) {
            return value;
          }
        }
        
        // Default to end if not found
        return 999;
      };

      return getClubOrder(a.category) - getClubOrder(b.category);
    });
  };

  const witbItems = sortEquipmentByClubLength(winnerData?.witb_items || []);
  const bagSize = witbItems.length;
  const openLabel = "Hide the winning bag";
  const closedLabel = `Open the winning bag (${bagSize})`;

  useEffect(() => {
    const measure = () => {
      if (openLabelRef.current && closedLabelRef.current) {
        setLabelWidths({
          open: openLabelRef.current.offsetWidth,
          closed: closedLabelRef.current.offsetWidth,
        });
      }
    };
    measure();
    document.fonts?.ready.then(measure);
  }, [bagSize]);

  if (isLoading) {
    return (
      <div
        className="grid animate-pulse gap-8 py-8 lg:grid-cols-[1.1fr_1fr]"
        role="status"
        aria-label="Loading latest winner"
      >
        <div>
          <div className="h-4 w-32 bg-muted" />
          <div className="mt-4 h-14 w-80 max-w-full bg-muted" />
          <div className="mt-4 h-5 w-64 max-w-full bg-muted" />
        </div>
        <div className="h-64 bg-muted" />
      </div>
    );
  }

  if (error || !winnerData) {
    return null;
  }

  return (
    <article className="pt-6">
      <div className="flex flex-col gap-5 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="flex min-w-0 items-end gap-5">
          <PlayerPhoto name={winnerData.winner} />
          <div className="min-w-0">
          <p className="kicker">Latest winner · {winnerData.tournament}</p>
          <h1
            className="mt-1 font-display text-3xl font-extrabold leading-[0.95] text-foreground sm:text-4xl"
            style={{ fontStretch: "115%" }}
          >
            {winnerData.winner}
          </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <dl className="flex gap-8 text-sm">
          {winnerData.score && (
            <div>
              <dt className="text-muted-foreground">To par</dt>
              <dd className="figures mt-0.5 text-2xl font-bold text-flag">
                {winnerData.score}
              </dd>
            </div>
          )}
          {winnerData.date && (
            <div>
              <dt className="text-muted-foreground">Won</dt>
              <dd className="mt-1.5 text-base font-medium text-foreground">
                {winnerData.date}
              </dd>
            </div>
          )}
        </dl>
        {witbItems.length > 0 && (
          <button
            type="button"
            onClick={() => setShowEquipment(!showEquipment)}
            aria-expanded={showEquipment}
            aria-controls="winner-bag"
            className="relative inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
          >
            <span
              className="relative inline-block overflow-hidden whitespace-nowrap transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={
                labelWidths
                  ? { width: showEquipment ? labelWidths.open : labelWidths.closed }
                  : undefined
              }
            >
              {showEquipment ? openLabel : closedLabel}
            </span>
            <span
              ref={openLabelRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute whitespace-nowrap"
            >
              {openLabel}
            </span>
            <span
              ref={closedLabelRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute whitespace-nowrap"
            >
              {closedLabel}
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${showEquipment ? "rotate-180" : ""}`}
            />
          </button>
        )}
        </div>
      </div>

      {witbItems.length > 0 && (
        <section
          id="winner-bag"
          aria-labelledby="winner-bag-title"
          aria-hidden={!showEquipment}
          inert={!showEquipment}
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out motion-reduce:transition-none ${
            showEquipment
              ? "mt-8 grid-rows-[1fr] opacity-100"
              : "mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
          <h2 id="winner-bag-title" className="sr-only">
            What was in the bag
          </h2>
          <ul className="grid grid-cols-2 gap-3 p-px sm:grid-cols-3 lg:grid-cols-5">
            {witbItems.map((item, index) => {
              const hasImage = Boolean(
                getClubHeadImagePath(item.brand, item.model),
              );
              return (
                <li key={index}>
                  <PriceButton
                    witbItem={item}
                    className={`tile group flex h-full w-full flex-col p-4 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring ${
                      isNewInBag(newInBag, winnerData.winner, item)
                        ? "bg-flag/5 ring-flag/50"
                        : ""
                    }`}
                    renderTrigger={(priceLabel) => (
                      <>
                        <span className="flex w-full items-center justify-between gap-2">
                          <span className="truncate text-xs text-muted-foreground">
                            {item.category}
                          </span>
                          <BrandMark brand={item.brand} align="right" />
                        </span>
                        <span className="my-3 flex h-20 w-full items-center justify-center rounded-md bg-gradient-to-b from-accent to-card">
                          {hasImage ? (
                            <ClubImage
                              brandName={item.brand}
                              modelName={item.model}
                              category={item.category}
                              width={140}
                              height={80}
                              className="h-16 w-auto"
                            />
                          ) : (
                            <ClubSilhouette
                              category={item.category}
                              className="h-14 w-auto text-muted-foreground/40 transition-colors group-hover:text-muted-foreground/60"
                            />
                          )}
                        </span>
                        <span className="flex w-full items-center gap-2">
                          <span className="truncate font-semibold text-foreground">
                            {item.model}
                          </span>
                          {isNewInBag(newInBag, winnerData.winner, item) && <NewTag />}
                        </span>
                        <span className="flex w-full items-baseline justify-between gap-2">
                          <span className="truncate text-xs text-muted-foreground">
                            {[item.loft, item.shaft].filter(Boolean).join(" · ") ||
                              "\u00a0"}
                          </span>
                          <span className="figures shrink-0 text-xs font-medium text-flag">
                            {priceLabel}
                          </span>
                        </span>
                      </>
                    )}
                  />
                </li>
              );
            })}
          </ul>
          </div>
        </section>
      )}
    </article>
  );
});

export default TournamentWinnerWithBag;
