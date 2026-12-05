import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISiteSettings extends Document {
  key: string;
  announcement: string;
  announcementEnabled: boolean;
  heroHeadline: string;
  heroSubline: string;
  featuredCountryCodes: string[];
  featuredProductSlugs: string[];
  maintenanceMode: boolean;
  supportedCurrencies: string[];
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "global", unique: true },
    announcement: { type: String, default: "" },
    announcementEnabled: { type: Boolean, default: false },
    heroHeadline: { type: String, default: "THE WORLD IS SPENDING." },
    heroSubline: {
      type: String,
      default:
        "Explore how the world spends. Compare countries, discover global leaders and see where the numbers take us.",
    },
    featuredCountryCodes: { type: [String], default: ["US", "IN", "GB", "DE", "JP", "SG"] },
    featuredProductSlugs: { type: [String], default: [] },
    maintenanceMode: { type: Boolean, default: false },
    supportedCurrencies: {
      type: [String],
      default: ["USD", "INR", "EUR", "GBP", "CAD", "AUD", "SGD", "AED"],
    },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
