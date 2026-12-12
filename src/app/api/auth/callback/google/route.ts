import { NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import crypto from "crypto";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { setSessionCookie } from "@/lib/auth";

const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

function safeUsernameSeed(email: string) {
  const seed = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
  return seed.length >= 2 ? seed : "member";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const appUrl = (process.env.APP_URL || url.origin).replace(/\/$/, "");
  const loginUrl = new URL("/login", appUrl);
  const fail = (reason: string) => {
    loginUrl.searchParams.set("error", reason);
    return NextResponse.redirect(loginUrl);
  };

  try {
    const clientId = process.env.AUTH_GOOGLE_ID;
    const clientSecret = process.env.AUTH_GOOGLE_SECRET;
    if (!clientId || !clientSecret) return fail("google_not_configured");

    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const cookieState = request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith("ws_google_oauth_state="))?.split("=").slice(1).join("=");
    if (!code || !state || !cookieState || state !== decodeURIComponent(cookieState)) return fail("google_state_invalid");

    const redirectUri = `${appUrl}/api/auth/callback/google`;
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) return fail("google_token_failed");

    const tokens = await tokenResponse.json() as { id_token?: string };
    if (!tokens.id_token) return fail("google_token_missing");

    const { payload } = await jwtVerify(tokens.id_token, GOOGLE_JWKS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
    });
    if (payload.email_verified !== true || typeof payload.email !== "string") return fail("google_email_unverified");

    if (!isDatabaseConfigured()) return fail("database_unavailable");
    await connectDB();

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    if (user?.isSuspended) return fail("account_suspended");

    if (!user) {
      const name = typeof payload.name === "string" ? payload.name : safeUsernameSeed(email);
      const base = safeUsernameSeed(name.includes("@") ? email : name);
      let username = base;
      for (let i = 0; await User.exists({ username }); i++) {
        username = `${base.slice(0, 25)}_${crypto.randomBytes(3).toString("hex")}`;
        if (i > 8) throw new Error("Could not allocate a unique username");
      }

      user = await User.create({
        username,
        email,
        countryCode: "US",
        role: "customer",
        isVerified: true,
      });
    } else if (!user.isVerified) {
      user.isVerified = true;
      user.emailVerifyToken = undefined;
      await user.save();
    }

    await setSessionCookie({
      userId: String(user._id),
      username: user.username,
      email: user.email,
      role: user.role,
      countryCode: user.countryCode,
    });

    const response = NextResponse.redirect(new URL(user.role === "admin" ? "/admin" : "/dashboard", appUrl));
    response.cookies.delete("ws_google_oauth_state");
    return response;
  } catch (error) {
    console.error("[GOOGLE_AUTH_ERROR]", error);
    return fail("google_auth_failed");
  }
}
