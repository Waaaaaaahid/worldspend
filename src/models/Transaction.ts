import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITransaction extends Document {
  userId?: mongoose.Types.ObjectId;
  username: string;
  productId: mongoose.Types.ObjectId;
  productName: string;
  orderId: mongoose.Types.ObjectId;
  gateway: "razorpay" | "cashfree";
  gatewayTransactionId: string;
  originalAmount: number;
  originalCurrency: string;
  normalizedAmountUSD: number;
  exchangeRate: number;
  rateTimestamp: Date;
  countryCode: string;
  paymentStatus: "pending" | "verified" | "failed";
  refundStatus: "none" | "requested" | "refunded" | "chargeback";
  isEligible: boolean;
  verifiedAt?: Date;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    username: { type: String, required: true, lowercase: true, trim: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    gateway: { type: String, enum: ["razorpay", "cashfree"], required: true },
    gatewayTransactionId: { type: String, required: true, unique: true, index: true },
    originalAmount: { type: Number, required: true },
    originalCurrency: { type: String, required: true, uppercase: true },
    normalizedAmountUSD: { type: Number, required: true },
    exchangeRate: { type: Number, required: true },
    rateTimestamp: { type: Date, required: true, default: Date.now },
    countryCode: { type: String, required: true, uppercase: true, index: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "verified", "failed"],
      default: "pending",
      index: true,
    },
    refundStatus: {
      type: String,
      enum: ["none", "requested", "refunded", "chargeback"],
      default: "none",
      index: true,
    },
    isEligible: { type: Boolean, default: false, index: true },
    verifiedAt: { type: Date, index: true },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

TransactionSchema.index({ isEligible: 1, verifiedAt: -1 });
TransactionSchema.index({ countryCode: 1, isEligible: 1, verifiedAt: -1 });
TransactionSchema.index({ username: 1, isEligible: 1, verifiedAt: -1 });

export const Transaction: Model<ITransaction> =
  mongoose.models.Transaction || mongoose.model<ITransaction>("Transaction", TransactionSchema);
