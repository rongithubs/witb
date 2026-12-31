"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import Header from "@/components/ui/Header";
import { PlayerPhoto } from "@/components/ui/PlayerPhoto";
import { Collapse } from "@/components/ui/Collapse";
import { SeasonFinishGraph } from "@/components/player-page/SeasonFinishGraph";
import { SlotNumber } from "@/components/player-page/SlotNumber";
import { CollapsibleClubGroups } from "@/components/ui/CollapsibleClubGroups";
import { PriceButton } from "@/components/pricing/PriceButton";
import { usePlayerPage } from "@/hooks/usePlayerPage";
import { formatBagChange } from "@/lib/bag-change-format";
import { formatUsd } from "@/lib/pricing";
import type {
  BagChangeItem,
  BagValueResponse,
  Player,
  PlayerResult,
  WITBItem,
} from "@/types/schemas";

const CONDENSED = { fontStretch: "75%" } as const;

export function formatToPar(toPar?: number | null): string {
  if (toPar === null || toPar === undefined) return "";
  if (toPar === 0) return "E";
  return toPar < 0 ? `−${Math.abs(toPar)}` : `+${toPar}`;
}

export function finishLabel(position: string): string {
  if (position === "1") return "Won";
  if (position === "MC") return "Missed cut";
  return position;
}

const joinNames = (names: string[]): string =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function bagValueNote(value: BagValueResponse): string {
  const missing = value.items
    .filter((item) => item.used_price === null || item.used_price === undefined)
    .map((item) => `${item.brand} ${item.model}`.trim());
  const base = `Adds a typical used eBay price for each club, the middle of what used ones sell for now. It covers ${value.priced_count} of ${value.item_count} clubs.`;
  if (missing.length === 0) return base;
  return `${base} ${joinNames(missing)} had no used listings, so ${missing.length === 1 ? "it is" : "they are"} left out.`;
}

const formatDay = (iso?: string | null): string =>
  iso
    ? new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: iso.length === 10 ? "UTC" : undefined,
      })
    : "";

const NAME_SUFFIXES = new Set(["jr", "jr.", "sr", "sr.", "ii", "iii", "iv"]);

/** Splits a name into a small first line and a big last name, keeping suffixes like Jr. with the surname. */
export function splitPlayerName(name: string): { first: string; last: string } {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return { first: "", last: words[0] ?? "" };
  const lastWords = NAME_SUFFIXES.has(words.at(-1)!.toLowerCase()) && words.length > 2 ? 2 : 1;
  return {
    first: words.slice(0, -lastWords).join(" "),
    last: words.slice(-lastWords).join(" "),
  };
}

function NameBar({ player, aside }: { player: Player; aside?: ReactNode }) {
  const { first, last } = splitPlayerName(player.name);
  return (
    <section className="overflow-hidden rounded-t-xl bg-[#0e3b2c] px-4 pb-4 pt-5 text-white sm:px-8 sm:pb-6 sm:pt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-8">
      <div className="min-w-0">
        <div className="flex items-end gap-4 sm:gap-6">
          <span className="shrink-0 rounded-full ring-2 ring-[#d2a64a] ring-offset-2 ring-offset-[#0e3b2c]">
            <PlayerPhoto name={player.name} size="podiumLead" />
          </span>
          <h1 className="wipe-in min-w-0 pb-1">
            {first && (
              <span className="block text-[15px] font-medium leading-none text-[#b9d2c5] sm:text-[22px]">{first}</span>
            )}
            <span
              className="mt-1 block break-words text-[40px] font-black leading-[0.9] tracking-[-0.01em] sm:text-6xl md:text-7xl"
              style={CONDENSED}
            >
              {last}
            </span>
          </h1>
        </div>
        <hr className="mb-2.5 mt-4 h-[3px] border-0 bg-gradient-to-r from-[#d2a64a] to-transparent sm:mt-6" />
        <p className="flex items-center gap-2 text-xs text-[#b9d2c5] sm:text-sm">
          {player.ranking ? (
            <span className="rounded bg-[#d2a64a] px-2 py-0.5 text-[13px] font-extrabold text-[#0e3b2c]">
              No. {player.ranking}
            </span>
          ) : null}
          <span>
            {player.ranking ? "World rank" : "Outside the top 50"}
            {player.country ? `, ${player.country}` : ""}
          </span>
        </p>
      </div>
      {aside}
    </section>
  );
}

function ClubLine({ club, framed = false }: { club: WITBItem; framed?: boolean }) {
  const detail = [club.brand, club.loft, club.shaft].filter(Boolean).join(", ");
  return (
    <div
      className={`flex items-center gap-3 ${
        framed ? "border-l-[3px] border-[#d2a64a] bg-white/5 px-3 py-2" : "py-2.5"
      }`}
    >
      <span className="w-20 shrink-0 text-xs text-[#b9d2c5]">{club.category}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-lg font-black italic leading-tight" style={CONDENSED}>
          {club.model}
        </span>
        {detail && <span className="block truncate text-xs text-[#d9e6de]">{detail}</span>}
      </span>
      <PriceButton witbItem={club} variant="ghost" size="sm" />
    </div>
  );
}

function BagValueFigure({
  value,
  isLoading,
  failed,
}: {
  value?: BagValueResponse;
  isLoading: boolean;
  failed: boolean;
}) {
  const priced = value && value.priced_count > 0;
  return (
    <span className="border-l-[3px] border-[#d2a64a] pl-3 text-right">
      <span className="block text-[11px] text-[#b9d2c5]">Bag value</span>
      <span className="block text-2xl font-black italic leading-none text-[#d2a64a] sm:text-3xl" style={CONDENSED}>
        <SlotNumber text={priced ? formatUsd(value.total, { wholeDollars: true }) : "—"} isLoading={isLoading} />
      </span>
      {!isLoading && !priced && (
        <span className="block text-[11px] text-[#b9d2c5]">{failed ? "Unavailable" : "No listings"}</span>
      )}
    </span>
  );
}

function BagDropdown({
  player,
  bagValue,
  isLoadingBagValue,
  bagValueFailed,
}: {
  player: Player;
  bagValue?: BagValueResponse;
  isLoadingBagValue: boolean;
  bagValueFailed: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const clubs = player.witb_items;

  return (
    <section className="dark rounded-b-xl bg-[#15503c] text-white">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="flex min-h-16 w-full items-center gap-4 px-4 py-3 text-left sm:px-6"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-2xl font-black italic leading-tight" style={CONDENSED}>
            In the bag
          </span>
          <span className="block text-xs text-[#b9d2c5]">
            {clubs.length} clubs{isOpen ? "" : ", tap to open"}
          </span>
        </span>
        <BagValueFigure value={bagValue} isLoading={isLoadingBagValue} failed={bagValueFailed} />
        <ChevronDown
          aria-hidden="true"
          className={`h-5 w-5 shrink-0 text-[#d2a64a] transition-transform duration-200 motion-reduce:transition-none ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <Collapse open={isOpen} id={panelId} className="border-t border-white/10 px-4 pb-5 sm:px-6">
        {bagValue && bagValue.priced_count > 0 && (
          <p className="pt-3 text-xs text-[#b9d2c5]">{bagValueNote(bagValue)}</p>
        )}
        {clubs.length === 0 ? (
          <p className="pt-4 text-sm text-[#d9e6de]">No equipment saved for this player yet.</p>
        ) : (
          <>
            <CollapsibleClubGroups
              className="pt-2 md:hidden"
              items={clubs}
              renderItem={(club, index) => (
                <li key={`${club.category}-${club.model}-${index}`}>
                  <ClubLine club={club} />
                </li>
              )}
            />
            <ul className="hidden gap-x-4 gap-y-1 pt-4 md:grid md:grid-cols-2">
              {clubs.map((club, index) => (
                <li key={`${club.category}-${club.model}-${index}`}>
                  <ClubLine club={club} framed />
                </li>
              ))}
            </ul>
          </>
        )}
      </Collapse>
    </section>
  );
}

function ScoreRow({ result }: { result: PlayerResult }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const underPar = (result.to_par ?? 0) < 0;

  return (
    <li className="overflow-hidden rounded-lg bg-card ring-1 ring-border">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="grid min-h-14 w-full grid-cols-[4.5rem_1fr_auto] items-stretch text-left"
      >
        <span
          className={`grid place-items-center px-1 text-center text-lg font-black italic leading-none ${
            isOpen ? "bg-[#d2a64a] text-[#0e3b2c]" : "bg-[#0e3b2c] text-white"
          }`}
          style={CONDENSED}
        >
          {finishLabel(result.position)}
        </span>
        <span className="min-w-0 px-3 py-2">
          <span className="block truncate font-semibold text-foreground">{result.event_name}</span>
          <span className="block text-xs text-muted-foreground">{formatDay(result.start_date)}</span>
        </span>
        <span
          className={`grid place-items-center px-4 text-2xl font-black italic ${
            underPar ? "text-destructive" : "text-foreground"
          }`}
          style={CONDENSED}
        >
          {formatToPar(result.to_par)}
        </span>
      </button>
      <Collapse open={isOpen} id={panelId} className="bg-[#0e3b2c] px-4 py-3 text-white">
        <p className="mb-2 text-sm font-semibold text-[#d2a64a]">{result.course ?? "Course not listed"}</p>
        {result.rounds.length === 0 ? (
          <p className="text-sm text-[#d9e6de]">ESPN didn&apos;t list round scores for this event.</p>
        ) : (
          <table className="w-full text-center text-sm">
            <thead>
              <tr className="text-xs text-[#b9d2c5]">
                <th scope="col" className="py-1 text-left font-medium">
                  <span className="sr-only">Round</span>
                </th>
                <th scope="col" className="py-1 font-medium">Front 9</th>
                <th scope="col" className="py-1 font-medium">Back 9</th>
                <th scope="col" className="py-1 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {result.rounds.map((round) => (
                <tr key={round.number} className="border-t border-white/10">
                  <th scope="row" className="py-1.5 text-left font-normal text-[#cfe0d6]">
                    Round {round.number}
                  </th>
                  <td className="figures">{round.front ?? "–"}</td>
                  <td className="figures">{round.back ?? "–"}</td>
                  <td className="figures font-bold">{round.strokes ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Collapse>
    </li>
  );
}

const SCORES_SHOWN = 5;

function RecentScores({ results, trackingSince }: { results: PlayerResult[]; trackingSince: string | null }) {
  const [showAll, setShowAll] = useState(false);
  const listId = useId();
  const first = results.slice(0, SCORES_SHOWN);
  const rest = results.slice(SCORES_SHOWN);
  return (
    <section>
      <h2 className="text-3xl font-black italic text-foreground" style={CONDENSED}>
        Recent scores
      </h2>
      {results.length === 0 ? (
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          No scores saved yet. His finishes show up here after the Monday refresh, starting with his next event.
        </p>
      ) : (
        <>
          <p className="mb-3 mt-1 text-sm text-muted-foreground">
            Tap a score for the course and each round&apos;s nines.
            {trackingSince ? ` Saving scores since ${formatDay(trackingSince)}.` : ""}
          </p>
          <ul className="space-y-1.5">
            {first.map((result) => (
              <ScoreRow key={result.event_id} result={result} />
            ))}
          </ul>
          {rest.length > 0 && (
            <>
              <Collapse open={showAll} id={listId}>
                <ul className="space-y-1.5 pt-1.5">
                  {rest.map((result) => (
                    <ScoreRow key={result.event_id} result={result} />
                  ))}
                </ul>
              </Collapse>
              <button
                type="button"
                aria-expanded={showAll}
                aria-controls={listId}
                onClick={() => setShowAll((open) => !open)}
                className="mt-3 min-h-11 text-sm font-semibold text-flag hover:underline"
              >
                {showAll ? "Show fewer" : `See all ${results.length} starts`}
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}

function BagChanges({ changes }: { changes: BagChangeItem[] }) {
  return (
    <section>
      <h2 className="text-3xl font-black italic text-foreground" style={CONDENSED}>
        Bag changes
      </h2>
      {changes.length === 0 ? (
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          No bag changes yet. We started tracking bags in December, and new changes show up after each Monday refresh.
        </p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {changes.map((change) => {
            const { detail } = formatBagChange(change);
            return (
              <li key={change.id} className="border-l-[3px] border-[#d2a64a] bg-card px-3 py-2 text-sm ring-1 ring-border">
                <span className="font-semibold text-foreground">{formatDay(change.detected_at)}</span>{" "}
                <span className="text-foreground">
                  {change.category} {change.change_type}:
                </span>{" "}
                <span className="text-muted-foreground">{detail}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

type PlayerPageViewProps = {
  player: Player;
  results: PlayerResult[];
  trackingSince: string | null;
  changes: BagChangeItem[];
  bagValue?: BagValueResponse;
  isLoadingBagValue: boolean;
  bagValueFailed: boolean;
};

export function PlayerPageView({
  player,
  results,
  trackingSince,
  changes,
  bagValue,
  isLoadingBagValue,
  bagValueFailed,
}: PlayerPageViewProps) {
  return (
    <>
      <NameBar
        player={player}
        aside={<SeasonFinishGraph results={results} blended className="hidden lg:-mr-8 lg:block" />}
      />
      <BagDropdown
        player={player}
        bagValue={bagValue}
        isLoadingBagValue={isLoadingBagValue}
        bagValueFailed={bagValueFailed}
      />
      <div className="mt-10 lg:hidden">
        <SeasonFinishGraph results={results} />
      </div>
      <div className="mt-10 grid gap-10 md:grid-cols-[1.2fr_1fr]">
        <RecentScores results={results} trackingSince={trackingSince} />
        <BagChanges changes={changes} />
      </div>
    </>
  );
}

export default function PlayerPage({ playerId }: { playerId: string }) {
  const page = usePlayerPage(playerId);

  return (
    <div className="min-h-screen bg-background">
      <Header onSearch={() => {}} />
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
        {page.isLoadingPlayer ? (
          <p className="text-sm text-muted-foreground">Loading player…</p>
        ) : page.playerError || !page.player ? (
          <p className="text-sm text-muted-foreground">We couldn&apos;t find this player.</p>
        ) : (
          <PlayerPageView
            player={page.player}
            results={page.results}
            trackingSince={page.trackingSince}
            changes={page.changes}
            bagValue={page.bagValue}
            isLoadingBagValue={page.isLoadingBagValue}
            bagValueFailed={Boolean(page.bagValueError)}
          />
        )}
      </main>
    </div>
  );
}
