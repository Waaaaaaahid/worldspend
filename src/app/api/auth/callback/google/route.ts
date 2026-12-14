import { NextRequest, NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import crypto from "crypto";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { signSessionToken, type SessionPayload } from "@/lib/auth";

const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

function safeUsernameSeed(value: string) {
  const seed = value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
  return seed.length >= 2 ? seed : "member";
}

function loginFailure(appUrl: string, reason: string) {
  const target = new URL("/login", appUrl);
  target.searchParams.set("error", reason);
  const response = NextResponse.redirect(target);
  response.cookies.delete("ws_google_oauth_state");
  return response;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const appUrl = (process.env.APP_URL || url.origin).replace(/\/$/, "");

  try {
    const clientId = process.env.AUTH_GOOGLE_ID;
    const clientSecret = process.env.AUTH_GOOGLE_SECRET;
    if (!clientId || !clientSecret) return loginFailure(appUrl, "google_not_configured");

    const googleError = url.searchParams.get("error");
    if (googleError) return loginFailure(appUrl, "google_cancelled");

    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const cookieState = request.cookies.get("ws_google_oauth_state")?.value;
    if (!code || !state || !cookieState || state !== cookieState) {
      return loginFailure(appUrl, "google_state_invalid");
    }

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
    if (!tokenResponse.ok) return loginFailure(appUrl, "google_token_failed");

    const tokens = await tokenResponse.json() as { id_token?: string };
    if (!tokens.id_token) return loginFailure(appUrl, "google_token_missing");

    const { payload } = await jwtVerify(tokens.id_token, GOOGLE_JWKS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
    });
    if (payload.email_verified !== true || typeof payload.email !== "string") {
      return loginFailure(appUrl, "google_email_unverified");
    }

    if (!isDatabaseConfigured()) return loginFailure(appUrl, "database_unavailable");
    await connectDB();

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    if (user?.isSuspended) return loginFailure(appUrl, "account_suspended");

    if (!user) {
      const displayName = typeof payload.name === "string" ? payload.name : email.split("@")[0];
      const base = safeUsernameSeed(displayName);
      let username = base;
      for (let attempt = 0; await User.exists({ username }); attempt++) {
        if (attempt >= 8) throw new Error("Could not allocate a unique username");
        username = `${base.slice(0, 25)}_${crypto.randomBytes(3).toString("hex")}`;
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

    const session: SessionPayload = {
      userId: String(user._id),
      username: user.username,
      email: user.email,
      role: user.role,
      countryCode: user.countryCode,
    };
    const sessionToken = await signSessionToken(session);

    const response = NextResponse.redirect(
      new URL(user.role === "admin" ? "/admin" : "/dashboard", appUrl)
    );
    response.cookies.set("ws_session", sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.delete("ws_google_oauth_state");
    return response;
  } catch (error) {
    console.error("[GOOGLE_AUTH_ERROR]", error);
    return loginFailure(appUrl, "google_auth_failed");
  }
}
