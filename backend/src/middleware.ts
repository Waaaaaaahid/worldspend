import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
export function middleware(req: NextRequest) {
 const path=req.nextUrl.pathname;
 if (path.startsWith("/api/webhooks/")) return NextResponse.next();
 if (path.startsWith("/api/") && MUTATING.has(req.method)) {
  const origin=req.headers.get("origin");
  const allowed=(process.env.FRONTEND_ORIGIN||"").split(",").map(x=>x.trim()).filter(Boolean);
  if (origin && allowed.length && !allowed.includes(origin)) return NextResponse.json({error:"Cross-origin request rejected."},{status:403});
 }
 return NextResponse.next();
}
export const config={matcher:["/api/:path*"]};
