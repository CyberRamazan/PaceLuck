"use client";

import { useCallback, useRef, useState } from "react";
import { claimInventoryItem } from "@/app/actions/claim-item";
import { sellInventoryItem } from "@/app/actions/sell-item";
import {
  getRarityClasses,
  getRarityGlow,
  RARITY_LABELS,
} from "@/lib/rarity";
import type { CaseItem, OpenCaseResult } from "@/lib/types/database";

const ITEM_WIDTH = 120;
const ITEM_GAP = 8;
const ITEM_STEP = ITEM_WIDTH + ITEM_GAP;
const TAPE_COPIES = 8;
const WIN_OFFSET_FROM_END = 6;
const ANIMATION_MS = 4500;

interface CaseOpenerProps {
  caseId: string;
  items: CaseItem[];
  priceCoins: number;
  userBalance: number;
  onOpen: () => Promise<OpenCaseResult>;
}

type Phase = "idle" | "spinning" | "won";

function buildTape(items: CaseItem[], winItemId?: string): CaseItem[] {
  const tape: CaseItem[] = [];
  for (let c = 0; c < TAPE_COPIES; c++) {
    for (const item of items) {
      tape.push(item);
    }
  }

  if (winItemId) {
    const winItem = items.find((i) => i.id === winItemId);
    if (winItem) {
      const winIndex = tape.length - WIN_OFFSET_FROM_END;
      tape[winIndex] = winItem;
    }
  }

  return tape;
}

export function CaseOpener({
  items,
  priceCoins,
  userBalance,
  onOpen,
}: CaseOpenerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [tape, setTape] = useState<CaseItem[]>(() => buildTape(items));
  const [translateX, setTranslateX] = useState(0);
  const [result, setResult] = useState<OpenCaseResult | null>(null);
  const [balance, setBalance] = useState(userBalance);
  const [modalAction, setModalAction] = useState<"claim" | "sell" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const canOpen = balance >= priceCoins && phase === "idle";

  const runAnimation = useCallback((winItemId: string) => {
    const newTape = buildTape(items, winItemId);
    setTape(newTape);

    const winIndex = newTape.length - WIN_OFFSET_FROM_END;
    const containerWidth = containerRef.current?.offsetWidth ?? 600;
    const centerOffset = containerWidth / 2 - ITEM_WIDTH / 2;
    const targetX = -(winIndex * ITEM_STEP) + centerOffset;

    requestAnimationFrame(() => {
      setTranslateX(targetX);
    });
  }, [items]);

  async function handleOpen() {
    if (!canOpen) return;

    setError(null);
    setPhase("spinning");
    setTranslateX(0);

    try {
      const openResult = await onOpen();
      setResult(openResult);
      setBalance(openResult.newBalance);
      runAnimation(openResult.item.id);

      setTimeout(() => {
        setPhase("won");
      }, ANIMATION_MS);
    } catch (err) {
      setPhase("idle");
      setError(err instanceof Error ? err.message : "Ошибка открытия");
    }
  }

  async function handleClaim() {
    if (!result) return;
    setModalAction("claim");
    try {
      await claimInventoryItem(result.inventoryId);
      closeModal();
    } finally {
      setModalAction(null);
    }
  }

  async function handleSell() {
    if (!result) return;
    setModalAction("sell");
    try {
      const sellResult = await sellInventoryItem(result.inventoryId);
      setBalance(sellResult.newBalance);
      closeModal();
    } finally {
      setModalAction(null);
    }
  }

  function closeModal() {
    setPhase("idle");
    setResult(null);
    setTranslateX(0);
    setTape(buildTape(items));
  }

  return (
    <div className="w-full">
      {/* Roulette viewport */}
      <div className="relative mb-6">
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-0.5 -translate-x-1/2 bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
        <div
          ref={containerRef}
          className="relative overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900/80 py-6"
        >
          <div
            className="flex"
            style={{
              gap: ITEM_GAP,
              transform: `translateX(${translateX}px)`,
              transition:
                phase === "spinning"
                  ? `transform ${ANIMATION_MS}ms cubic-bezier(0.15, 0.85, 0.25, 1)`
                  : "none",
            }}
          >
            {tape.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className={`flex shrink-0 flex-col items-center rounded-lg border p-2 ${getRarityClasses(item.rarity)}`}
                style={{ width: ITEM_WIDTH }}
              >
                <div className="mb-1 flex h-16 w-full items-center justify-center rounded bg-zinc-800 text-2xl">
                  {item.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full rounded object-cover"
                    />
                  ) : (
                    "🎁"
                  )}
                </div>
                <p className="w-full truncate text-center text-xs text-zinc-300">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-zinc-950 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-zinc-950 to-transparent" />
      </div>

      {/* Balance & open button */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">Ваш баланс</p>
          <p className="text-xl font-bold text-amber-400">{balance} 🪙</p>
        </div>
        <button
          onClick={handleOpen}
          disabled={!canOpen}
          className="rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 px-8 py-3 font-bold text-white shadow-lg shadow-purple-500/20 transition hover:from-purple-500 hover:to-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {phase === "spinning"
            ? "Открываем..."
            : `Открыть за ${priceCoins} 🪙`}
        </button>
      </div>

      {error && (
        <p className="mt-3 text-center text-sm text-red-400">{error}</p>
      )}

      {/* Win modal */}
      {phase === "won" && result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div
            className={`mx-4 max-w-sm rounded-2xl border p-8 text-center ${getRarityClasses(result.item.rarity)} ${getRarityGlow(result.item.rarity)}`}
          >
            <p className="mb-1 text-sm uppercase tracking-widest text-zinc-400">
              Поздравляем!
            </p>
            <h2 className="mb-2 text-2xl font-bold text-white">
              {result.item.name}
            </h2>
            <p className="mb-4 text-sm text-zinc-400">
              {RARITY_LABELS[result.item.rarity]}
            </p>
            <div className="mb-6 flex justify-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-zinc-800 text-5xl">
                {result.item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={result.item.imageUrl}
                    alt={result.item.name}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  "🎁"
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleClaim}
                disabled={modalAction !== null}
                className="flex-1 rounded-lg bg-zinc-700 py-2.5 font-semibold text-white hover:bg-zinc-600 disabled:opacity-50"
              >
                {modalAction === "claim" ? "..." : "Забрать"}
              </button>
              <button
                onClick={handleSell}
                disabled={modalAction !== null}
                className="flex-1 rounded-lg bg-amber-600 py-2.5 font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
              >
                {modalAction === "sell"
                  ? "..."
                  : `Продать за ${result.item.sellPrice} 🪙`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
