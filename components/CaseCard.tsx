import Link from "next/link";
import type { Case } from "@/lib/types/database";

interface CaseCardProps {
  caseData: Case;
  originalPrice?: number;
}

export function CaseCard({ caseData, originalPrice }: CaseCardProps) {
  const glowClass =
    caseData.type === "premium"
      ? "hover:shadow-[0_0_25px_rgba(251,191,36,0.3)]"
      : "hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]";

  return (
    <Link
      href={`/cases/${caseData.id}`}
      className={`group flex flex-col items-center rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-600 ${glowClass}`}
    >
      <div className="mb-3 flex h-32 w-full items-center justify-center rounded-lg bg-zinc-800/80">
        {caseData.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={caseData.image_url}
            alt={caseData.name}
            className="h-full w-full rounded-lg object-contain p-2"
          />
        ) : (
          <span className="text-5xl">📦</span>
        )}
      </div>
      <h3 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide text-white">
        {caseData.name}
      </h3>
      <div className="flex items-center gap-2 rounded-lg bg-zinc-800/80 px-3 py-1.5">
        <span className="font-bold text-amber-400">{caseData.price_coins}</span>
        {originalPrice && originalPrice > caseData.price_coins && (
          <span className="text-xs text-zinc-600 line-through">
            {originalPrice}
          </span>
        )}
        <span className="text-xs text-zinc-500">коинов</span>
      </div>
    </Link>
  );
}
