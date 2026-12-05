import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
export async function GET() { try { if (!isDatabaseConfigured()) return NextResponse.json({ status: "ok", database: "not-configured" }); await connectDB(); return NextResponse.json({ status: "ok", database: "connected" }); } catch { return NextResponse.json({ status: "degraded", database: "disconnected" }, { status: 503 }); } }
