import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { AuditLog } from "@/models/AuditLog";

const ProductCreateSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  description: z.string().min(10),
  features: z.array(z.string()).default([]),
  price: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  category: z.enum([
    "Digital Membership",
    "Premium Digital Experience",
    "Exclusive Platform Feature",
    "Digital Product",
  ]),
  image: z.string().default("/images/product-default.svg"),
  status: z.enum(["active", "inactive"]).default("active"),
  featured: z.boolean().default(false),
  deliverySummary: z.string().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const products = await Product.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      products: products.map((p) => ({ ...p, id: String(p._id) })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch products." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const body = await req.json();
    const parsed = ProductCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid product data." }, { status: 400 });
    }

    const created = await Product.create(parsed.data);
    await AuditLog.create({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: "PRODUCT_CREATED",
      targetType: "Product",
      targetId: String(created._id),
      newValue: { name: created.name, price: created.price, currency: created.currency },
    });

    return NextResponse.json({ product: { ...created.toObject(), id: String(created._id) } }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const body = (await req.json()) as { id?: string; status?: "active" | "inactive"; price?: number; name?: string };
    if (!body.id) return NextResponse.json({ error: "Product id required." }, { status: 400 });

    const product = await Product.findById(body.id);
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const prev = { status: product.status, price: product.price, name: product.name };
    if (body.status) product.status = body.status;
    if (typeof body.price === "number" && body.price > 0) product.price = body.price;
    if (body.name) product.name = body.name;
    await product.save();

    await AuditLog.create({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: "PRODUCT_UPDATED",
      targetType: "Product",
      targetId: String(product._id),
      previousValue: prev,
      newValue: { status: product.status, price: product.price, name: product.name },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}
