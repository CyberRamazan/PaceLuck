"use client";

import { useMemo, useState } from "react";
import {
  CATALOG_CASES,
  CATEGORY_TABS,
  type TabFilter,
} from "@/lib/data/catalog-cases";
import { CaseCard } from "@/components/CaseCard";

interface CaseCatalogProps {
  balance: number | null;
}

export function CaseCatalog({ balance }: CaseCatalogProps) {
  const [activeTab, setActiveTab] = useState<TabFilter>("all");

  const filteredCases = useMemo(() => {
    if (activeTab === "all") return CATALOG_CASES;
    return CATALOG_CASES.filter((c) => c.category === activeTab);
  }, [activeTab]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-widest text-white sm:text-3xl">
            Кейсы
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Открывай кейсы за спорт-коины с тренировок
          </p>
        </div>
        {balance !== null && (
          <div className="flex items-center gap-2 self-start rounded-xl border border-amber-500/20 bg-amber-950/10 px-4 py-3 sm:self-auto">
            <span className="text-sm text-zinc-400">Баланс:</span>
            <span className="text-lg font-bold text-amber-400">
              {balance} 🪙
            </span>
          </div>
        )}
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 ${
                isActive
                  ? "border-purple-500/60 bg-purple-600/20 text-white shadow-[0_0_16px_rgba(168,85,247,0.25)]"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-600 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredCases.map((caseData) => (
          <div
            key={caseData.id}
            className="animate-[fadeIn_0.35s_ease-out]"
          >
            <CaseCard caseData={caseData} />
          </div>
        ))}
      </div>

      {filteredCases.length === 0 && (
        <p className="py-16 text-center text-zinc-500">
          В этой категории пока нет кейсов
        </p>
      )}
    </div>
  );
}
