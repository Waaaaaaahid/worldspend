import { NextResponse } from "next/server";
import { getCountryLeaderboard, type TimePeriod } from "@/lib/leaderboard";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const period = (searchParams.get("period") || "all-time") as TimePeriod;
    const search = searchParams.get("search") || "";
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "50");

    const data = await getCountryLeaderboard({ period, search, page, limit });
    return NextResponse.json(data);
  } catch (err) {
    console.error("[COUNTRY_LEADERBOARD_ERROR]", err);
    return NextResponse.json({ error: "Failed to load country leaderboard." }, { status: 500 });
  }
}
