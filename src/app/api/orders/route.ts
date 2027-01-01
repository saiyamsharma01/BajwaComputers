import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendLocalAudit, readLocalDb, writeLocalDb } from "@/lib/db/local-store";
import { safeInternalError, verifySameOrigin } from "@/lib/security/http";
import {
  checkRateLimit,
  getClientIp,
  isBotByTiming,
  turnstileErrorMessage,
  turnstileErrorStatus,
  verifyTurnstileWithReason,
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

function mapCreateOrderRpcError(message: string): NextResponse | null {
  if (message.includes("EMPTY_ORDER")) {
    return NextResponse.json(
      { error: "Your cart is empty." },
      { status: 422 }
    );
  }
  if (message.includes("TOO_MANY_LINES")) {
    return NextResponse.json(
      { error: "Too many items in a single order request." },
      { status: 422 }
    );
  }
  if (message.includes("INVALID_QUANTITY")) {
    return NextResponse.json(
      { error: "Invalid item quantity requested." },
      { status: 422 }
    );
  }
  if (message.includes("PRODUCT_UNAVAILABLE")) {
    return NextResponse.json(
      { error: "One or more selected products are no longer available." },
      { status: 422 }
    );
  }
  if (message.includes("OUT_OF_STOCK")) {
    return NextResponse.json(
      { error: "Insufficient stock for one or more items in your cart." },
      { status: 409 }
    );
  }
  return null;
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
          error:
            parsed.error.issues[0]?.message ||
            "Please check your order details.",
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

    const human = await verifyTurnstileWithReason(data.turnstile_token, ip, {
      expectedAction: "order",
    });
    if (!human.ok) {
      return NextResponse.json(
        { error: turnstileErrorMessage(human.reason) },
        { status: turnstileErrorStatus(human.reason) }
      );
    }

    const orderNumber = generateOrderNumber();

    if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createServiceSupabaseClient();
      const { data: rpcResult, error: rpcErr } = await supabase.rpc(
        "create_order",
        {
          p_order_number: orderNumber,
          p_customer_name: data.customer_name,
          p_customer_email: data.customer_email || "",
          p_customer_phone: data.customer_phone,
          p_shipping_address: data.shipping_address,
          p_notes: data.notes || "",
          p_items: data.items,
        }
      );

      if (rpcErr || !rpcResult) {
        if (rpcErr?.message) {
          const mapped = mapCreateOrderRpcError(rpcErr.message);
          if (mapped) return mapped;
        }
        return safeInternalError("create-order", rpcErr ?? "missing_result");
      }

      const result = rpcResult as {
        order_id: string;
        order_number: string;
        total_amount: number;
        currency: string;
      };

      return NextResponse.json({
        ok: true,
        order_number: result.order_number,
        total_amount: Number(result.total_amount),
        currency: result.currency || "INR",
      });
    }

    if (isLocalDevMode()) {
      const db = readLocalDb();
      let totalAmount = 0;
      const now = new Date().toISOString();
      const orderId = crypto.randomUUID();
      const createdItems = [];

      // Validate all items & stock before mutating state
      const pendingUpdates: { prodIdx: number; qty: number }[] = [];
      for (const reqItem of data.items) {
        const prodIdx = db.products.findIndex(
          (p) => p.id === reqItem.product_id && p.is_active
        );
        if (prodIdx === -1) {
          return NextResponse.json(
            { error: "One or more items in your cart are unavailable." },
            { status: 422 }
          );
        }
        const prod = db.products[prodIdx];
        if (prod.stock_qty < reqItem.quantity) {
          return NextResponse.json(
            { error: "Insufficient stock for one or more items in your cart." },
            { status: 409 }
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
        pendingUpdates.push({ prodIdx, qty: reqItem.quantity });
      }

      for (const u of pendingUpdates) {
        db.products[u.prodIdx].stock_qty -= u.qty;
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
      appendLocalAudit(db, "public_order", "orders", orderId, {
        orderNumber,
        totalAmount,
      });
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
