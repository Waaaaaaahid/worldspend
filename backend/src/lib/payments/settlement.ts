import { Order } from "@/models/Order";
import { Transaction } from "@/models/Transaction";
import { User } from "@/models/User";
import { Country } from "@/models/Country";
import { Achievement } from "@/models/Achievement";
import { Notification } from "@/models/Notification";
import { Refund } from "@/models/Refund";
import { getCountryByCode, getFlagEmoji } from "@/lib/countries-data";

async function awardAchievementsForUser(username: string, userId?: string) {
  const user = await User.findOne({ username }).lean();
  if (!user) return;

  const rules: Array<{
    code: string;
    title: string;
    description: string;
    tier: "bronze" | "silver" | "gold" | "platinum";
    condition: boolean;
  }> = [
    {
      code: "FIRST_VERIFIED_PURCHASE",
      title: "First Verified Purchase",
      description: "Completed your first server-verified purchase on WORLD SPEND.",
      tier: "bronze",
      condition: user.totalVerifiedPurchases >= 1,
    },
    {
      code: "FIVE_VERIFIED_PURCHASES",
      title: "Consistent Patron",
      description: "Completed 5 or more verified purchases.",
      tier: "silver",
      condition: user.totalVerifiedPurchases >= 5,
    },
    {
      code: "ELITE_SPENDER_1000",
      title: "Global Index $1,000+",
      description: "Reached $1,000+ in verified eligible spending.",
      tier: "gold",
      condition: user.totalEligibleSpendingUSD >= 1000,
    },
    {
      code: "SOVEREIGN_5000",
      title: "Sovereign Tier $5,000+",
      description: "Reached $5,000+ in verified eligible spending.",
      tier: "platinum",
      condition: user.totalEligibleSpendingUSD >= 5000,
    },
  ];

  // Check Global Top 100 & Country Top 10
  const higherGlobal = await User.countDocuments({
    isSuspended: false,
    totalEligibleSpendingUSD: { $gt: user.totalEligibleSpendingUSD },
  });
  const globalRank = higherGlobal + 1;

  const higherCountry = await User.countDocuments({
    isSuspended: false,
    countryCode: user.countryCode,
    totalEligibleSpendingUSD: { $gt: user.totalEligibleSpendingUSD },
  });
  const countryRank = higherCountry + 1;

  rules.push(
    {
      code: "TOP_100_GLOBAL",
      title: "Top 100 Global",
      description: "Ranked inside the Top 100 individuals on the Global Spending Index.",
      tier: "gold",
      condition: user.totalEligibleSpendingUSD > 0 && globalRank <= 100,
    },
    {
      code: "TOP_10_COUNTRY",
      title: "Top 10 Country",
      description: "Ranked inside the Top 10 individuals for your country.",
      tier: "silver",
      condition: user.totalEligibleSpendingUSD > 0 && countryRank <= 10,
    }
  );

  for (const rule of rules) {
    if (!rule.condition) continue;
    const existing = await Achievement.findOne({ username, code: rule.code }).lean();
    if (!existing) {
      await Achievement.create({
        userId: userId ?? user._id,
        username,
        code: rule.code,
        title: rule.title,
        description: rule.description,
        tier: rule.tier,
      });
      if (userId || user._id) {
        await Notification.create({
          userId: userId ?? user._id,
          type: "achievement",
          title: `Achievement Unlocked: ${rule.title}`,
          message: rule.description,
        });
      }
    }
  }
}

export async function settleVerifiedOrder(params: {
  orderId: string;
  gateway: "razorpay" | "cashfree";
  gatewayTransactionId: string;
}): Promise<{ settled: boolean; alreadySettled: boolean; transactionId?: string }> {
  // Idempotency: check if gatewayTransactionId already exists
  const existingTx = await Transaction.findOne({
    gatewayTransactionId: params.gatewayTransactionId,
  }).lean();
  if (existingTx) {
    return {
      settled: true,
      alreadySettled: true,
      transactionId: String(existingTx._id),
    };
  }

  const order = await Order.findById(params.orderId);
  if (!order) {
    throw new Error("Order not found");
  }

  if (order.status === "paid") {
    return { settled: true, alreadySettled: true };
  }

  order.status = "paid";
  await order.save();

  // Ensure user record exists (supports guest checkout -> later claim via email)
  let user = await User.findOne({
    $or: [{ username: order.username }, { email: order.email }],
  });

  if (!user) {
    user = await User.create({
      username: order.username,
      email: order.email,
      countryCode: order.countryCode,
      role: "customer",
      isVerified: false,
    });
  }

  if (!order.userId) {
    order.userId = user._id;
    await order.save();
  }

  const tx = await Transaction.create({
    userId: user._id,
    username: user.username,
    productId: order.productId,
    productName: order.productName,
    orderId: order._id,
    gateway: params.gateway,
    gatewayTransactionId: params.gatewayTransactionId,
    originalAmount: order.amount,
    originalCurrency: order.currency,
    normalizedAmountUSD: order.normalizedAmountUSD,
    exchangeRate: order.exchangeRate,
    rateTimestamp: new Date(),
    countryCode: order.countryCode,
    paymentStatus: "verified",
    refundStatus: "none",
    isEligible: true,
    verifiedAt: new Date(),
  });

  // Update user totals atomically
  const hadPreviousPurchases = user.totalVerifiedPurchases > 0;
  await User.updateOne(
    { _id: user._id },
    {
      $inc: {
        totalEligibleSpendingUSD: order.normalizedAmountUSD,
        totalVerifiedPurchases: 1,
      },
      $set: { lastPurchaseAt: new Date() },
    }
  );

  // Upsert Country totals atomically
  const meta = getCountryByCode(order.countryCode);
  await Country.updateOne(
    { countryCode: order.countryCode },
    {
      $setOnInsert: {
        countryCode: order.countryCode,
        countryName: meta?.name ?? order.countryCode,
        slug: meta?.slug ?? order.countryCode.toLowerCase(),
        flag: meta?.flag ?? getFlagEmoji(order.countryCode),
        region: meta?.region ?? "Global",
        enabled: true,
      },
      $inc: {
        totalEligibleSpendingUSD: order.normalizedAmountUSD,
        successfulTransactions: 1,
        totalParticipants: hadPreviousPurchases ? 0 : 1,
      },
      $set: { lastUpdatedAt: new Date() },
    },
    { upsert: true }
  );

  await Notification.create({
    userId: user._id,
    type: "purchase",
    title: "Verified Purchase Confirmed",
    message: `Your purchase of ${order.productName} ($${order.normalizedAmountUSD.toFixed(
      2
    )} USD) has been verified and recorded.`,
    metadata: { orderNumber: order.orderNumber, transactionId: String(tx._id) },
  });

  await awardAchievementsForUser(user.username, String(user._id));

  return {
    settled: true,
    alreadySettled: false,
    transactionId: String(tx._id),
  };
}

export async function reverseRefundedTransaction(params: {
  gateway: "razorpay" | "cashfree";
  gatewayTransactionId: string;
  gatewayRefundId: string;
  refundStatus: "refunded" | "chargeback";
  reason?: string;
}): Promise<{ reversed: boolean }> {
  const existingRefund = await Refund.findOne({
    gatewayRefundId: params.gatewayRefundId,
  }).lean();
  if (existingRefund) {
    return { reversed: false };
  }

  const tx = await Transaction.findOne({
    gateway: params.gateway,
    gatewayTransactionId: params.gatewayTransactionId,
  });

  if (!tx || !tx.isEligible) {
    return { reversed: false };
  }

  tx.refundStatus = params.refundStatus;
  tx.isEligible = false;
  await tx.save();

  await Order.updateOne({ _id: tx.orderId }, { $set: { status: "refunded" } });

  await Refund.create({
    transactionId: tx._id,
    orderId: tx.orderId,
    gateway: params.gateway,
    gatewayRefundId: params.gatewayRefundId,
    amount: tx.originalAmount,
    currency: tx.originalCurrency,
    normalizedAmountUSD: tx.normalizedAmountUSD,
    reason: params.reason,
    status: "processed",
    processedAt: new Date(),
  });

  if (tx.userId) {
    await User.updateOne(
      { _id: tx.userId },
      {
        $inc: {
          totalEligibleSpendingUSD: -tx.normalizedAmountUSD,
          totalVerifiedPurchases: -1,
        },
      }
    );

    await Notification.create({
      userId: tx.userId,
      type: "refund",
      title: "Refund Processed",
      message: `Transaction ${tx.gatewayTransactionId} was marked as ${params.refundStatus} and removed from eligible spending totals.`,
    });
  }

  await Country.updateOne(
    { countryCode: tx.countryCode },
    {
      $inc: {
        totalEligibleSpendingUSD: -tx.normalizedAmountUSD,
        successfulTransactions: -1,
      },
      $set: { lastUpdatedAt: new Date() },
    }
  );

  return { reversed: true };
}
