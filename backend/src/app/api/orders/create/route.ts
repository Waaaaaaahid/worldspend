import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { convertToUSD } from "@/lib/currency";
import { detectCountryFromRequest, extractClientIp } from "@/lib/geo";
import { checkRateLimit } from "@/lib/rate-limit";
import { getActiveGatewayName, getPaymentGateway } from "@/lib/payments";
import { getSession } from "@/lib/auth";

const CreateOrderSchema = z.object({
  productId: z.string().min(1),
  username: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Username must be alphanumeric or underscores"),
  email: z.string().email(),
  countryCode: z.string().length(2),
  billingCountryCode: z.string().length(2).optional(),
  idempotencyKey: z.string().min(8).max(128).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkRateLimit(`orders:create:${ip}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set DATABASE_URL first." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout input." },
        { status: 400 }
      );
    }

    await connectDB();
    const product = await Product.findOne({
      _id: parsed.data.productId,
      status: "active",
    }).lean();

    if (!product) {
      return NextResponse.json({ error: "Product not found or inactive." }, { status: 404 });
    }

    const idempotencyKey =
      parsed.data.idempotencyKey || crypto.randomUUID();

    const existingOrder = await Order.findOne({ idempotencyKey }).lean();
    if (existingOrder) {
      return NextResponse.json({
        order: {
          id: String(existingOrder._id),
          orderNumber: existingOrder.orderNumber,
          status: existingOrder.status,
          gateway: existingOrder.gateway,
          gatewayOrderId: existingOrder.gatewayOrderId,
        },
        gatewayConfigured: getPaymentGateway(existingOrder.gateway).isConfigured(),
      });
    }

    const geo = await detectCountryFromRequest(req.headers);
    const conversion = await convertToUSD(product.price, product.currency);
    const gatewayName = getActiveGatewayName();
    const gateway = getPaymentGateway(gatewayName);
    const session = await getSession();

    const orderNumber = `WS-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const order = await Order.create({
      orderNumber,
      userId: session?.userId,
      username: parsed.data.username.toLowerCase(),
      email: parsed.data.email.toLowerCase(),
      productId: product._id,
      productName: product.name,
      amount: product.price,
      currency: product.currency,
      normalizedAmountUSD: conversion.normalizedAmountUSD,
      exchangeRate: conversion.exchangeRate,
      countryCode: parsed.data.countryCode.toUpperCase(),
      ipCountryCode: geo.countryCode,
      billingCountryCode: (parsed.data.billingCountryCode || parsed.data.countryCode).toUpperCase(),
      gateway: gatewayName,
      status: "created",
      idempotencyKey,
    });

    const appUrl = process.env.APP_URL || "http://localhost:3000";
    const gwResult = await gateway.createOrder({
      orderNumber,
      amount: product.price,
      currency: product.currency,
      customerEmail: parsed.data.email.toLowerCase(),
      customerName: parsed.data.username.toLowerCase(),
      returnUrl: `${appUrl}/checkout/success?orderId=${String(order._id)}`,
    });

    if (gwResult.gatewayOrderId) {
      order.gatewayOrderId = gwResult.gatewayOrderId;
      order.status = "pending";
      await order.save();
    }

    return NextResponse.json({
      order: {
        id: String(order._id),
        orderNumber: order.orderNumber,
        amount: order.amount,
        currency: order.currency,
        normalizedAmountUSD: order.normalizedAmountUSD,
        gateway: order.gateway,
        gatewayOrderId: order.gatewayOrderId,
        status: order.status,
      },
      gatewayConfigured: gwResult.configured,
      checkoutPayload: gwResult.checkoutPayload ?? null,
      gatewayError: gwResult.error ?? null,
    });
  } catch (err) {
    console.error("[ORDER_CREATE_ERROR]", err);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
