import { db, isDatabaseConfigured } from "@/db";
import { orderItems, orders, products, productVariants, users, walletTransactions } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { calcPackagePrice, formatWeight, getShippingOptions, PAYMENT_METHODS } from "@/lib/shop";
import { ensureSeeded, getDemoUser, getMemoryStore } from "@/lib/data";

export type CheckoutInput = {
  items: { productId: number; variantIds: number[]; quantity: number }[];
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  shippingMethod: "express" | "standard" | "scheduled";
  deliveryWindow?: string;
  paymentMethod: string;
  useWallet: boolean;
  note?: string;
};

export type CheckoutResult = { ok: true; code: string; total: number } | { ok: false; error: string };

const PHONE_RE = /^09\d{9}$/;

export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  await ensureSeeded();

  if (!input.recipientName?.trim() || input.recipientName.trim().length < 3)
    return { ok: false, error: "نام گیرنده را وارد کنید." };
  if (!PHONE_RE.test(input.phone?.trim() ?? "")) return { ok: false, error: "شماره موبایل معتبر نیست." };
  if (!input.province || !input.city?.trim() || !input.address?.trim())
    return { ok: false, error: "آدرس کامل را وارد کنید." };
  if (!/^\d{10}$/.test(input.postalCode?.trim() ?? "")) return { ok: false, error: "کد پستی باید ۱۰ رقم باشد." };
  if (!input.items?.length) return { ok: false, error: "سبد خرید خالی است." };
  if (!PAYMENT_METHODS.some((m) => m.id === input.paymentMethod))
    return { ok: false, error: "روش پرداخت نامعتبر است." };

  const productIds = [...new Set(input.items.map((i) => i.productId))];
  const variantIds = [...new Set(input.items.flatMap((i) => i.variantIds))];

  const useDb = isDatabaseConfigured();
  const productRows = useDb
    ? await db.select().from(products).where(inArray(products.id, productIds))
    : getMemoryStore().products.filter((p) => productIds.includes(p.id));
  const variantRows = variantIds.length
    ? useDb
      ? await db.select().from(productVariants).where(inArray(productVariants.id, variantIds))
      : getMemoryStore().variants.filter((v) => variantIds.includes(v.id))
    : [];

  type Line = {
    productId: number;
    name: string;
    label: string;
    quantity: number;
    unitPrice: number;
    grams: number;
    lineTotal: number;
  };
  const lines: Line[] = [];

  for (const item of input.items) {
    const product = productRows.find((p) => p.id === item.productId);
    if (!product) return { ok: false, error: "یکی از محصولات دیگر موجود نیست." };
    const qty = Math.floor(Number(item.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 20) return { ok: false, error: "تعداد هر کالا باید بین ۱ تا ۲۰ باشد." };
    if (product.stock === "unavailable") return { ok: false, error: `«${product.name}» در حال حاضر موجود نیست.` };

    const chosen = item.variantIds.map((id) => variantRows.find((v) => v.id === id && v.productId === product.id));
    if (chosen.some((v) => !v)) return { ok: false, error: "گزینه‌ی انتخابی معتبر نیست." };
    const selected = chosen as NonNullable<(typeof chosen)[number]>[];

    const delta = selected.reduce((sum, v) => sum + v.pricePerKgDelta, 0);
    const weightVariant = selected.find((v) => v.weightGrams);
    const grams = weightVariant?.weightGrams ?? product.nominalWeightGrams;
    const unitPrice = calcPackagePrice(product.pricePerKg, delta, grams, product.discountPercent);
    const labels = selected.map((v) => v.label);
    labels.push(`وزن بسته: ${formatWeight(grams)}`);

    lines.push({
      productId: product.id,
      name: product.name,
      label: labels.join(" · "),
      quantity: qty,
      unitPrice,
      grams,
      lineTotal: unitPrice * qty,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const option = getShippingOptions(input.province, subtotal).find((o) => o.id === input.shippingMethod);
  if (!option || !option.available) return { ok: false, error: "روش ارسال انتخابی برای این آدرس فعال نیست." };

  const user = await getDemoUser();
  const shippingCost = option.cost;
  const payable = subtotal + shippingCost;
  const walletUsed = input.useWallet ? Math.max(0, Math.min(user.walletBalance, payable)) : 0;
  const total = payable - walletUsed;
  const code = `LTK-${Math.floor(10000 + Math.random() * 89999)}`;

  if (!useDb) {
    const store = getMemoryStore();
    const orderId = store.nextOrderId++;
    store.orders.unshift({
      id: orderId,
      code,
      userId: user.id,
      status: "pending",
      subtotal,
      shippingCost,
      shippingMethod: option.label,
      walletUsed,
      total,
      finalAdjustment: 0,
      paymentMethod: input.paymentMethod,
      recipientName: input.recipientName.trim(),
      phone: input.phone.trim(),
      province: input.province,
      city: input.city.trim(),
      address: input.address.trim(),
      postalCode: input.postalCode.trim(),
      note: input.note?.trim() || null,
      deliveryWindow: input.deliveryWindow ?? (input.shippingMethod === "express" ? "امروز ۱۶ تا ۲۰" : null),
      createdAt: new Date(),
    });
    for (const l of lines) {
      store.orderItems.push({
        id: store.nextOrderItemId++,
        orderId,
        productId: l.productId,
        name: l.name,
        variantLabel: l.label,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        estimatedGrams: l.grams,
        lineTotal: l.lineTotal,
        finalGrams: null,
        finalLineTotal: null,
      });
    }
    if (walletUsed > 0) {
      store.walletTransactions.unshift({
        id: store.nextTxId++,
        userId: user.id,
        amount: -walletUsed,
        type: "payment",
        description: "استفاده از کیف پول برای سفارش",
        orderCode: code,
        createdAt: new Date(),
      });
      store.user.walletBalance = user.walletBalance - walletUsed;
    }
    return { ok: true, code, total };
  }

  await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        code,
        userId: user.id,
        status: "pending",
        subtotal,
        shippingCost,
        shippingMethod: option.label,
        walletUsed,
        total,
        finalAdjustment: 0,
        paymentMethod: input.paymentMethod,
        recipientName: input.recipientName.trim(),
        phone: input.phone.trim(),
        province: input.province,
        city: input.city.trim(),
        address: input.address.trim(),
        postalCode: input.postalCode.trim(),
        note: input.note?.trim() || null,
        deliveryWindow: input.deliveryWindow ?? (input.shippingMethod === "express" ? "امروز ۱۶ تا ۲۰" : null),
      })
      .returning();

    await tx.insert(orderItems).values(
      lines.map((l) => ({
        orderId: order.id,
        productId: l.productId,
        name: l.name,
        variantLabel: l.label,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        estimatedGrams: l.grams,
        lineTotal: l.lineTotal,
      })),
    );

    if (walletUsed > 0) {
      await tx.insert(walletTransactions).values({
        userId: user.id,
        amount: -walletUsed,
        type: "payment",
        description: "استفاده از کیف پول برای سفارش",
        orderCode: code,
      });
      await tx
        .update(users)
        .set({ walletBalance: user.walletBalance - walletUsed })
        .where(eq(users.id, user.id));
    }
  });

  return { ok: true, code, total };
}
