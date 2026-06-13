export type SubscriptionStatus = "free" | "premium";
export type ActivityType = "run" | "ride" | "swim";
export type CaseType = "base" | "premium";
export type PrizeType = "digital_code" | "physical" | "slot";
export type Rarity = "consumer" | "rare" | "covert";
export type InventoryStatus = "in_inventory" | "claimed" | "sold";

export interface User {
  id: string;
  email: string;
  strava_id: number | null;
  sport_coins: number;
  subscription_status: SubscriptionStatus;
  strava_access_token: string | null;
  strava_refresh_token: string | null;
  strava_token_expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  user_id: string;
  strava_activity_id: number;
  type: ActivityType;
  distance_meters: number;
  activity_date: string;
  coins_earned: number;
  created_at: string;
}

export interface Case {
  id: string;
  name: string;
  price_coins: number;
  type: CaseType;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface CaseItem {
  id: string;
  case_id: string;
  name: string;
  prize_type: PrizeType;
  drop_chance: number;
  rarity: Rarity;
  image_url: string | null;
  sell_price: number;
  created_at: string;
}

export interface UserInventory {
  id: string;
  user_id: string;
  item_id: string;
  status: InventoryStatus;
  dropped_at: string;
}

export interface OpenCaseResult {
  inventoryId: string;
  item: {
    id: string;
    name: string;
    rarity: Rarity;
    prizeType: PrizeType;
    imageUrl: string | null;
    sellPrice: number;
  };
  newBalance: number;
}

export interface SellItemResult {
  newBalance: number;
  sellPrice: number;
}

export interface ClaimItemResult {
  success: boolean;
}
