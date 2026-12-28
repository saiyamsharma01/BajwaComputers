import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendLocalAudit, readLocalDb, writeLocalDb } from "@/lib/db/local-store";
import { verifySameOrigin } from "@/lib/security/http";
import {
  checkRateLimit,
  getClientIp,
  isBotByTiming,
  verifyTurnstile,
} from "@/lib/security/rate-limit";
import { orderRequestSchema } from "@/lib/security/validation";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

function generateOrderNumber(): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `BC-${stamp}-${rand}`;
}

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  try {
    const ip = getClientIp(req);
    const allowed = await checkRateLimit(`order:${ip}`, 5, 900);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many order requests. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    const parsed = orderRequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please check your order details.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.website || isBotByTiming(data.started_at, 1000)) {
      return NextResponse.json({
        ok: true,
        order_number: generateOrderNumber(),
        message: "Order request received.",
      });
    }

    const humanOk = await verifyTurnstile(data.turnstile_token, ip);
    if (!humanOk) {
      return NextResponse.json(
        { error: "Human verification failed. Please refresh and try again." },
        { status: 403 }
      );
    }

    const orderNumber = generateOrderNumber();

    if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createServiceSupabaseClient();
      const ids = data.items.map((i) => i.product_id);
      const { data: products, error: prodErr } = await supabase
        .from("products")
        .select("id, name, price, currency, stock_qty, is_active")
        .in("id", ids)
        .eq("is_active", true);

      if (prodErr || !products || products.length === 0) {
        return NextResponse.json(
          { error: "One or more selected products are no longer available." },
          { status: 400 }
        );
      }

      const productMap = new Map(products.map((p) => [p.id, p]));
      let totalAmount = 0;
      const orderItems = [];

      for (const reqItem of data.items) {
        const prod = productMap.get(reqItem.product_id);
        if (!prod) {
          return NextResponse.json(
            { error: "One or more items in your cart are unavailable." },
            { status: 400 }
          );
        }
        const unitPrice = Number(prod.price);
        const lineTotal = unitPrice * reqItem.quantity;
        totalAmount += lineTotal;
        orderItems.push({
          product_id: prod.id,
          product_name_snapshot: prod.name,
          unit_price_snapshot: unitPrice,
          quantity: reqItem.quantity,
          line_total: lineTotal,
        });
      }

      const { data: order, error: orderErr } = await supabase
        .from("orders")
        .insert({
          order_number: orderNumber,
          customer_name: data.customer_name,
          customer_email: data.customer_email || "",
          customer_phone: data.customer_phone,
          shipping_address: data.shipping_address,
          notes: data.notes || "",
          total_amount: totalAmount,
          currency: products[0].currency || "INR",
          status: "pending",
        })
        .select("id, order_number, total_amount, currency")
        .single();

      if (orderErr || !order) {
        return NextResponse.json(
          { error: "Could not save your order request. Please try again." },
          { status: 500 }
        );
      }

      await supabase
        .from("order_items")
        .insert(orderItems.map((item) => ({ ...item, order_id: order.id })));

      return NextResponse.json({
        ok: true,
        order_number: order.order_number,
        total_amount: Number(order.total_amount),
        currency: order.currency,
      });
    }

    if (isLocalDevMode()) {
      const db = readLocalDb();
      let totalAmount = 0;
      const now = new Date().toISOString();
      const orderId = crypto.randomUUID();
      const createdItems = [];

      for (const reqItem of data.items) {
        const prod = db.products.find((p) => p.id === reqItem.product_id && p.is_active);
        if (!prod) {
          return NextResponse.json(
            { error: "One or more items in your cart are unavailable." },
            { status: 400 }
          );
        }
        const unitPrice = Number(prod.price);
        const lineTotal = unitPrice * reqItem.quantity;
        totalAmount += lineTotal;
        createdItems.push({
          id: crypto.randomUUID(),
          order_id: orderId,
          product_id: prod.id,
          product_name_snapshot: prod.name,
          unit_price_snapshot: unitPrice,
          quantity: reqItem.quantity,
          line_total: lineTotal,
        });
      }

      db.orders.unshift({
        id: orderId,
        order_number: orderNumber,
        customer_name: data.customer_name,
        customer_email: data.customer_email || "",
        customer_phone: data.customer_phone,
        shipping_address: data.shipping_address,
        notes: data.notes || "",
        total_amount: totalAmount,
        currency: "INR",
        status: "pending",
        admin_notes: "",
        created_at: now,
        updated_at: now,
      });
      db.order_items.push(...createdItems);
      appendLocalAudit(db, "public_order", "orders", orderId, { orderNumber, totalAmount });
      writeLocalDb(db);

      return NextResponse.json({
        ok: true,
        order_number: orderNumber,
        total_amount: totalAmount,
        currency: "INR",
      });
    }

    return NextResponse.json(
      { error: "Database connection is not configured yet." },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
