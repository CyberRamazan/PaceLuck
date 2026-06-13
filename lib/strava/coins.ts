import type { ActivityType } from "@/lib/types/database";

export function calculateCoins(
  type: ActivityType,
  distanceMeters: number,
  isPremium: boolean,
): number {
  let coins = 0;

  switch (type) {
    case "run":
      coins = Math.floor(distanceMeters / 1000) * 10;
      break;
    case "ride":
      coins = Math.floor(distanceMeters / 1000) * 4;
      break;
    case "swim":
      coins = Math.floor(distanceMeters / 100) * 5;
      break;
  }

  if (isPremium) {
    coins *= 2;
  }

  return coins;
}

const STRAVA_TYPE_MAP: Record<string, ActivityType | null> = {
  Run: "run",
  VirtualRun: "run",
  Ride: "ride",
  VirtualRide: "ride",
  Swim: "swim",
};

export function mapStravaActivityType(
  stravaType: string,
): ActivityType | null {
  return STRAVA_TYPE_MAP[stravaType] ?? null;
}
