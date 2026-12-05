import { proxyToBackend } from "@/lib/backend-proxy";

export async function GET(req: Request) {
  const query = new URL(req.url).search;
  return proxyToBackend(req, `/api/leaderboard/individuals${query}`);
}
