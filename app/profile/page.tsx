import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StravaConnectButton } from "@/components/StravaConnectButton";
import { InventoryItem } from "@/components/InventoryItem";

interface ProfilePageProps {
  searchParams: Promise<{
    strava_connected?: string;
    strava_error?: string;
  }>;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: inventory } = await supabase
    .from("user_inventory")
    .select("*, case_items(*)")
    .eq("user_id", user.id)
    .eq("status", "in_inventory")
    .order("dropped_at", { ascending: false });

  const { data: activities } = await supabase
    .from("activities")
    .select("*")
    .eq("user_id", user.id)
    .order("activity_date", { ascending: false })
    .limit(10);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold text-white">Профиль</h1>

      {params.strava_connected && (
        <div className="mb-4 rounded-lg border border-green-500/30 bg-green-950/20 px-4 py-3 text-green-300">
          Strava успешно подключён!
        </div>
      )}
      {params.strava_error && (
        <div className="mb-4 rounded-lg border border-red-500/30 bg-red-950/20 px-4 py-3 text-red-300">
          Ошибка подключения Strava: {params.strava_error}
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <p className="text-sm text-zinc-500">Баланс</p>
          <p className="text-3xl font-bold text-amber-400">
            {profile?.sport_coins ?? 0}
            <span className="ml-1 text-base font-normal text-zinc-500">
              коинов
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <p className="text-sm text-zinc-500">Подписка</p>
          <p className="text-xl font-semibold capitalize text-white">
            {profile?.subscription_status === "premium" ? "Premium ✦" : "Free"}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <p className="mb-2 text-sm text-zinc-500">Strava</p>
          <StravaConnectButton />
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-4 text-xl font-bold text-white">Инвентарь</h2>
        {inventory && inventory.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {inventory.map((item) => (
              <InventoryItem
                key={item.id}
                inventoryId={item.id}
                name={item.case_items?.name ?? "Предмет"}
                rarity={item.case_items?.rarity ?? "consumer"}
                sellPrice={item.case_items?.sell_price ?? 0}
                imageUrl={item.case_items?.image_url}
              />
            ))}
          </div>
        ) : (
          <p className="text-zinc-500">Инвентарь пуст. Откройте кейс!</p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-white">
          Последние тренировки
        </h2>
        {activities && activities.length > 0 ? (
          <div className="space-y-2">
            {activities.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3"
              >
                <div>
                  <span className="font-medium capitalize text-white">
                    {act.type}
                  </span>
                  <span className="ml-2 text-sm text-zinc-500">
                    {(act.distance_meters / 1000).toFixed(1)} км
                  </span>
                </div>
                <span className="font-semibold text-amber-400">
                  +{act.coins_earned} коинов
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-zinc-500">
            Пока нет тренировок.{" "}
            {!profile?.strava_id && (
              <Link href="#strava" className="text-orange-400 hover:underline">
                Подключите Strava
              </Link>
            )}
          </p>
        )}
      </section>
    </div>
  );
}
