"use client";

import { claimInventoryItem } from "@/app/actions/claim-item";
import { sellInventoryItem } from "@/app/actions/sell-item";
import { getRarityClasses, RARITY_LABELS } from "@/lib/rarity";
import type { Rarity } from "@/lib/types/database";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface InventoryItemProps {
  inventoryId: string;
  name: string;
  rarity: Rarity;
  sellPrice: number;
  imageUrl: string | null;
}

export function InventoryItem({
  inventoryId,
  name,
  rarity,
  sellPrice,
  imageUrl,
}: InventoryItemProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<"claim" | "sell" | null>(null);

  async function handleClaim() {
    setLoading("claim");
    try {
      await claimInventoryItem(inventoryId);
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  async function handleSell() {
    setLoading("sell");
    try {
      await sellInventoryItem(inventoryId);
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div
      className={`flex items-center gap-4 rounded-xl border p-4 ${getRarityClasses(rarity)}`}
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-2xl">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={name} className="h-full w-full rounded-lg object-cover" />
        ) : (
          "🎁"
        )}
      </div>
      <div className="flex-1">
        <p className="font-semibold text-white">{name}</p>
        <p className="text-xs text-zinc-400">{RARITY_LABELS[rarity]}</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleClaim}
          disabled={loading !== null}
          className="rounded-lg bg-zinc-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-600 disabled:opacity-50"
        >
          {loading === "claim" ? "..." : "Забрать"}
        </button>
        <button
          onClick={handleSell}
          disabled={loading !== null}
          className="rounded-lg bg-amber-600/80 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-500 disabled:opacity-50"
        >
          {loading === "sell" ? "..." : `${sellPrice} 🪙`}
        </button>
      </div>
    </div>
  );
}
