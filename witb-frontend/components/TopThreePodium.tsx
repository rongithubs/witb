"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { usePlayersData } from "@/hooks/usePlayersData";
import { getPodium, getPrimaryBrand, type Medal, type PodiumSpot } from "@/lib/podium";
import { groupClubs } from "@/lib/club-groups";
import { PlayerPhoto } from "@/components/ui/PlayerPhoto";
import { PriceButton } from "@/components/pricing/PriceButton";
import { NewTag } from "@/components/ui/NewTag";
import { CollapsibleClubGroups } from "@/components/ui/CollapsibleClubGroups";
import { GolfBagIcon } from "@/components/ui/GolfBagIcon";
import { ClubImage } from "@/components/ui/ClubImage";
import { ClubSilhouette } from "@/components/ui/ClubSilhouette";
import { getBrandLogoPath, getClubHeadImagePath } from "@/lib/image-utils";
import { useNewInBag } from "@/hooks/useNewInBag";
import { isNewInBag } from "@/lib/new-in-bag";
import type { WITBItem } from "@/types/schemas";

const brass = (pct: number) => `color-mix(in oklab, var(--flag) ${pct}%, transparent)`;
const brassLight = (pct: number) =>
  `color-mix(in oklab, color-mix(in oklab, var(--flag) 70%, var(--foreground)) ${pct}%, transparent)`;

// Same 2-1-3 arrangement on every screen size; phones get a scaled-down copy.
const ORDER: Record<Medal, string> = {
  gold: "order-2",
  silver: "order-1",
  bronze: "order-3",
};

const BAND_STYLE = {
  background: `linear-gradient(90deg, transparent 0%, ${brass(6)} 30%, ${brass(9)} 50%, ${brass(6)} 70%, transparent 100%)`,
  maskImage:
    "linear-gradient(180deg, transparent, black 18%, black 82%, transparent), linear-gradient(90deg, transparent, black 6%, black 94%, transparent)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

const RISE_DELAY_MS: Record<Medal, number> = { gold: 120, silver: 220, bronze: 300 };

const DIVIDER = `linear-gradient(180deg, transparent, ${brass(55)} 30%, ${brass(55)} 70%, transparent)`;

/** A faint logo of the brand a player mostly carries, sitting behind them like a team badge. */
function BrandWatermark({ brand }: { brand: string }) {
  const logo = getBrandLogoPath(brand);
  return (
    <span
      aria-hidden="true"
      data-testid="brand-watermark"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.06] dark:opacity-[0.08]"
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- decorative, sized by CSS
        <img src={logo} alt="" className="w-[88%] max-w-none -translate-y-[8%] object-contain brightness-0 dark:invert" />
      ) : (
        <span
          className="-translate-y-1/4 font-display text-[clamp(1.5rem,7vw,4.5rem)] font-black uppercase leading-none text-foreground"
          style={{ fontStretch: "120%" }}
        >
          {brand}
        </span>
      )}
    </span>
  );
}

function PodiumPlayer({
  spot,
  isOpen,
  onToggle,
}: {
  spot: PodiumSpot;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const { player, rank, medal } = spot;
  const isFirst = rank === 1;
  const brand = getPrimaryBrand(player.witb_items);
  const panelId = `podium-bag-${player.id}`;

  return (
    <li
      className={`banner-rise group/player relative flex min-w-0 transition-[translate,scale,filter] duration-300 ease-out hover:-translate-y-3 hover:scale-[1.04] hover:drop-shadow-[0_14px_18px_color-mix(in_oklab,var(--flag)_28%,transparent)] focus-within:-translate-y-3 focus-within:scale-[1.04] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 motion-reduce:focus-within:translate-y-0 motion-reduce:focus-within:scale-100 flex-col items-center justify-end px-1 py-4 text-center sm:px-3 md:px-6 md:py-6 ${ORDER[medal]}`}
      style={{
        animationDelay: `${RISE_DELAY_MS[medal]}ms`,
        background: isFirst
          ? `linear-gradient(180deg, transparent, ${brassLight(28)} 30%, ${brassLight(22)} 75%, transparent)`
          : `linear-gradient(180deg, transparent, ${brass(4)} 30%, ${brass(4)} 75%, transparent)`,
      }}
    >
      {medal !== "silver" && (
        <span aria-hidden="true" className="absolute inset-y-2 -left-1 w-px md:-left-3" style={{ background: DIVIDER }} />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1 top-0 h-24 rounded-full blur-2xl md:inset-x-4 md:h-40"
        style={{ background: `radial-gradient(closest-side, ${brass(isFirst ? 30 : 5)}, transparent)` }}
      />

      {brand && <BrandWatermark brand={brand} />}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={`${isOpen ? "Close" : "Open"} ${player.name}'s bag`}
        className="absolute inset-0 z-0 cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flag"
      />
      <div className="pointer-events-none relative flex flex-col items-center">
        <span className="flex rounded-full ring-2 ring-transparent ring-offset-4 ring-offset-transparent transition-shadow group-hover/player:ring-flag/60 group-focus-within/player:ring-flag/60 [&_[role=tooltip]]:pointer-events-auto [&_button]:pointer-events-auto">
          <PlayerPhoto name={player.name} size={isFirst ? "podiumLead" : "podium"} />
        </span>
        <p
          aria-label={`Number ${rank} in the world`}
          className={`figures mt-2 font-display font-black leading-none md:mt-3 ${isFirst ? "text-4xl text-flag md:text-5xl" : "text-3xl text-foreground/70 md:text-4xl"}`}
          style={{ fontStretch: "115%" }}
        >
          {rank}
        </p>
        <h3
          className={`mt-1 max-w-full break-words font-display font-extrabold leading-tight text-foreground decoration-flag decoration-2 underline-offset-[6px] group-hover/player:underline group-focus-within/player:underline ${isFirst ? "text-base sm:text-xl md:text-3xl" : "text-sm sm:text-lg md:text-2xl"}`}
          style={{ fontStretch: "112%" }}
        >
          {player.name}
        </h3>
        {brand && <span className="sr-only">Mostly plays {brand}</span>}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-label={`${isOpen ? "Close" : "Open"} ${player.name}'s bag, ${player.witb_items.length} clubs`}
          title="See the clubs"
          className={`pointer-events-auto relative z-10 mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs md:mt-4 md:gap-1.5 md:px-3 font-semibold ring-1 transition-colors hover:bg-flag/10 hover:text-flag hover:ring-flag/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flag group-hover/player:text-flag group-hover/player:ring-flag/50 ${
            isOpen ? "bg-flag/10 text-flag ring-flag/60" : "text-muted-foreground ring-border"
          }`}
        >
          <GolfBagIcon className="h-4 w-4 md:h-5 md:w-5" />
          <span className="figures">{player.witb_items.length}</span>
        </button>
      </div>
    </li>
  );
}

function ClubThumb({ item }: { item: WITBItem }) {
  return getClubHeadImagePath(item.brand, item.model) ? (
    <ClubImage
      brandName={item.brand}
      modelName={item.model}
      category={item.category}
      width={88}
      height={56}
      className="h-7 w-11 shrink-0 object-contain"
    />
  ) : (
    <ClubSilhouette category={item.category} className="h-7 w-11 shrink-0 text-muted-foreground/40" />
  );
}

function PodiumBag({ spot, isOpen, onClose }: { spot: PodiumSpot; isOpen: boolean; onClose: () => void }) {
  const newInBag = useNewInBag();
  const { player } = spot;

  const renderClub = (item: WITBItem) => (
    <PriceButton
      witbItem={item}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition duration-200 hover:-translate-y-0.5 hover:bg-flag/10 hover:shadow-[0_6px_16px_-10px_var(--flag)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flag disabled:opacity-70 motion-reduce:transform-none"
      renderTrigger={() => (
        <>
          <ClubThumb item={item} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-sm">
              <span className="truncate font-semibold text-foreground">{item.model}</span>
              {isNewInBag(newInBag, player.name, item) && <NewTag />}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {[item.category, item.brand, item.loft].filter(Boolean).join(" · ")}
            </span>
          </span>
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-muted-foreground/40 md:hidden"
          />
        </>
      )}
    />
  );

  return (
    <section
      id={`podium-bag-${player.id}`}
      aria-label={`${player.name}'s bag`}
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out motion-reduce:transition-none ${
        isOpen ? "mt-2 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className="mx-2 rounded-3xl px-4 pb-10 pt-4 sm:mx-6 sm:px-8"
          style={{ background: `radial-gradient(ellipse 70% 100% at 50% 0%, ${brass(8)}, transparent 75%)` }}
        >
          <div className="mx-auto max-w-5xl">
            <div className="flex items-baseline justify-between gap-4 pb-5">
              <p className="kicker">
                {player.name}&apos;s bag · {player.witb_items.length} clubs
              </p>
              <span className="flex shrink-0 items-baseline gap-4">
                <Link href={`/players/${player.id}`} className="text-sm font-semibold text-flag hover:underline">
                  Player page
                </Link>
                <button type="button" onClick={onClose} className="text-sm font-semibold text-muted-foreground hover:text-foreground">
                  Close
                </button>
              </span>
            </div>

            {player.witb_items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No equipment data available</p>
            ) : (
              <>
                <CollapsibleClubGroups
                  className="md:hidden"
                  items={player.witb_items}
                  renderItem={(item, index) => (
                    <li key={`${item.category}-${item.model}-${index}`}>{renderClub(item)}</li>
                  )}
                />
                <div className="hidden gap-8 md:grid md:grid-cols-3">
                  {groupClubs(player.witb_items).map((group) => (
                    <div key={group.title}>
                      <p className="mb-3 font-display text-base font-bold text-foreground" style={{ fontStretch: "110%" }}>
                        {group.title}
                      </p>
                      <ul className="space-y-1">
                        {group.items.map((item, index) => (
                          <li key={`${item.category}-${item.model}-${index}`}>{renderClub(item)}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TopThreePodium() {
  const { players, isLoading, error } = usePlayersData(1, "OGWR");
  const [openId, setOpenId] = useState<string | null>(null);

  // The bag opens below all three players. On a phone that can be off screen,
  // so bring it into view once the drawer has started to open.
  useEffect(() => {
    if (!openId) return;
    const timer = window.setTimeout(() => {
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      document
        .getElementById(`podium-bag-${openId}`)
        ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [openId]);
  const podium = getPodium(players);

  if (error) return null;

  return (
    <section className="pt-8">
      <h2 className="kicker text-center">World ranking</h2>

      {isLoading ? (
        <div className="mt-4 h-72 animate-pulse rounded-3xl bg-muted/40" role="status" aria-label="Loading top three" />
      ) : (
        <>
          <div className="banner-rise relative mt-2 px-2 py-6 sm:px-8 md:py-10" style={BAND_STYLE}>
            <ol className="mx-auto grid max-w-5xl grid-cols-3 items-stretch gap-x-2 md:gap-x-6">
              {podium.map((spot) => (
                <PodiumPlayer
                  key={spot.player.id}
                  spot={spot}
                  isOpen={openId === spot.player.id}
                  onToggle={() => setOpenId((current) => (current === spot.player.id ? null : spot.player.id))}
                />
              ))}
            </ol>
          </div>
          {podium.map((spot) => (
            <PodiumBag
              key={spot.player.id}
              spot={spot}
              isOpen={openId === spot.player.id}
              onClose={() => setOpenId(null)}
            />
          ))}
        </>
      )}
    </section>
  );
}
