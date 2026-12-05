import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAchievement extends Document {
  userId?: mongoose.Types.ObjectId;
  username: string;
  code: string;
  title: string;
  description: string;
  tier: "bronze" | "silver" | "gold" | "platinum";
  isDemo: boolean;
  awardedAt: Date;
}

const AchievementSchema = new Schema<IAchievement>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    username: { type: String, required: true, lowercase: true, index: true },
    code: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    tier: { type: String, enum: ["bronze", "silver", "gold", "platinum"], default: "bronze" },
    isDemo: { type: Boolean, default: false, index: true },
    awardedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

AchievementSchema.index({ username: 1, code: 1 }, { unique: true });

export const Achievement: Model<IAchievement> =
  mongoose.models.Achievement || mongoose.model<IAchievement>("Achievement", AchievementSchema);
