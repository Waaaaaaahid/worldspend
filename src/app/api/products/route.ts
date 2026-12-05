import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Product } from "@/models/Product";

export async function GET() {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ configured: false, products: [] });
    }
    await connectDB();
    const products = await Product.find({ status: "active" })
      .sort({ featured: -1, price: 1 })
      .lean();
    return NextResponse.json({
      configured: true,
      products: products.map((p) => ({
        ...p,
        _id: String(p._id),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }
}
