import mongoose, { Schema, type Document, type Model } from "mongoose";

export type UserRole = "visitor" | "customer" | "admin";

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash?: string;
  countryCode: string;
  role: UserRole;
  isVerified: boolean;
  isSuspended: boolean;
  emailVerifyToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  profileVisibility: {
    showSpending: boolean;
    showCountry: boolean;
    showPurchases: boolean;
    showAchievements: boolean;
  };
  totalEligibleSpendingUSD: number;
  totalVerifiedPurchases: number;
  lastPurchaseAt?: Date;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 2,
      maxlength: 32,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String },
    countryCode: { type: String, required: true, uppercase: true, default: "US", index: true },
    role: {
      type: String,
      enum: ["visitor", "customer", "admin"],
      default: "customer",
      index: true,
    },
    isVerified: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false, index: true },
    emailVerifyToken: { type: String },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    profileVisibility: {
      showSpending: { type: Boolean, default: true },
      showCountry: { type: Boolean, default: true },
      showPurchases: { type: Boolean, default: true },
      showAchievements: { type: Boolean, default: true },
    },
    totalEligibleSpendingUSD: { type: Number, default: 0, index: true },
    totalVerifiedPurchases: { type: Number, default: 0 },
    lastPurchaseAt: { type: Date },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

UserSchema.index({ totalEligibleSpendingUSD: -1, createdAt: 1 });
UserSchema.index({ countryCode: 1, totalEligibleSpendingUSD: -1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
