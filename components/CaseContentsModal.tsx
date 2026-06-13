"use client";

import type { CatalogCase, DisplayRarity } from "@/lib/data/catalog-cases";
import {
  DISPLAY_RARITY_META,
  groupPrizesByRarity,
} from "@/lib/data/catalog-cases";

interface CaseContentsModalProps {
  caseData: CatalogCase;
  onClose: () => void;
}

export function CaseContentsModal({ caseData, onClose }: CaseContentsModalProps) {
  const groups = groupPrizesByRarity(caseData.prizes);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl"
        style={{
          boxShadow: `0 0 40px ${caseData.glowColor}33, 0 25px 50px rgba(0,0,0,0.5)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sticky top-0 border-b border-zinc-800 px-6 py-5"
          style={{
            background: `linear-gradient(135deg, ${caseData.glowColor}18, transparent)`,
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-500">
                Содержимое кейса
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                {caseData.emoji} {caseData.name}
              </h2>
              <p className="mt-1 text-sm text-amber-400">
                {caseData.priceCoins} коинов
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
              aria-label="Закрыть"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="space-y-5 p-6">
          {groups.map(({ rarity, items }) => (
            <RaritySection key={rarity} rarity={rarity} items={items} />
          ))}
        </div>
      </div>
    </div>
  );
}

function RaritySection({
  rarity,
  items,
}: {
  rarity: DisplayRarity;
  items: { name: string }[];
}) {
  const meta = DISPLAY_RARITY_META[rarity];

  return (
    <section>
      <div
        className={`mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 ${meta.border} ${meta.bg}`}
      >
        <span className={`text-xs font-bold uppercase tracking-wider ${meta.color}`}>
          {meta.label}
        </span>
        <span className="text-xs text-zinc-500">{meta.labelRu}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div
            key={item.name}
            className={`rounded-lg border px-3 py-2.5 text-sm text-zinc-200 ${meta.border} ${meta.bg}`}
          >
            {item.name}
          </div>
        ))}
      </div>
    </section>
  );
}
