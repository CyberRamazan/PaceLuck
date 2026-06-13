import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchStravaActivity } from "@/lib/strava/oauth";
import {
  calculateCoins,
  mapStravaActivityType,
} from "@/lib/strava/coins";

const webhookEventSchema = z.object({
  object_type: z.string(),
  object_id: z.number(),
  aspect_type: z.string(),
  owner_id: z.number(),
  subscription_id: z.number(),
  event_time: z.number(),
});

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get("hub.mode");
  const challenge = searchParams.get("hub.challenge");
  const verifyToken = searchParams.get("hub.verify_token");

  if (
    mode === "subscribe" &&
    verifyToken === process.env.STRAVA_VERIFY_TOKEN &&
    challenge
  ) {
    return NextResponse.json({ "hub.challenge": challenge });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const event = webhookEventSchema.parse(body);

    if (event.object_type !== "activity" || event.aspect_type !== "create") {
      return NextResponse.json({ status: "ignored" });
    }

    const admin = createAdminClient();

    const { data: user, error: userError } = await admin
      .from("users")
      .select("id, subscription_status, strava_access_token")
      .eq("strava_id", event.owner_id)
      .single();

    if (userError || !user) {
      return NextResponse.json({ status: "user_not_found" });
    }

    if (!user.strava_access_token) {
      return NextResponse.json({ status: "no_strava_token" });
    }

    const activity = await fetchStravaActivity(
      event.object_id,
      user.strava_access_token,
    );

    const activityType = mapStravaActivityType(activity.type);
    if (!activityType) {
      return NextResponse.json({ status: "unsupported_activity_type" });
    }

    const isPremium = user.subscription_status === "premium";
    const coins = calculateCoins(activityType, activity.distance, isPremium);

    if (coins <= 0) {
      return NextResponse.json({ status: "zero_coins" });
    }

    const { data, error } = await admin.rpc("credit_activity", {
      p_user_id: user.id,
      p_strava_activity_id: event.object_id,
      p_type: activityType,
      p_distance_meters: activity.distance,
      p_activity_date: activity.start_date,
      p_coins_earned: coins,
    });

    if (error) {
      console.error("credit_activity error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ status: "ok", result: data });
  } catch (err) {
    console.error("Strava webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
