import { connectDB, isDatabaseConfigured } from "./db";
import { Transaction } from "@/models/Transaction";
import { Country } from "@/models/Country";
import { User } from "@/models/User";
import { getCountryByCode, getFlagEmoji } from "./countries-data";

export type TimePeriod = "daily" | "weekly" | "monthly" | "all-time" | "24h" | "7d" | "30d" | "90d";

export function getUtcPeriodStart(period: TimePeriod): Date | null {
  const now = new Date();
  switch (period) {
    case "daily":
    case "24h":
      return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    case "weekly":
    case "7d":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "monthly":
    case "30d":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case "90d":
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case "all-time":
    default:
      return null;
  }
}

export interface GlobalStats {
  configured: boolean;
  totalVerifiedSpendingUSD: number;
  totalSuccessfulPurchases: number;
  participatingCountries: number;
  registeredParticipants: number;
}

export async function getGlobalStats(): Promise<GlobalStats> {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      totalVerifiedSpendingUSD: 0,
      totalSuccessfulPurchases: 0,
      participatingCountries: 0,
      registeredParticipants: 0,
    };
  }

  const db = await connectDB();
  if (!db) {
    return {
      configured: false,
      totalVerifiedSpendingUSD: 0,
      totalSuccessfulPurchases: 0,
      participatingCountries: 0,
      registeredParticipants: 0,
    };
  }

  const [txAgg, participatingCountries, registeredParticipants] = await Promise.all([
    Transaction.aggregate<{ totalSpending: number; totalCount: number }>([
      { $match: { isEligible: true, paymentStatus: "verified", isDemo: { $ne: true } } },
      {
        $group: {
          _id: null,
          totalSpending: { $sum: "$normalizedAmountUSD" },
          totalCount: { $sum: 1 },
        },
      },
    ]),
    Country.countDocuments({ enabled: true, successfulTransactions: { $gt: 0 } }),
    User.countDocuments({ isSuspended: false }),
  ]);

  return {
    configured: true,
    totalVerifiedSpendingUSD: Number((txAgg[0]?.totalSpending ?? 0).toFixed(2)),
    totalSuccessfulPurchases: txAgg[0]?.totalCount ?? 0,
    participatingCountries,
    registeredParticipants,
  };
}

export interface CountryLeaderboardRow {
  rank: number;
  countryCode: string;
  countryName: string;
  slug: string;
  flag: string;
  region: string;
  totalSpendingUSD: number;
  participants: number;
  transactions: number;
  movement: "up" | "down" | "same" | "new";
  delta: number;
}

export async function getCountryLeaderboard(params: {
  period?: TimePeriod;
  search?: string;
  limit?: number;
  page?: number;
}): Promise<{
  configured: boolean;
  items: CountryLeaderboardRow[];
  total: number;
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, items: [], total: 0 };
  }
  const db = await connectDB();
  if (!db) return { configured: false, items: [], total: 0 };

  const period = params.period ?? "all-time";
  const limit = Math.min(params.limit ?? 50, 100);
  const page = Math.max(params.page ?? 1, 1);
  const search = params.search?.trim().toLowerCase();

  if (period === "all-time") {
    const query: Record<string, unknown> = { enabled: true };
    if (search) {
      query.$or = [
        { countryName: { $regex: search, $options: "i" } },
        { countryCode: { $regex: search, $options: "i" } },
      ];
    }

    const [countries, total] = await Promise.all([
      Country.find(query)
        .sort({ totalEligibleSpendingUSD: -1, successfulTransactions: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Country.countDocuments(query),
    ]);

    const items: CountryLeaderboardRow[] = countries.map((c, idx) => {
      const rank = (page - 1) * limit + idx + 1;
      const prev = c.previousRank;
      let movement: CountryLeaderboardRow["movement"] = "same";
      let delta = 0;
      if (!prev) {
        movement = "new";
      } else if (prev > rank) {
        movement = "up";
        delta = prev - rank;
      } else if (prev < rank) {
        movement = "down";
        delta = rank - prev;
      }

      return {
        rank,
        countryCode: c.countryCode,
        countryName: c.countryName,
        slug: c.slug,
        flag: c.flag || getFlagEmoji(c.countryCode),
        region: c.region,
        totalSpendingUSD: Number((c.totalEligibleSpendingUSD ?? 0).toFixed(2)),
        participants: c.totalParticipants ?? 0,
        transactions: c.successfulTransactions ?? 0,
        movement,
        delta,
      };
    });

    return { configured: true, items, total };
  }

  // Time-windowed aggregation from Transactions
  const since = getUtcPeriodStart(period);
  const matchStage: Record<string, unknown> = {
    isEligible: true,
    paymentStatus: "verified",
    isDemo: { $ne: true },
  };
  if (since) matchStage.verifiedAt = { $gte: since };

  const agg = await Transaction.aggregate<{
    _id: string;
    totalSpendingUSD: number;
    transactions: number;
    users: string[];
  }>([
    { $match: matchStage },
    {
      $group: {
        _id: "$countryCode",
        totalSpendingUSD: { $sum: "$normalizedAmountUSD" },
        transactions: { $sum: 1 },
        users: { $addToSet: "$username" },
      },
    },
    { $sort: { totalSpendingUSD: -1 } },
  ]);

  const disabledCodes = new Set(
    (await Country.find({ enabled: false }).select("countryCode").lean()).map((c) => c.countryCode)
  );

  let rows: CountryLeaderboardRow[] = agg
    .filter((r) => !disabledCodes.has(r._id))
    .map((r, idx) => {
      const meta = getCountryByCode(r._id);
      return {
        rank: idx + 1,
        countryCode: r._id,
        countryName: meta?.name ?? r._id,
        slug: meta?.slug ?? r._id.toLowerCase(),
        flag: meta?.flag ?? getFlagEmoji(r._id),
        region: meta?.region ?? "Global",
        totalSpendingUSD: Number(r.totalSpendingUSD.toFixed(2)),
        participants: r.users.length,
        transactions: r.transactions,
        movement: "same",
        delta: 0,
      };
    });

  if (search) {
    rows = rows.filter(
      (r) =>
        r.countryName.toLowerCase().includes(search) ||
        r.countryCode.toLowerCase().includes(search)
    );
  }

  const total = rows.length;
  const paged = rows.slice((page - 1) * limit, page * limit);
  return { configured: true, items: paged, total };
}

export interface IndividualLeaderboardRow {
  rank: number;
  username: string;
  countryCode: string;
  countryName: string;
  flag: string;
  totalSpendingUSD: number;
  purchases: number;
  topAchievement?: string;
}

export async function getIndividualLeaderboard(params: {
  period?: TimePeriod;
  countryCode?: string;
  search?: string;
  limit?: number;
  page?: number;
}): Promise<{
  configured: boolean;
  items: IndividualLeaderboardRow[];
  total: number;
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, items: [], total: 0 };
  }
  const db = await connectDB();
  if (!db) return { configured: false, items: [], total: 0 };

  const period = params.period ?? "all-time";
  const limit = Math.min(params.limit ?? 50, 100);
  const page = Math.max(params.page ?? 1, 1);
  const search = params.search?.trim().toLowerCase();
  const countryCode = params.countryCode?.trim().toUpperCase();

  if (period === "all-time") {
    const query: Record<string, unknown> = {
      isSuspended: false,
      totalVerifiedPurchases: { $gt: 0 },
    };
    if (countryCode && countryCode !== "ALL") query.countryCode = countryCode;
    if (search) query.username = { $regex: search, $options: "i" };

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ totalEligibleSpendingUSD: -1, createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    const items: IndividualLeaderboardRow[] = users.map((u, idx) => {
      const meta = getCountryByCode(u.countryCode);
      const showCountry = u.profileVisibility?.showCountry !== false;
      const showSpending = u.profileVisibility?.showSpending !== false;
      return {
        rank: (page - 1) * limit + idx + 1,
        username: u.username,
        countryCode: showCountry ? u.countryCode : "XX",
        countryName: showCountry ? meta?.name ?? u.countryCode : "Private",
        flag: showCountry ? meta?.flag ?? getFlagEmoji(u.countryCode) : "🌐",
        totalSpendingUSD: showSpending ? Number((u.totalEligibleSpendingUSD ?? 0).toFixed(2)) : 0,
        purchases: u.totalVerifiedPurchases ?? 0,
        topAchievement:
          (page - 1) * limit + idx === 0
            ? "Global #1"
            : (page - 1) * limit + idx < 3
            ? "Podium Leader"
            : u.totalEligibleSpendingUSD >= 1000
            ? "Elite $1K+"
            : "Verified Member",
      };
    });

    return { configured: true, items, total };
  }

  const since = getUtcPeriodStart(period);
  const matchStage: Record<string, unknown> = {
    isEligible: true,
    paymentStatus: "verified",
  };
  if (since) matchStage.verifiedAt = { $gte: since };
  if (countryCode && countryCode !== "ALL") matchStage.countryCode = countryCode;
  if (search) matchStage.username = { $regex: search, $options: "i" };

  const agg = await Transaction.aggregate<{
    _id: string;
    totalSpendingUSD: number;
    purchases: number;
    countryCode: string;
  }>([
    { $match: matchStage },
    {
      $group: {
        _id: "$username",
        totalSpendingUSD: { $sum: "$normalizedAmountUSD" },
        purchases: { $sum: 1 },
        countryCode: { $first: "$countryCode" },
      },
    },
    { $sort: { totalSpendingUSD: -1 } },
  ]);

  const total = agg.length;
  const paged = agg.slice((page - 1) * limit, page * limit);
  const items: IndividualLeaderboardRow[] = paged.map((row, idx) => {
    const meta = getCountryByCode(row.countryCode);
    return {
      rank: (page - 1) * limit + idx + 1,
      username: row._id,
      countryCode: row.countryCode,
      countryName: meta?.name ?? row.countryCode,
      flag: meta?.flag ?? getFlagEmoji(row.countryCode),
      totalSpendingUSD: Number(row.totalSpendingUSD.toFixed(2)),
      purchases: row.purchases,
      topAchievement: idx === 0 ? "Period Leader" : "Verified Member",
    };
  });

  return { configured: true, items, total };
}
