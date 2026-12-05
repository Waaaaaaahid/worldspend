export interface CountryMeta {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  slug: string;
  flag: string;
  lat: number;
  lng: number;
  region: string;
  currency: string;
}

export const COUNTRIES_META: CountryMeta[] = [
  { code: "US", name: "United States", slug: "united-states", flag: "🇺🇸", lat: 39.8283, lng: -98.5795, region: "North America", currency: "USD" },
  { code: "IN", name: "India", slug: "india", flag: "🇮🇳", lat: 20.5937, lng: 78.9629, region: "Asia", currency: "INR" },
  { code: "GB", name: "United Kingdom", slug: "united-kingdom", flag: "🇬🇧", lat: 55.3781, lng: -3.436, region: "Europe", currency: "GBP" },
  { code: "CN", name: "China", slug: "china", flag: "🇨🇳", lat: 35.8617, lng: 104.1954, region: "Asia", currency: "CNY" },
  { code: "DE", name: "Germany", slug: "germany", flag: "🇩🇪", lat: 51.1657, lng: 10.4515, region: "Europe", currency: "EUR" },
  { code: "JP", name: "Japan", slug: "japan", flag: "🇯🇵", lat: 36.2048, lng: 138.2529, region: "Asia", currency: "JPY" },
  { code: "CA", name: "Canada", slug: "canada", flag: "🇨🇦", lat: 56.1304, lng: -106.3468, region: "North America", currency: "CAD" },
  { code: "SG", name: "Singapore", slug: "singapore", flag: "🇸🇬", lat: 1.3521, lng: 103.8198, region: "Asia", currency: "SGD" },
  { code: "AE", name: "United Arab Emirates", slug: "united-arab-emirates", flag: "🇦🇪", lat: 23.4241, lng: 53.8478, region: "Middle East", currency: "AED" },
  { code: "AU", name: "Australia", slug: "australia", flag: "🇦🇺", lat: -25.2744, lng: 133.7751, region: "Oceania", currency: "AUD" },
  { code: "FR", name: "France", slug: "france", flag: "🇫🇷", lat: 46.2276, lng: 2.2137, region: "Europe", currency: "EUR" },
  { code: "CH", name: "Switzerland", slug: "switzerland", flag: "🇨🇭", lat: 46.8182, lng: 8.2275, region: "Europe", currency: "CHF" },
  { code: "KR", name: "South Korea", slug: "south-korea", flag: "🇰🇷", lat: 35.9078, lng: 127.7669, region: "Asia", currency: "KRW" },
  { code: "BR", name: "Brazil", slug: "brazil", flag: "🇧🇷", lat: -14.235, lng: -51.9253, region: "South America", currency: "BRL" },
  { code: "NL", name: "Netherlands", slug: "netherlands", flag: "🇳🇱", lat: 52.1326, lng: 5.2913, region: "Europe", currency: "EUR" },
  { code: "SE", name: "Sweden", slug: "sweden", flag: "🇸🇪", lat: 60.1282, lng: 18.6435, region: "Europe", currency: "SEK" },
  { code: "NO", name: "Norway", slug: "norway", flag: "🇳🇴", lat: 60.472, lng: 8.4689, region: "Europe", currency: "NOK" },
  { code: "SA", name: "Saudi Arabia", slug: "saudi-arabia", flag: "🇸🇦", lat: 23.8859, lng: 45.0792, region: "Middle East", currency: "SAR" },
  { code: "IT", name: "Italy", slug: "italy", flag: "🇮🇹", lat: 41.8719, lng: 12.5674, region: "Europe", currency: "EUR" },
  { code: "ES", name: "Spain", slug: "spain", flag: "🇪🇸", lat: 40.4637, lng: -3.7492, region: "Europe", currency: "EUR" },
  { code: "MX", name: "Mexico", slug: "mexico", flag: "🇲🇽", lat: 23.6345, lng: -102.5528, region: "North America", currency: "MXN" },
  { code: "ID", name: "Indonesia", slug: "indonesia", flag: "🇮🇩", lat: -0.7893, lng: 113.9213, region: "Asia", currency: "IDR" },
  { code: "TR", name: "Turkey", slug: "turkey", flag: "🇹🇷", lat: 38.9637, lng: 35.2433, region: "Europe", currency: "TRY" },
  { code: "PL", name: "Poland", slug: "poland", flag: "🇵🇱", lat: 51.9194, lng: 19.1451, region: "Europe", currency: "PLN" },
  { code: "TH", name: "Thailand", slug: "thailand", flag: "🇹🇭", lat: 15.87, lng: 100.9925, region: "Asia", currency: "THB" },
  { code: "VN", name: "Vietnam", slug: "vietnam", flag: "🇻🇳", lat: 14.0583, lng: 108.2772, region: "Asia", currency: "VND" },
  { code: "PH", name: "Philippines", slug: "philippines", flag: "🇵🇭", lat: 12.8797, lng: 121.774, region: "Asia", currency: "PHP" },
  { code: "MY", name: "Malaysia", slug: "malaysia", flag: "🇲🇾", lat: 4.2105, lng: 101.9758, region: "Asia", currency: "MYR" },
  { code: "ZA", name: "South Africa", slug: "south-africa", flag: "🇿🇦", lat: -30.5595, lng: 22.9375, region: "Africa", currency: "ZAR" },
  { code: "NG", name: "Nigeria", slug: "nigeria", flag: "🇳🇬", lat: 9.082, lng: 8.6753, region: "Africa", currency: "NGN" },
  { code: "EG", name: "Egypt", slug: "egypt", flag: "🇪🇬", lat: 26.8206, lng: 30.8025, region: "Africa", currency: "EGP" },
  { code: "KE", name: "Kenya", slug: "kenya", flag: "🇰🇪", lat: -0.0236, lng: 37.9062, region: "Africa", currency: "KES" },
  { code: "AR", name: "Argentina", slug: "argentina", flag: "🇦🇷", lat: -38.4161, lng: -63.6167, region: "South America", currency: "ARS" },
  { code: "CL", name: "Chile", slug: "chile", flag: "🇨🇱", lat: -35.6751, lng: -71.543, region: "South America", currency: "CLP" },
  { code: "CO", name: "Colombia", slug: "colombia", flag: "🇨🇴", lat: 4.5709, lng: -74.2973, region: "South America", currency: "COP" },
  { code: "NZ", name: "New Zealand", slug: "new-zealand", flag: "🇳🇿", lat: -40.9006, lng: 174.886, region: "Oceania", currency: "NZD" },
  { code: "IE", name: "Ireland", slug: "ireland", flag: "🇮🇪", lat: 53.4129, lng: -8.2439, region: "Europe", currency: "EUR" },
  { code: "DK", name: "Denmark", slug: "denmark", flag: "🇩🇰", lat: 56.2639, lng: 9.5018, region: "Europe", currency: "DKK" },
  { code: "FI", name: "Finland", slug: "finland", flag: "🇫🇮", lat: 61.9241, lng: 25.7482, region: "Europe", currency: "EUR" },
  { code: "AT", name: "Austria", slug: "austria", flag: "🇦🇹", lat: 47.5162, lng: 14.5501, region: "Europe", currency: "EUR" },
  { code: "BE", name: "Belgium", slug: "belgium", flag: "🇧🇪", lat: 50.5039, lng: 4.4699, region: "Europe", currency: "EUR" },
  { code: "PT", name: "Portugal", slug: "portugal", flag: "🇵🇹", lat: 39.3999, lng: -8.2245, region: "Europe", currency: "EUR" },
  { code: "IL", name: "Israel", slug: "israel", flag: "🇮🇱", lat: 31.0461, lng: 34.8516, region: "Middle East", currency: "ILS" },
  { code: "QA", name: "Qatar", slug: "qatar", flag: "🇶🇦", lat: 25.3548, lng: 51.1839, region: "Middle East", currency: "QAR" },
  { code: "HK", name: "Hong Kong", slug: "hong-kong", flag: "🇭🇰", lat: 22.3193, lng: 114.1694, region: "Asia", currency: "HKD" },
  { code: "TW", name: "Taiwan", slug: "taiwan", flag: "🇹🇼", lat: 23.6978, lng: 120.9605, region: "Asia", currency: "TWD" },
];

const byCode = new Map(COUNTRIES_META.map((c) => [c.code.toUpperCase(), c]));
const bySlug = new Map(COUNTRIES_META.map((c) => [c.slug.toLowerCase(), c]));

export function getCountryByCode(code?: string | null): CountryMeta | undefined {
  if (!code) return undefined;
  return byCode.get(code.trim().toUpperCase());
}

export function getCountryBySlug(slug?: string | null): CountryMeta | undefined {
  if (!slug) return undefined;
  return bySlug.get(slug.trim().toLowerCase());
}

export function getFlagEmoji(countryCode?: string | null): string {
  if (!countryCode || countryCode.length !== 2) return "🌐";
  const found = getCountryByCode(countryCode);
  if (found) return found.flag;
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
