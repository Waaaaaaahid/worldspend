import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICountry extends Document {
  countryCode: string;
  countryName: string;
  slug: string;
  flag: string;
  region: string;
  totalEligibleSpendingUSD: number;
  totalParticipants: number;
  successfulTransactions: number;
  previousRank?: number;
  currentRank?: number;
  enabled: boolean;
  featured: boolean;
  lastUpdatedAt: Date;
}

const CountrySchema = new Schema<ICountry>(
  {
    countryCode: { type: String, required: true, unique: true, uppercase: true, index: true },
    countryName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    flag: { type: String, default: "🌐" },
    region: { type: String, default: "Global" },
    totalEligibleSpendingUSD: { type: Number, default: 0, index: true },
    totalParticipants: { type: Number, default: 0 },
    successfulTransactions: { type: Number, default: 0 },
    previousRank: { type: Number },
    currentRank: { type: Number, index: true },
    enabled: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false },
    lastUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CountrySchema.index({ enabled: 1, totalEligibleSpendingUSD: -1 });

export const Country: Model<ICountry> =
  mongoose.models.Country || mongoose.model<ICountry>("Country", CountrySchema);
