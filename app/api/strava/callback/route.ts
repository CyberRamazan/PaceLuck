import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { exchangeStravaCode } from "@/lib/strava/oauth";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/profile?strava_error=${error}`, request.url),
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/profile?strava_error=no_code", request.url),
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const tokenData = await exchangeStravaCode(code);
    const stravaId = tokenData.athlete.id;

    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("strava_id", stravaId)
      .neq("id", user.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.redirect(
        new URL("/profile?strava_error=already_linked", request.url),
      );
    }

    const expiresAt = new Date(tokenData.expires_at * 1000).toISOString();

    const { error: updateError } = await supabase
      .from("users")
      .update({
        strava_id: stravaId,
        strava_access_token: tokenData.access_token,
        strava_refresh_token: tokenData.refresh_token,
        strava_token_expires_at: expiresAt,
      })
      .eq("id", user.id);

    if (updateError) {
      return NextResponse.redirect(
        new URL("/profile?strava_error=update_failed", request.url),
      );
    }

    return NextResponse.redirect(
      new URL("/profile?strava_connected=true", request.url),
    );
  } catch {
    return NextResponse.redirect(
      new URL("/profile?strava_error=exchange_failed", request.url),
    );
  }
}
