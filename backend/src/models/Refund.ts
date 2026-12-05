import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IRefund extends Document {
  transactionId: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  gateway: "razorpay" | "cashfree";
  gatewayRefundId: string;
  amount: number;
  currency: string;
  normalizedAmountUSD: number;
  reason?: string;
  status: "pending" | "processed" | "failed";
  processedAt?: Date;
}

const RefundSchema = new Schema<IRefund>(
  {
    transactionId: { type: Schema.Types.ObjectId, ref: "Transaction", required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    gateway: { type: String, enum: ["razorpay", "cashfree"], required: true },
    gatewayRefundId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, uppercase: true },
    normalizedAmountUSD: { type: Number, required: true },
    reason: { type: String },
    status: { type: String, enum: ["pending", "processed", "failed"], default: "processed" },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Refund: Model<IRefund> =
  mongoose.models.Refund || mongoose.model<IRefund>("Refund", RefundSchema);
