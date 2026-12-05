import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Product } from "@/models/Product";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ configured: false, product: null }, { status: 503 });
    }
    await connectDB();
    const product = await Product.findOne({ slug: slug.toLowerCase(), status: "active" }).lean();
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ configured: true, product: { ...product, _id: String(product._id) } });
  } catch {
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}
