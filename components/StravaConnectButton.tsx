import { getStravaAuthUrl } from "@/lib/strava/oauth";
import { createClient } from "@/lib/supabase/server";

export async function StravaConnectButton() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("strava_id")
    .eq("id", user.id)
    .single();

  if (profile?.strava_id) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-orange-500/30 bg-orange-950/20 px-4 py-3">
        <span className="text-orange-400">✓</span>
        <span className="text-sm text-orange-200">Strava подключён</span>
      </div>
    );
  }

  const authUrl = getStravaAuthUrl(user.id);

  return (
    <a
      href={authUrl}
      className="inline-flex items-center gap-2 rounded-lg bg-[#FC4C02] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e04400]"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24 24 8.516h-3.064M8.258 8.516L0 24h3.064l2.09-4.116h6.13" />
      </svg>
      Подключить Strava
    </a>
  );
}
