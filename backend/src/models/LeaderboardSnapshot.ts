import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ILeaderboardSnapshot extends Document {
  scope: "country" | "individual";
  period: "daily" | "weekly" | "monthly" | "all-time";
  periodKey: string; // e.g. "2026-12-05" or "all-time"
  entries: Array<{
    entityId: string; // countryCode or username
    rank: number;
    previousRank?: number;
    movement: "up" | "down" | "same" | "new";
    delta: number;
    totalSpendingUSD: number;
    count: number;
  }>;
  computedAt: Date;
}

const LeaderboardSnapshotSchema = new Schema<ILeaderboardSnapshot>(
  {
    scope: { type: String, enum: ["country", "individual"], required: true, index: true },
    period: {
      type: String,
      enum: ["daily", "weekly", "monthly", "all-time"],
      required: true,
      index: true,
    },
    periodKey: { type: String, required: true },
    entries: [
      {
        entityId: { type: String, required: true },
        rank: { type: Number, required: true },
        previousRank: { type: Number },
        movement: { type: String, enum: ["up", "down", "same", "new"], default: "new" },
        delta: { type: Number, default: 0 },
        totalSpendingUSD: { type: Number, required: true },
        count: { type: Number, default: 0 },
      },
    ],
    computedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

LeaderboardSnapshotSchema.index({ scope: 1, period: 1, periodKey: 1 }, { unique: true });

export const LeaderboardSnapshot: Model<ILeaderboardSnapshot> =
  mongoose.models.LeaderboardSnapshot ||
  mongoose.model<ILeaderboardSnapshot>("LeaderboardSnapshot", LeaderboardSnapshotSchema);
