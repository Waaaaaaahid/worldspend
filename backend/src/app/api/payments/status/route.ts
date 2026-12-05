import { NextResponse } from "next/server";
import { getPaymentGatewayStatus } from "@/lib/payments";

export async function GET() {
  return NextResponse.json(getPaymentGatewayStatus());
}
