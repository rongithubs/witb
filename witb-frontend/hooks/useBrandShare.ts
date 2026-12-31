import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import type { BrandShareResponse } from "@/types/schemas";

/** Share of every club, ball and putter in the listed bags, by brand. "all" counts the whole bag. */
export function useBrandShare(category: string) {
  const query = category === "all" ? "" : `?category=${encodeURIComponent(category)}`;
  const { data, error, isLoading } = useSWR<BrandShareResponse>(`/witb/brand-share${query}`, fetcher);
  return { brandShare: data, error, isLoading };
}
