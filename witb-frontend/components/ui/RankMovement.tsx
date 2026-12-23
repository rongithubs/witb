import { getRankMovement } from "@/lib/rank-movement";

type RankMovementProps = {
  ranking: number | null | undefined;
  previousRanking: number | null | undefined;
};

export function RankMovement({ ranking, previousRanking }: RankMovementProps) {
  const movement = getRankMovement(ranking, previousRanking);
  if (!movement) return null;

  if (movement.kind === "new") {
    return (
      <span
        title="New to the top 50 this week"
        className="figures text-[0.6rem] font-semibold uppercase leading-none tracking-wide text-flag"
      >
        New
      </span>
    );
  }

  const up = movement.kind === "up";
  const label = `${up ? "Up" : "Down"} ${movement.places} ${movement.places === 1 ? "place" : "places"} since last week`;
  return (
    <span
      title={label}
      className={`figures inline-flex items-center gap-0.5 text-[0.7rem] font-semibold leading-none ${
        up ? "text-emerald-500 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400"
      }`}
    >
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      {movement.places}
      <span className="sr-only">{label}</span>
    </span>
  );
}
