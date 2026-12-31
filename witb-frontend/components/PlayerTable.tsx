"use client";

import Link from "next/link";
import type {
  Player,
  WITBItem,
  PaginatedPlayersResponse,
} from "@/types/schemas";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDownIcon, ChevronUpIcon, Heart } from "lucide-react";
import { useOWGRInfo } from "@/hooks/useOWGRInfo";
import { useAuth } from "@/providers/auth-provider";
import { useFavorites } from "@/providers/favorites-provider";
import { PriceButton } from "@/components/pricing/PriceButton";
import heartStyles from "@/components/ui/heartAnimations.module.css";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BrandMark } from "@/components/ui/BrandMark";
import { Collapse } from "@/components/ui/Collapse";
import { accountsEnabled } from "@/lib/features";
import { PlayerPhoto } from "@/components/ui/PlayerPhoto";
import { playerPageHref } from "@/lib/player-links";
import { RankMovement } from "@/components/ui/RankMovement";
import { CollapsibleClubGroups } from "@/components/ui/CollapsibleClubGroups";
import { NewTag } from "@/components/ui/NewTag";
import { useNewInBag } from "@/hooks/useNewInBag";
import { isNewInBag } from "@/lib/new-in-bag";

interface PlayerTableProps {
  players: Player[];
  isLoading: boolean;
  error: Error | null;
  playersResponse?: PaginatedPlayersResponse;
  page: number;
  onPageChange: (page: number) => void;
  onWitbExpansionChange?: (hasExpanded: boolean) => void;
}

export function PlayerTable({
  players,
  isLoading,
  error,
  playersResponse,
  page,
  onPageChange,
  onWitbExpansionChange,
}: PlayerTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const { owgrInfo, formatLastUpdated } = useOWGRInfo(
    playersResponse?.system_info,
  );
  const { user } = useAuth();
  const showFavorites = accountsEnabled();
  const newInBag = useNewInBag();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const [togglingFavorites, setTogglingFavorites] = useState<Set<string>>(
    new Set(),
  );
  const [animatingFavorites, setAnimatingFavorites] = useState<Set<string>>(
    new Set(),
  );
  const [favoriteAnimations, setFavoriteAnimations] = useState<
    Map<string, "filling" | "unfilling" | "success">
  >(new Map());

  const toggleRowExpansion = (playerId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(playerId)) {
      newExpanded.delete(playerId);
    } else {
      newExpanded.add(playerId);
    }
    setExpandedRows(newExpanded);

    // Notify parent component about expansion state change
    onWitbExpansionChange?.(newExpanded.size > 0);
  };

  const toggleFavorite = async (playerId: string) => {
    if (!user) return;

    const currentlyFavorited = isFavorite(playerId);

    // Start animation immediately for better UX
    setTogglingFavorites((prev) => new Set(prev).add(playerId));
    setAnimatingFavorites((prev) => new Set(prev).add(playerId));
    setFavoriteAnimations((prev) =>
      new Map(prev).set(playerId, currentlyFavorited ? "unfilling" : "filling"),
    );

    try {
      if (currentlyFavorited) {
        await removeFavorite(playerId);
      } else {
        await addFavorite(playerId);
      }

      // Add success animation after API call
      setFavoriteAnimations((prev) => new Map(prev).set(playerId, "success"));
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    } finally {
      // Clean up animations and loading states
      setTimeout(() => {
        setTogglingFavorites((prev) => {
          const newSet = new Set(prev);
          newSet.delete(playerId);
          return newSet;
        });
        setAnimatingFavorites((prev) => {
          const newSet = new Set(prev);
          newSet.delete(playerId);
          return newSet;
        });
        setFavoriteAnimations((prev) => {
          const newMap = new Map(prev);
          newMap.delete(playerId);
          return newMap;
        });
      }, 600);
    }
  };

  const getHeartClasses = (playerId: string, size: "sm" | "md" = "md") => {
    const sizeClasses = size === "sm" ? "h-3 w-3" : "h-4 w-4";
    const baseClasses = `${sizeClasses} ${heartStyles.heartIcon} transition-all duration-200`;
    const isFav = isFavorite(playerId);
    const animation = favoriteAnimations.get(playerId);
    const isAnimating = animatingFavorites.has(playerId);

    let classes = `${baseClasses} text-foreground`;

    // Add animation classes
    if (animation === "filling") {
      classes += ` ${heartStyles.heartFavoriting}`;
    } else if (animation === "unfilling") {
      classes += ` ${heartStyles.heartUnfavoriting}`;
    } else if (animation === "success") {
      classes += ` ${heartStyles.heartSuccess}`;
    }

    // Add state classes
    if (isFav) {
      classes += ` fill-current ${heartStyles.favorited}`;
      if (!isAnimating) {
        classes += ` ${heartStyles.heartFavorited}`;
      }
    } else {
      classes += ` ${heartStyles.unfavorited}`;
    }

    // Add loading state
    if (isAnimating && !animation) {
      classes += ` ${heartStyles.heartLoading}`;
    }

    return classes;
  };

  const getButtonClasses = (playerId: string, baseClasses: string) => {
    const isAnimating = animatingFavorites.has(playerId);
    let classes = `${baseClasses} ${heartStyles.favoriteButton}`;

    if (isAnimating) {
      classes += ` ${heartStyles.favoriteButtonAnimating}`;
    }

    return classes;
  };

  const getKeyClubs = (witbItems: WITBItem[]) => {
    const keyCategories = ["Driver", "Putter", "Ball"];
    return witbItems
      .filter((item) =>
        keyCategories.some((category) =>
          item.category.toLowerCase().includes(category.toLowerCase()),
        ),
      )
      .slice(0, 3);
  };

  const getPrimaryBrand = (witbItems: WITBItem[]) => {
    if (witbItems.length === 0) return "N/A";

    // Count brand frequency
    const brandCounts = witbItems.reduce(
      (acc, item) => {
        acc[item.brand] = (acc[item.brand] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Return most frequent brand
    return (
      Object.entries(brandCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A"
    );
  };

  const getLastUpdated = (player: Player) => {
    if (player.last_updated) {
      return new Date(player.last_updated).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
    return "Not updated";
  };

  const getCompactDate = (player: Player) => {
    if (player.last_updated) {
      const date = new Date(player.last_updated);
      return date
        .toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
        .replace(" ", "");
    }
    return "None";
  };

  const heading = (
    <SectionHeading
      title="World ranking"
      meta={
        owgrInfo ? (
          <span>
            OWGR, updated {formatLastUpdated}
            <span className="hidden sm:inline">
              {" "}
              · {owgrInfo.updated_count} players
            </span>
          </span>
        ) : undefined
      }
    />
  );

  if (isLoading) {
    return (
      <div>
        {heading}
        <div className="divide-y divide-border">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex animate-pulse items-center gap-4 py-3">
              <div className="h-4 w-6 bg-muted" />
              <div className="h-4 w-40 bg-muted" />
              <div className="ml-auto h-4 w-20 bg-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {heading}
        <p className="py-6 text-sm text-destructive">
          Error loading players: {error.message}
        </p>
      </div>
    );
  }

  const favoriteTitle = (playerId: string) =>
    !user
      ? "Sign in to add favorites"
      : isFavorite(playerId)
        ? "Remove from favorites"
        : "Add to favorites";

  const columns =
    "md:grid md:grid-cols-[3rem_minmax(0,2.6fr)_3.5rem_minmax(0,3.4fr)_6rem_6rem] md:gap-4";

  return (
    <div>
      {heading}
      <div className="tile px-4">
      <div
        className={`hidden border-b border-border py-2 ${columns}`}
        aria-hidden="true"
      >
        <span className="text-xs text-muted-foreground">Pos</span>
        <span className="text-xs text-muted-foreground">Player</span>
        <span className="text-xs text-muted-foreground">Ctry</span>
        <span className="text-xs text-muted-foreground">Driver · Putter · Ball</span>
        <span className="text-xs text-muted-foreground">Updated</span>
        <span className="sr-only">Actions</span>
      </div>

      <div className="divide-y divide-border">
        {players.map((player) => {
          const isOpen = expandedRows.has(player.id);
          const keyClubs = getKeyClubs(player.witb_items);

          return (
            <div key={player.id}>
              {/* Mobile row */}
              <div className="flex items-center gap-3 py-2.5 md:hidden">
                <span className="flex w-8 shrink-0 flex-col items-start gap-1">
                  <span className="figures text-base font-bold leading-none text-foreground">
                    {player.ranking || "-"}
                  </span>
                  <RankMovement ranking={player.ranking} previousRanking={player.previous_ranking} />
                </span>
                <Link
                  href={playerPageHref(player)}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <PlayerPhoto name={player.name} size="xs" showCredit={false} />
                  <span className="block truncate font-semibold text-foreground">
                    {player.name}
                  </span>
                </Link>
                <span className="figures shrink-0 text-xs text-muted-foreground">
                  {getCompactDate(player)}
                </span>
                <div className="flex shrink-0 items-center">
                  {showFavorites && (
                    <Button
                      onClick={() => toggleFavorite(player.id)}
                      variant="ghost"
                      size="sm"
                      disabled={togglingFavorites.has(player.id) || !user}
                      className="h-8 w-8 p-0"
                      title={favoriteTitle(player.id)}
                    >
                      <Heart className={getHeartClasses(player.id, "sm")} />
                    </Button>
                  )}
                  <Button
                    onClick={() => toggleRowExpansion(player.id)}
                    variant="ghost"
                    size="sm"
                    aria-label={isOpen ? "Hide bag" : "Show bag"}
                    className="h-8 w-8 p-0"
                  >
                    {isOpen ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Desktop row */}
              <div
                className={`hidden items-center py-3 ${columns}`}
              >
                <span className="flex flex-col items-start gap-1">
                  <span className="figures text-lg font-bold leading-none text-foreground">
                    {player.ranking ?? "-"}
                  </span>
                  <RankMovement ranking={player.ranking} previousRanking={player.previous_ranking} />
                </span>

                <Link
                  href={playerPageHref(player)}
                  className="group/name flex min-w-0 items-center gap-3"
                >
                  <PlayerPhoto name={player.name} size="xs" showCredit={false} />
                  <div className="min-w-0">
                    <div className="truncate font-semibold leading-tight text-foreground group-hover/name:underline">
                      {player.name}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      Mostly {getPrimaryBrand(player.witb_items)}
                    </div>
                  </div>
                </Link>

                <span className="figures text-xs uppercase text-muted-foreground">
                  {player.country.slice(0, 3)}
                </span>

                <div className="min-w-0 text-sm">
                  {keyClubs.length === 0 ? (
                    <span className="text-muted-foreground">No key clubs</span>
                  ) : (
                    <ul className="space-y-0.5">
                      {keyClubs.map((club, index) => (
                        <li key={index} className="flex min-w-0 items-center gap-2">
                          <span className="w-12 shrink-0 text-xs leading-5 text-muted-foreground">
                            {club.category}
                          </span>
                          <BrandMark brand={club.brand} />
                          <span className="truncate text-foreground">
                            {club.model}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <span className="figures text-xs text-muted-foreground">
                  {getLastUpdated(player)}
                </span>

                <div className="flex items-center justify-end gap-1">
                  {showFavorites && (
                    <Button
                      onClick={() => toggleFavorite(player.id)}
                      variant="ghost"
                      size="sm"
                      disabled={togglingFavorites.has(player.id) || !user}
                      className={getButtonClasses(player.id, "h-8 w-8 p-0")}
                      title={favoriteTitle(player.id)}
                    >
                      <Heart className={getHeartClasses(player.id, "sm")} />
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleRowExpansion(player.id)}
                    aria-expanded={isOpen}
                    className="inline-flex h-8 items-center gap-1 rounded-md bg-muted px-2.5 text-sm font-medium text-foreground hover:bg-accent"
                  >
                    Bag
                    {isOpen ? (
                      <ChevronUpIcon className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDownIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Bag sheet */}
              <Collapse open={isOpen} className="px-px pb-4 pt-px md:ml-[3rem]">
                <div className="tile px-4 md:px-5">
                  <div className="flex items-end justify-between gap-4 pb-1 pt-3">
                    <h3 className="font-display text-lg font-bold text-foreground">
                      Complete WITB - {player.name}
                    </h3>
                    <span className="flex shrink-0 items-baseline gap-4">
                      <span className="figures hidden text-xs text-muted-foreground md:inline">
                        {player.witb_items.length} items
                      </span>
                      <Link
                        href={playerPageHref(player)}
                        className="text-sm font-semibold text-flag hover:underline"
                      >
                        Player page
                      </Link>
                    </span>
                  </div>

                  <p className="pb-2 text-xs text-muted-foreground md:hidden">
                    {player.country} · Mostly{" "}
                    {getPrimaryBrand(player.witb_items)} · Updated{" "}
                    {getLastUpdated(player)}
                  </p>

                  {player.witb_items.length === 0 ? (
                    <p className="py-6 text-sm text-muted-foreground">
                      No equipment data available
                    </p>
                  ) : (
                    <>
                      <CollapsibleClubGroups
                        className="md:hidden"
                        items={player.witb_items}
                        renderItem={(club, index) => (
                          <li
                            key={`${club.category}-${club.model}-${index}`}
                            className="flex items-start justify-between gap-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">
                                {club.category}
                              </p>
                              <p className="flex items-center gap-2 text-sm text-foreground">
                                <BrandMark brand={club.brand} />
                                <span className="truncate">{club.model}</span>
                                {isNewInBag(newInBag, player.name, club) && <NewTag />}
                              </p>
                              {(club.loft || club.shaft) && (
                                <p className="truncate text-xs text-muted-foreground">
                                  {club.loft}
                                  {club.loft && club.shaft && " · "}
                                  {club.shaft}
                                </p>
                              )}
                            </div>
                            <PriceButton
                              witbItem={club}
                              variant="ghost"
                              size="sm"
                            />
                          </li>
                        )}
                      />

                      <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border text-left">
                              <th className="py-2 pr-4 text-xs font-normal text-muted-foreground">Club</th>
                              <th className="py-2 pr-4 text-xs font-normal text-muted-foreground">Brand</th>
                              <th className="py-2 pr-4 text-xs font-normal text-muted-foreground">Model</th>
                              <th className="py-2 pr-4 text-xs font-normal text-muted-foreground">Loft/Grind</th>
                              <th className="py-2 pr-4 text-xs font-normal text-muted-foreground">Shaft</th>
                              <th className="py-2 text-right text-xs font-normal text-muted-foreground">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {player.witb_items.map((club, index) => (
                              <tr
                                key={index}
                                className={`align-top ${
                                  isNewInBag(newInBag, player.name, club) ? "bg-flag/5" : ""
                                }`}
                              >
                                <td className="py-2 pr-4 font-medium text-foreground">
                                  {club.category}
                                </td>
                                <td className="py-2 pr-4 align-middle">
                                  <BrandMark brand={club.brand} />
                                  <span className="sr-only">{club.brand}</span>
                                </td>
                                <td className="py-2 pr-4 text-foreground">
                                  <span className="inline-flex items-center gap-2">
                                    {club.model}
                                    {isNewInBag(newInBag, player.name, club) && <NewTag />}
                                  </span>
                                </td>
                                <td className="figures py-2 pr-4 text-muted-foreground">
                                  {club.loft || "-"}
                                </td>
                                <td className="py-2 pr-4 text-muted-foreground">
                                  {club.shaft || "-"}
                                </td>
                                <td className="py-1 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <PriceButton
                                      witbItem={club}
                                      variant="ghost"
                                      size="sm"
                                    />
                                    {club.product_url ? (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() =>
                                          window.open(club.product_url, "_blank")
                                        }
                                        className="h-7 px-2 text-xs underline underline-offset-4"
                                      >
                                        View
                                      </Button>
                                    ) : (
                                      <span className="w-10 text-center text-xs text-muted-foreground">
                                        -
                                      </span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              </Collapse>
            </div>
          );
        })}
      </div>

      </div>

      {playersResponse && playersResponse.total_pages > 1 && (
        <nav
          aria-label="Ranking pages"
          className="mt-2 flex items-center justify-between pt-1"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || isLoading}
            className="px-2 text-sm font-medium"
          >
            ← Previous
          </Button>
          <span className="figures text-xs text-muted-foreground">
            Page {page} of {playersResponse.total_pages}
            <span className="hidden sm:inline">
              {" "}
              · {playersResponse.total} players
            </span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= playersResponse.total_pages || isLoading}
            className="px-2 text-sm font-medium"
          >
            Next →
          </Button>
        </nav>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Equipment from the PGA TOUR Club Tracker. Rankings from the Official
        World Golf Ranking.
      </p>
    </div>
  );
}
