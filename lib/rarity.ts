import type { Rarity } from "@/lib/types/database";

export const RARITY_LABELS: Record<Rarity, string> = {
  consumer: "Ширпотреб",
  rare: "Редкое",
  covert: "Тайное",
};

export function getRarityClasses(rarity: Rarity): string {
  switch (rarity) {
    case "consumer":
      return "rarity-consumer border-blue-500/50 bg-blue-950/30";
    case "rare":
      return "rarity-rare border-purple-500/60 bg-purple-950/30";
    case "covert":
      return "rarity-covert border-amber-500/70 bg-amber-950/30";
  }
}

export function getRarityGlow(rarity: Rarity): string {
  switch (rarity) {
    case "consumer":
      return "shadow-[0_0_15px_rgba(59,130,246,0.4)]";
    case "rare":
      return "shadow-[0_0_20px_rgba(168,85,247,0.6)]";
    case "covert":
      return "shadow-[0_0_30px_rgba(251,191,36,0.8)]";
  }
}
