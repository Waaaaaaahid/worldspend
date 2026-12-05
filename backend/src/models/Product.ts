import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ProductCategory =
  | "Digital Membership"
  | "Premium Digital Experience"
  | "Exclusive Platform Feature"
  | "Digital Product";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  features: string[];
  price: number;
  currency: string;
  category: ProductCategory;
  image: string;
  status: "active" | "inactive";
  featured: boolean;
  deliverySummary: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: true },
    features: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0.5 },
    currency: { type: String, required: true, uppercase: true, default: "USD" },
    category: {
      type: String,
      enum: [
        "Digital Membership",
        "Premium Digital Experience",
        "Exclusive Platform Feature",
        "Digital Product",
      ],
      default: "Digital Membership",
    },
    image: { type: String, default: "/images/product-default.svg" },
    status: { type: String, enum: ["active", "inactive"], default: "active", index: true },
    featured: { type: Boolean, default: false },
    deliverySummary: {
      type: String,
      default: "Instant digital activation and verified receipt upon payment confirmation.",
    },
  },
  { timestamps: true }
);

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
