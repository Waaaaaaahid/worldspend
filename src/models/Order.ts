import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IOrder extends Document {
  orderNumber: string;
  userId?: mongoose.Types.ObjectId;
  username: string;
  email: string;
  productId: mongoose.Types.ObjectId;
  productName: string;
  amount: number;
  currency: string;
  normalizedAmountUSD: number;
  exchangeRate: number;
  countryCode: string;
  ipCountryCode?: string;
  billingCountryCode?: string;
  gateway: "razorpay" | "cashfree";
  gatewayOrderId?: string;
  status: "created" | "pending" | "paid" | "failed" | "cancelled" | "refunded";
  idempotencyKey: string;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    username: { type: String, required: true, lowercase: true, trim: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true },
    normalizedAmountUSD: { type: Number, required: true, min: 0 },
    exchangeRate: { type: Number, required: true, min: 0 },
    countryCode: { type: String, required: true, uppercase: true, index: true },
    ipCountryCode: { type: String, uppercase: true },
    billingCountryCode: { type: String, uppercase: true },
    gateway: { type: String, enum: ["razorpay", "cashfree"], required: true },
    gatewayOrderId: { type: String, index: true },
    status: {
      type: String,
      enum: ["created", "pending", "paid", "failed", "cancelled", "refunded"],
      default: "created",
      index: true,
    },
    idempotencyKey: { type: String, required: true, unique: true },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
