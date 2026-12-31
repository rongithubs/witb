"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { CLUB_TYPES, groupBrands, groupClubs } from "@/lib/club-groups";
import type { WITBItem } from "@/types/schemas";

type CollapsibleClubGroupsProps = {
  items: WITBItem[];
  renderItem: (item: WITBItem, index: number) => ReactNode;
  className?: string;
};

/**
 * A bag split into woods, irons, wedges, putter and ball. The first group
 * (usually woods) starts open; the rest stay folded until tapped, so a phone
 * doesn't scroll through every club at once.
 */
export function CollapsibleClubGroups({ items, renderItem, className = "" }: CollapsibleClubGroupsProps) {
  const baseId = useId();
  const groups = groupClubs(items, CLUB_TYPES);
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set(groups.length > 0 ? [groups[0].title] : []),
  );

  const toggle = (title: string) =>
    setOpenGroups((current) => {
      const next = new Set(current);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });

  return (
    <div className={`divide-y divide-border ${className}`}>
      {groups.map((group, groupIndex) => {
        const isOpen = openGroups.has(group.title);
        const panelId = `${baseId}-group-${groupIndex}`;
        return (
          <section key={group.title}>
            <button
              type="button"
              onClick={() => toggle(group.title)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className={`flex min-h-12 w-full items-center gap-3 border-b py-2 text-left transition-colors duration-200 motion-reduce:transition-none ${
                isOpen ? "border-flag/40" : "border-transparent"
              }`}
            >
              <span className="font-display text-base font-bold text-foreground" style={{ fontStretch: "110%" }}>
                {group.title}
              </span>
              <span className="figures text-xs text-muted-foreground">{group.items.length}</span>
              <span className="min-w-0 flex-1 truncate text-right text-xs text-muted-foreground">
                {groupBrands(group.items).join(", ")}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id={panelId}
              aria-hidden={!isOpen}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <ul className="divide-y divide-border pb-2">{group.items.map((item, index) => renderItem(item, index))}</ul>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
