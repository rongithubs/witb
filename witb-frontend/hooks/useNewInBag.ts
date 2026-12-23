import { useMemo } from "react";
import { useWITBChanges } from "@/hooks/useWITBChanges";
import { getNewInBagKeys } from "@/lib/new-in-bag";

/** Clubs that went into a bag in the latest weekly update. */
export function useNewInBag() {
  const { changes } = useWITBChanges(50);
  return useMemo(() => getNewInBagKeys(changes), [changes]);
}
