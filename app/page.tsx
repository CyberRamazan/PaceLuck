import Link from "next/link";
import { CaseCard } from "@/components/CaseCard";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let balance: number | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("sport_coins")
      .eq("id", user.id)
      .single();
    balance = profile?.sport_coins ?? 0;
  }

  const { data: cases } = await supabase
    .from("cases")
    .select("*")
    .eq("is_active", true)
    .order("price_coins", { ascending: true });

  const baseCases = cases?.filter((c) => c.type === "base") ?? [];
  const premiumCases = cases?.filter((c) => c.type === "premium") ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {balance !== null && (
        <div className="mb-8 flex items-center justify-end gap-2 rounded-xl border border-amber-500/20 bg-amber-950/10 px-4 py-3">
          <span className="text-sm text-zinc-400">Баланс:</span>
          <span className="text-lg font-bold text-amber-400">
            {balance} 🪙
          </span>
        </div>
      )}

      {baseCases.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-6 text-xl font-bold uppercase tracking-widest text-white">
            Стандартные кейсы
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {baseCases.map((c) => (
              <CaseCard key={c.id} caseData={c} />
            ))}
          </div>
        </section>
      )}

      {premiumCases.length > 0 && (
        <section>
          <h2 className="mb-6 text-xl font-bold uppercase tracking-widest text-amber-400">
            Premium кейсы
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {premiumCases.map((c) => (
              <CaseCard
                key={c.id}
                caseData={c}
                originalPrice={Math.round(c.price_coins * 1.3)}
              />
            ))}
          </div>
        </section>
      )}

      {(!cases || cases.length === 0) && (
        <div className="py-20 text-center">
          <p className="text-zinc-500">Кейсы скоро появятся</p>
          {!user && (
            <Link
              href="/register"
              className="mt-4 inline-block text-purple-400 hover:underline"
            >
              Зарегистрируйтесь, чтобы начать
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
