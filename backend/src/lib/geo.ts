import crypto from "crypto";
import { getCountryByCode } from "./countries-data";

export interface GeoDetectionResult {
  countryCode: string;
  countryName: string;
  flag: string;
  confidence: "high" | "medium" | "low";
  proxyOrVpnSuspected: boolean;
  source: "ipinfo" | "edge-header" | "fallback";
}

export function hashIpPrivacySafe(ip: string): string {
  const salt = process.env.AUTH_SECRET || "world-spend-ip-salt";
  return crypto.createHash("sha256").update(`${ip}:${salt}`).digest("hex").slice(0, 16);
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "127.0.0.1";
  }
  return headers.get("x-real-ip") || "127.0.0.1";
}

export async function detectCountryFromRequest(headers: Headers): Promise<GeoDetectionResult> {
  // 1. Check trusted edge headers (Vercel / Cloudflare)
  const edgeCountry =
    headers.get("x-vercel-ip-country") || headers.get("cf-ipcountry");

  const ip = extractClientIp(headers);
  const isLocalIp =
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.");

  // 2. IPinfo API if configured and non-local IP
  const token = process.env.GEOLOCATION_API_KEY;
  if (token && !isLocalIp) {
    try {
      const res = await fetch(`https://ipinfo.io/${encodeURIComponent(ip)}/json?token=${token}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          country?: string;
          privacy?: { vpn?: boolean; proxy?: boolean; tor?: boolean };
        };
        if (data.country) {
          const meta = getCountryByCode(data.country);
          const proxySuspected = Boolean(
            data.privacy?.vpn || data.privacy?.proxy || data.privacy?.tor
          );
          return {
            countryCode: data.country.toUpperCase(),
            countryName: meta?.name ?? data.country.toUpperCase(),
            flag: meta?.flag ?? "🌐",
            confidence: proxySuspected ? "low" : "high",
            proxyOrVpnSuspected: proxySuspected,
            source: "ipinfo",
          };
        }
      }
    } catch {
      // Fall through to edge header or fallback
    }
  }

  if (edgeCountry && edgeCountry.length === 2 && edgeCountry !== "XX") {
    const meta = getCountryByCode(edgeCountry);
    return {
      countryCode: edgeCountry.toUpperCase(),
      countryName: meta?.name ?? edgeCountry.toUpperCase(),
      flag: meta?.flag ?? "🌐",
      confidence: "medium",
      proxyOrVpnSuspected: false,
      source: "edge-header",
    };
  }

  // Fallback: default to US with low confidence so checkout prompts customer confirmation
  const fallbackMeta = getCountryByCode("US")!;
  return {
    countryCode: fallbackMeta.code,
    countryName: fallbackMeta.name,
    flag: fallbackMeta.flag,
    confidence: "low",
    proxyOrVpnSuspected: false,
    source: "fallback",
  };
}
