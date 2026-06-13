import Link from "next/link";
import { CaseCatalog } from "@/components/CaseCatalog";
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

  return (
    <>
      <CaseCatalog balance={balance} />
      {!user && (
        <div className="pb-12 text-center">
          <Link
            href="/register"
            className="text-purple-400 hover:underline"
          >
            Зарегистрируйтесь, чтобы открывать кейсы
          </Link>
        </div>
      )}
    </>
  );
}
