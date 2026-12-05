import { NextResponse } from "next/server";
import { detectCountryFromRequest } from "@/lib/geo";

export async function GET(req: Request) {
  const result = await detectCountryFromRequest(req.headers);
  return NextResponse.json(result);
}
