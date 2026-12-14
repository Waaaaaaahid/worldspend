import { NextResponse } from "next/server";
import crypto from "crypto";

export async function GET(request: Request) {
  const clientId = process.env.AUTH_GOOGLE_ID;
  if (!clientId || !process.env.AUTH_GOOGLE_SECRET) {
    const appUrl = (process.env.APP_URL || new URL(request.url).origin).replace(/\/$/, "");
    return NextResponse.redirect(new URL("/login?error=google_not_configured", appUrl));
  }

  const appUrl = (process.env.APP_URL || new URL(request.url).origin).replace(/\/$/, "");
  const state = crypto.randomBytes(32).toString("hex");
  const redirectUri = `${appUrl}/api/auth/callback/google`;

  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", redirectUri);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("state", state);
  googleUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleUrl);
  response.cookies.set("ws_google_oauth_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
