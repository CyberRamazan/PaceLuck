import Link from "next/link";
import { redirect } from "next/navigation";
import { openCase } from "@/app/actions/open-case";
import { CaseOpener } from "@/components/CaseOpener";
import { CATALOG_CASE_MAP } from "@/lib/data/catalog-cases";
import { createClient } from "@/lib/supabase/server";

interface CasePageProps {
  params: Promise<{ id: string }>;
}

export default async function CasePage({ params }: CasePageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: caseData } = await supabase
    .from("cases")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (!caseData) redirect("/");

  const catalogMeta = CATALOG_CASE_MAP.get(id);

  const { data: items } = await supabase
    .from("case_items")
    .select("*")
    .eq("case_id", id)
    .order("drop_chance", { ascending: false });

  const { data: profile } = await supabase
    .from("users")
    .select("sport_coins")
    .eq("id", user.id)
    .single();

  async function handleOpenCase() {
    "use server";
    return openCase(id);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-zinc-500 hover:text-white"
      >
        ← Назад к кейсам
      </Link>

      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold uppercase tracking-wide text-white">
          {catalogMeta?.emoji && `${catalogMeta.emoji} `}
          {caseData.name}
        </h1>
        <p className="mt-1 text-zinc-500">
          {caseData.type === "premium" ? "Premium кейс" : "Спортивный кейс"}
          {catalogMeta && (
            <span style={{ color: catalogMeta.glowColor }}>
              {" "}
              · {caseData.price_coins} коинов
            </span>
          )}
        </p>
      </div>

      {items && items.length > 0 ? (
        <CaseOpener
          caseId={id}
          items={items}
          priceCoins={caseData.price_coins}
          userBalance={profile?.sport_coins ?? 0}
          onOpen={handleOpenCase}
        />
      ) : (
        <p className="text-center text-zinc-500">Кейс пуст</p>
      )}

      {items && items.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-bold text-white">
            Содержимое кейса
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-center"
              >
                <p className="text-sm font-medium text-white">{item.name}</p>
                <p className="text-xs text-zinc-500">{item.drop_chance}%</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
