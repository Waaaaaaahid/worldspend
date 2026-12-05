import { NextResponse } from "next/server";
import { getGlobalStats } from "@/lib/leaderboard";

export async function GET() {
  try {
    const stats = await getGlobalStats();
    return NextResponse.json(stats);
  } catch (err) {
    console.error("[GLOBAL_STATS_ERROR]", err);
    return NextResponse.json({ error: "Failed to load global stats." }, { status: 500 });
  }
}
