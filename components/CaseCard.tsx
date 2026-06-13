"use client";

import Link from "next/link";
import { useState } from "react";
import type { CatalogCase } from "@/lib/data/catalog-cases";
import { CaseContentsModal } from "@/components/CaseContentsModal";

interface CaseCardProps {
  caseData: CatalogCase;
}

export function CaseCard({ caseData }: CaseCardProps) {
  const [hovered, setHovered] = useState(false);
  const [showContents, setShowContents] = useState(false);

  const glowShadow = hovered
    ? `0 0 28px ${caseData.glowColor}70, 0 0 56px ${caseData.glowColor}35, 0 8px 32px rgba(0,0,0,0.4)`
    : "0 0 0 transparent";

  return (
    <>
      <div
        className="group relative flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/70 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-600"
        style={{ boxShadow: glowShadow }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Link
          href={`/cases/${caseData.id}`}
          className="flex flex-col items-center p-4 pb-2"
        >
          <div
            className="mb-3 flex h-32 w-full items-center justify-center rounded-lg bg-zinc-800/80 transition-colors duration-300"
            style={{
              background: hovered
                ? `linear-gradient(180deg, ${caseData.glowColor}15, rgba(39,39,42,0.8))`
                : undefined,
            }}
          >
            <span className="text-5xl transition-transform duration-300 group-hover:scale-110">
              {caseData.emoji}
            </span>
          </div>
          <h3 className="mb-2 text-center text-sm font-bold uppercase tracking-wide text-white">
            {caseData.name}
          </h3>
          <div className="flex items-center gap-2 rounded-lg bg-zinc-800/80 px-3 py-1.5">
            <span
              className="font-bold"
              style={{ color: caseData.glowColor }}
            >
              {caseData.priceCoins}
            </span>
            <span className="text-xs text-zinc-500">коинов</span>
          </div>
        </Link>

        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={() => setShowContents(true)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800/60 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-white"
          >
            Содержимое
          </button>
        </div>
      </div>

      {showContents && (
        <CaseContentsModal
          caseData={caseData}
          onClose={() => setShowContents(false)}
        />
      )}
    </>
  );
}
