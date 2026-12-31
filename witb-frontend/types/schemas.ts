export type WITBItem = {
  category: string;
  brand: string;
  model: string;
  loft?: string;
  shaft?: string;
  product_url?: string;
  source_url?: string;
};

export type Player = {
  id: string;
  name: string;
  /** Name-based link for the player page, e.g. scottie-scheffler */
  slug?: string;
  country: string;
  tour: string;
  age?: number;
  ranking?: number;
  /** Last week's rank: null for a player new to the top 50, absent before rank history exists */
  previous_ranking?: number | null;
  photo_url?: string;
  last_updated?: string;
  witb_items: WITBItem[];
};

export type SystemInfo = {
  owgr_last_updated?: string;
  owgr_updated_count?: number;
  owgr_total_processed?: number;
};

export type PaginatedPlayersResponse = {
  items: Player[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
  system_info?: SystemInfo;
};

export type AsyncState<T> = {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
};

export type DataHookReturn<T> = {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  isEmpty: boolean;
  refetch: () => void;
};

export type User = {
  id: string;
  supabase_user_id: string;
  email?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
};

export type FavoritePlayer = {
  id: string;
  player: Player;
  created_at: string;
};

export type UserFavoritesResponse = {
  favorites: FavoritePlayer[];
  total: number;
};

// eBay API Integration Types
export type EBayPriceInfo = {
  current_price: number;
  currency: string;
  condition: string;
  shipping_cost?: number;
  buy_it_now_price?: number;
  auction_end_time?: string;
};

export type EBayProduct = {
  product_id: string;
  title: string;
  brand?: string;
  model?: string;
  category?: string;
  price_info: EBayPriceInfo;
  listing_url: string;
  image_url?: string;
  seller_info?: {
    username: string;
    feedback_percentage?: number;
    feedback_score?: number;
  };
  location?: string;
  listing_type: string;
};

export type EBaySearchResponse = {
  products: EBayProduct[];
  total_found: number;
  page: number;
  per_page: number;
  search_query: string;
};

export type EBaySearchParams = {
  brand?: string;
  model?: string;
  category?: string;
  condition?: string;
  max_price?: number;
  min_price?: number;
  limit?: number;
};

// User WITB Item Types
export type UserWITBItem = {
  id: string;
  user_id: string;
  category: string;
  brand: string;
  model: string;
  loft?: string;
  shaft?: string;
  carry_distance?: number;
  notes?: string;
  purchase_date?: string;
  purchase_price?: number;
  created_at: string;
  updated_at: string;
  product_url?: string; // Enriched by backend service
};

export type UserWITBItemCreate = {
  category: string;
  brand: string;
  model: string;
  loft?: string;
  shaft?: string;
  carry_distance?: number;
  notes?: string;
  purchase_date?: string;
  purchase_price?: number;
};

export type UserWITBItemUpdate = {
  category?: string;
  brand?: string;
  model?: string;
  loft?: string;
  shaft?: string;
  carry_distance?: number;
  notes?: string;
  purchase_date?: string;
  purchase_price?: number;
};

export type UserBagResponse = {
  items: UserWITBItem[];
  total: number;
};

export type ChangeType = "added" | "removed" | "switched";

export type BagChangeItem = {
  id: string;
  player_id: string;
  player_name?: string;
  player_photo_url?: string;
  category: string;
  change_type: ChangeType;
  old_brand?: string;
  old_model?: string;
  old_loft?: string;
  old_shaft?: string;
  new_brand?: string;
  new_model?: string;
  new_loft?: string;
  new_shaft?: string;
  detected_at: string;
};

export type BagChangesResponse = {
  changes: BagChangeItem[];
  total: number;
};

export type RoundScore = {
  number: number;
  strokes?: number | null;
  front?: number | null;
  back?: number | null;
};

export type PlayerResult = {
  event_id: string;
  event_name: string;
  start_date?: string | null;
  course?: string | null;
  position: string;
  to_par?: number | null;
  total_strokes?: number | null;
  rounds: RoundScore[];
};

export type PlayerResultsResponse = {
  results: PlayerResult[];
  tracking_since?: string | null;
};

export type BagValueItem = {
  category: string;
  brand: string;
  model: string;
  used_price?: number | null;
};

export type BagValueResponse = {
  total: number;
  priced_count: number;
  item_count: number;
  items: BagValueItem[];
};

export type BrandShareItem = {
  brand: string;
  count: number;
  players: number;
  percentage: number;
  rank: number;
};

export type BrandShareResponse = {
  brands: BrandShareItem[];
  total_pieces: number;
  total_bags: number;
};
