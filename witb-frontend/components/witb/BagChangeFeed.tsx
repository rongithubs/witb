"use client";

import Link from "next/link";
import { useWITBChanges } from "@/hooks/useWITBChanges";
import { formatBagChange, formatRelativeTime } from "@/lib/bag-change-format";
import type { BagChangeItem, ChangeType } from "@/types/schemas";
import { SectionHeading } from "@/components/ui/SectionHeading";

type BagChangeFeedProps = {
  limit?: number;
  showViewAll?: boolean;
  /** Leave out the section heading when the page already has one */
  bare?: boolean;
};

const CHANGE_MARK: Record<ChangeType, { mark: string; label: string; className: string }> = {
  added: { mark: "+", label: "In", className: "text-flag" },
  removed: { mark: "−", label: "Out", className: "text-destructive" },
  switched: { mark: "↔", label: "Switch", className: "text-muted-foreground" },
};

function ChangeRow({ change }: { change: BagChangeItem }) {
  const { headline, detail } = formatBagChange(change);
  const mark = CHANGE_MARK[change.change_type];

  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] gap-x-3 py-2.5">
      <span
        className={`figures pt-px text-base font-semibold leading-5 ${mark.className}`}
        title={mark.label}
        aria-label={mark.label}
      >
        {mark.mark}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium leading-5 text-foreground">{headline}</p>
        {detail && (
          <p className="truncate text-sm text-muted-foreground">{detail}</p>
        )}
      </div>
      <time
        dateTime={change.detected_at}
        className="figures pt-0.5 text-xs text-muted-foreground"
      >
        {formatRelativeTime(change.detected_at)}
      </time>
    </li>
  );
}

export function BagChangeFeed({
  limit = 50,
  showViewAll = false,
  bare = false,
}: BagChangeFeedProps) {
  const { changes, error, isLoading, isEmpty, refetch } = useWITBChanges(limit);

  const heading = bare ? null : (
    <SectionHeading
      title="Bag changes"
      meta={
        showViewAll && !isLoading && !error && !isEmpty ? (
          <Link
            href="/changes"
            className="font-medium text-flag underline-offset-4 hover:underline"
          >
            View all
          </Link>
        ) : undefined
      }
    />
  );

  if (isLoading) {
    return (
      <section role="status" aria-label="Loading changes">
        {heading}
        <div className="divide-y divide-border">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex animate-pulse gap-3 py-3">
              <div className="h-4 w-4 bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/2 bg-muted" />
                <div className="h-3 w-2/3 bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        {heading}
        <div className="py-4">
          <h3 className="text-sm font-semibold text-destructive">
            Failed to load recent changes
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {error.message || "Network error occurred"}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-3 border border-rule px-3 py-1 text-sm font-medium hover:bg-foreground hover:text-background"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  if (isEmpty) {
    return (
      <section>
        {heading}
        <p className="py-4 text-sm text-muted-foreground">
          No equipment changes yet. Check back after the next weekly update.
        </p>
      </section>
    );
  }

  return (
    <section>
      {heading}
      <ul className="tile divide-y divide-border px-4">
        {changes.map((change) => (
          <ChangeRow key={change.id} change={change} />
        ))}
      </ul>
    </section>
  );
}
