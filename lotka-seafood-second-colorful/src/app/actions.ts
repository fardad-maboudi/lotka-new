"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, isDatabaseConfigured } from "@/db";
import {
  cartItems,
  contactMessages,
  newsletterSubscribers,
  orderItems,
  orders,
  productVariants,
  products,
  users,
  walletTransactions,
} from "@/db/schema";
import { getCart, getCurrentUser, getOrderByCode, getZones } from "@/lib/queries";
import { MIN_ORDER_TOTAL } from "@/lib/pricing";
import { isShippingMethod, orderCode, shippingCost } from "@/lib/shipping";
import { clearUserId, ensureSessionId, getCurrentUserId, setCurrentUserId } from "@/lib/session";
import type { ActionState } from "@/lib/action-state";
import { getMemoryStore } from "@/lib/memory-store";

const str = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

export async function addToCartAction(data: FormData): Promise<ActionState> {
  const productId = Number(data.get("productId"));
  const variantRaw = String(data.get("variantId") ?? "");
  const variantId = variantRaw && variantRaw !== "none" ? Number(variantRaw) : null;
  const quantity = Math.max(1, Math.min(20, Number(data.get("quantity") ?? 1)));
  if (!Number.isFinite(productId) || productId <= 0) {
    return { ok: false, message: "محصول یافت نشد." };
  }
  const sessionId = await ensureSessionId();
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const existing = store.cartItems.find(
      (i) => i.sessionId === sessionId && i.productId === productId && i.variantId === variantId,
    );
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
    } else {
      store.cartItems.push({
        id: store.nextCartItemId++,
        sessionId,
        productId,
        variantId,
        quantity,
        createdAt: new Date(),
      });
    }
    revalidatePath("/cart");
    revalidatePath("/checkout");
    return { ok: true, message: "به سبد خرید اضافه شد." };
  }
  try {
    const existing = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.sessionId, sessionId),
          eq(cartItems.productId, productId),
          variantId === null ? sql`${cartItems.variantId} is null` : eq(cartItems.variantId, variantId),
        ),
      )
      .limit(1);

    if (existing[0]) {
      await db
        .update(cartItems)
        .set({ quantity: Math.min(20, existing[0].quantity + quantity) })
        .where(eq(cartItems.id, existing[0].id));
    } else {
      await db.insert(cartItems).values({ sessionId, productId, variantId, quantity });
    }
    revalidatePath("/cart");
    revalidatePath("/checkout");
    return { ok: true, message: "به سبد خرید اضافه شد." };
  } catch {
    return { ok: false, message: "خطا در افزودن به سبد خرید." };
  }
}

export async function updateCartQuantityAction(data: FormData): Promise<ActionState> {
  const itemId = Number(data.get("itemId"));
  const quantity = Number(data.get("quantity"));
  const sessionId = await ensureSessionId();
  if (!Number.isFinite(itemId)) return { ok: false, message: "خطا" };
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const idx = store.cartItems.findIndex((i) => i.id === itemId && i.sessionId === sessionId);
    if (idx !== -1) {
      if (quantity <= 0) {
        store.cartItems.splice(idx, 1);
      } else {
        store.cartItems[idx].quantity = Math.min(20, quantity);
      }
    }
    revalidatePath("/cart");
    revalidatePath("/checkout");
    return { ok: true, message: "سبد خرید به‌روزرسانی شد." };
  }
  try {
    if (quantity <= 0) {
      await db
        .delete(cartItems)
        .where(and(eq(cartItems.id, itemId), eq(cartItems.sessionId, sessionId)));
    } else {
      await db
        .update(cartItems)
        .set({ quantity: Math.min(20, quantity) })
        .where(and(eq(cartItems.id, itemId), eq(cartItems.sessionId, sessionId)));
    }
    revalidatePath("/cart");
    revalidatePath("/checkout");
    return { ok: true, message: "سبد خرید به‌روزرسانی شد." };
  } catch {
    return { ok: false, message: "خطا در به‌روزرسانی سبد." };
  }
}

export async function removeCartItemAction(data: FormData): Promise<ActionState> {
  const itemId = Number(data.get("itemId"));
  const sessionId = await ensureSessionId();
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    store.cartItems = store.cartItems.filter((i) => !(i.id === itemId && i.sessionId === sessionId));
    revalidatePath("/cart");
    revalidatePath("/checkout");
    return { ok: true, message: "محصول از سبد حذف شد." };
  }
  try {
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.sessionId, sessionId)));
    revalidatePath("/cart");
    revalidatePath("/checkout");
    return { ok: true, message: "محصول از سبد حذف شد." };
  } catch {
    return { ok: false, message: "خطا در حذف محصول." };
  }
}

export async function loginAction(data: FormData): Promise<ActionState> {
  const phone = str(data, "phone").replace(/\D/g, "");
  const name = str(data, "name");
  if (!/^09\d{9}$/.test(phone)) {
    return { ok: false, message: "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود." };
  }
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    let user = store.users.find((u) => u.phone === phone);
    if (!user) {
      user = {
        id: store.nextUserId++,
        name: name || "مشتری لوتکا",
        phone,
        email: "",
        walletBalance: 0,
        createdAt: new Date(),
      };
      store.users.push(user);
    } else if (name && name !== user.name) {
      user.name = name;
    }
    await setCurrentUserId(user.id);
    revalidatePath("/account");
    revalidatePath("/account/wallet");
    return { ok: true, message: "خوش آمدید!" };
  }
  try {
    const existing = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
    let user = existing[0];
    if (!user) {
      const inserted = await db
        .insert(users)
        .values({ name: name || "مشتری لوتکا", phone, walletBalance: 0 })
        .returning();
      user = inserted[0];
    } else if (name && name !== user.name) {
      await db.update(users).set({ name }).where(eq(users.id, user.id));
    }
    if (!user) return { ok: false, message: "ورود ناموفق بود." };
    await setCurrentUserId(user.id);
    revalidatePath("/account");
    revalidatePath("/account/wallet");
    return { ok: true, message: "خوش آمدید!" };
  } catch {
    return { ok: false, message: "خطا در ورود." };
  }
}

export async function logoutAction(): Promise<ActionState> {
  await clearUserId();
  revalidatePath("/account");
  redirect("/account");
}

export async function placeOrderAction(data: FormData): Promise<ActionState> {
  const sessionId = await ensureSessionId();
  const receiver = str(data, "receiver");
  const phone = str(data, "phone").replace(/\D/g, "");
  const city = str(data, "city");
  const addressLine = str(data, "addressLine");
  const postalCode = str(data, "postalCode");
  const note = str(data, "note");
  const shippingMethodRaw = str(data, "shippingMethod");
  const paymentMethod = str(data, "paymentMethod") || "online";
  const useWallet = str(data, "useWallet") === "on";

  if (receiver.length < 3) return { ok: false, message: "نام گیرنده را کامل وارد کنید." };
  if (!/^09\d{9}$/.test(phone)) return { ok: false, message: "شماره تماس گیرنده معتبر نیست." };
  if (addressLine.length < 10) return { ok: false, message: "نشانی کامل را وارد کنید." };

  const cart = await getCart(sessionId);
  if (cart.lines.length === 0) return { ok: false, message: "سبد خرید شما خالی است." };
  if (cart.subtotal < MIN_ORDER_TOTAL) {
    return { ok: false, message: "حداقل مبلغ سفارش ۳۰۰٫۰۰۰ تومان است." };
  }

  const zones = await getZones();
  const zone = zones.find((z) => z.city === city);
  if (!zone || !zone.isAvailable) {
    return { ok: false, message: "ارسال به این شهر در حال حاضر ممکن نیست." };
  }
  const shippingMethod = isShippingMethod(shippingMethodRaw) ? shippingMethodRaw : "standard";
  const cost = shippingCost(zone, shippingMethod, cart.subtotal);
  if (cost < 0) {
    return { ok: false, message: "روش ارسال انتخابی در این شهر فعال نیست." };
  }

  const user = await getCurrentUser();
  const total = cart.subtotal + cost;
  let walletUsed = 0;
  if (paymentMethod === "wallet") {
    if (!user) return { ok: false, message: "برای پرداخت با کیف پول ابتدا وارد حساب خود شوید." };
    if (user.walletBalance < total) {
      return { ok: false, message: "موجودی کیف پول برای این سفارش کافی نیست." };
    }
    walletUsed = total;
  } else if (useWallet && user) {
    walletUsed = Math.min(user.walletBalance, total);
  }
  if (paymentMethod === "cod" && !zone.sameDayAvailable && zone.zone !== "مرکز") {
    return { ok: false, message: "پرداخت در محل فقط در تهران و کرج فعال است." };
  }

  const code = orderCode();
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const orderId = store.nextOrderId++;
    store.orders.unshift({
      id: orderId,
      code,
      userId: user?.id ?? null,
      status: "processing",
      receiver,
      phone,
      city,
      addressLine,
      postalCode,
      note,
      shippingMethod,
      shippingCost: cost,
      subtotal: cart.subtotal,
      discountTotal: cart.discountTotal,
      walletUsed,
      weightDelta: 0,
      total,
      paymentMethod,
      createdAt: new Date(),
      deliveredAt: null,
    });
    for (const line of cart.lines) {
      store.orderItems.push({
        id: store.nextOrderItemId++,
        orderId,
        productId: line.product.id,
        name: line.product.name,
        variantLabel: line.variant ? `${line.variant.group}: ${line.variant.label}` : "",
        image: line.image,
        quantity: line.quantity,
        pricePerUnit: line.pricing.pricePerUnit,
        estimatedWeightGram: line.pricing.weightGram,
        finalWeightGram: null,
        unitPrice: line.pricing.unitPrice,
        lineTotal: line.lineTotal,
      });
      const prod = store.products.find((p) => p.id === line.product.id);
      if (prod) {
        prod.stock = Math.max(prod.stock - 1, 0);
        prod.soldCount += 1;
      }
    }
    if (walletUsed > 0 && user) {
      const memUser = store.users.find((u) => u.id === user.id);
      if (memUser) memUser.walletBalance -= walletUsed;
      store.walletTransactions.unshift({
        id: store.nextTxId++,
        userId: user.id,
        amount: -walletUsed,
        type: "purchase",
        title: `پرداخت سفارش ${code}`,
        description: "استفاده از موجودی کیف پول",
        orderId,
        createdAt: new Date(),
      });
    }
    store.cartItems = store.cartItems.filter((i) => i.sessionId !== sessionId);
    revalidatePath("/cart");
    revalidatePath("/account");
    revalidatePath("/account/orders");
    revalidatePath("/account/wallet");
    redirect(`/orders/${code}?placed=1`);
  }
  try {
    const [order] = await db
      .insert(orders)
      .values({
        code,
        userId: user?.id ?? null,
        status: "processing",
        receiver,
        phone,
        city,
        addressLine,
        postalCode,
        note,
        shippingMethod,
        shippingCost: cost,
        subtotal: cart.subtotal,
        discountTotal: cart.discountTotal,
        walletUsed,
        total,
        paymentMethod,
      })
      .returning();

    await db.insert(orderItems).values(
      cart.lines.map((line) => ({
        orderId: order.id,
        productId: line.product.id,
        name: line.product.name,
        variantLabel: line.variant ? `${line.variant.group}: ${line.variant.label}` : "",
        image: line.image,
        quantity: line.quantity,
        pricePerUnit: line.pricing.pricePerUnit,
        estimatedWeightGram: line.pricing.weightGram,
        unitPrice: line.pricing.unitPrice,
        lineTotal: line.lineTotal,
      })),
    );

    await db
      .update(products)
      .set({ stock: sql`greatest(${products.stock} - 1, 0)`, soldCount: sql`${products.soldCount} + 1` })
      .where(
        inArray(
          products.id,
          cart.lines.map((l) => l.product.id),
        ),
      );

    if (walletUsed > 0 && user) {
      await db
        .update(users)
        .set({ walletBalance: sql`${users.walletBalance} - ${walletUsed}` })
        .where(eq(users.id, user.id));
      await db.insert(walletTransactions).values({
        userId: user.id,
        amount: -walletUsed,
        type: "purchase",
        title: `پرداخت سفارش ${code}`,
        description: "استفاده از موجودی کیف پول",
        orderId: order.id,
      });
    }

    await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
  } catch {
    return { ok: false, message: "ثبت سفارش با خطا مواجه شد. لطفاً دوباره تلاش کنید." };
  }

  revalidatePath("/cart");
  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath("/account/wallet");
  redirect(`/orders/${code}?placed=1`);
}

export async function finalizeOrderAction(data: FormData): Promise<ActionState> {
  const code = str(data, "code");
  const found = await getOrderByCode(code);
  if (!found) return { ok: false, message: "سفارش یافت نشد." };
  const { order, items } = found;
  if (order.status === "delivered" || order.status === "cancelled") {
    return { ok: false, message: "این سفارش قبلاً نهایی شده است." };
  }

  let delta = 0;
  const updated = items.map((item) => {
    const drift = 1 + (Math.random() * 0.1 - 0.05);
    const finalWeight = Math.max(100, Math.round(item.estimatedWeightGram * drift));
    const newTotal = Math.round((item.unitPrice * finalWeight) / 1000) * item.quantity;
    delta += newTotal - item.lineTotal;
    return { item, finalWeight, newTotal };
  });

  const newSubtotal = updated.reduce((sum, u) => sum + u.newTotal, 0);
  const newTotal = newSubtotal + order.shippingCost;

  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    for (const u of updated) {
      const memItem = store.orderItems.find((i) => i.id === u.item.id);
      if (memItem) {
        memItem.finalWeightGram = u.finalWeight;
        memItem.lineTotal = u.newTotal;
      }
    }
    const memOrder = store.orders.find((o) => o.id === order.id);
    if (memOrder) {
      memOrder.subtotal = newSubtotal;
      memOrder.total = newTotal;
      memOrder.weightDelta = delta;
      memOrder.status = "delivered";
      memOrder.deliveredAt = new Date();
    }
    if (delta !== 0 && order.userId) {
      const memUser = store.users.find((u) => u.id === order.userId);
      if (memUser) memUser.walletBalance -= delta;
      store.walletTransactions.unshift({
        id: store.nextTxId++,
        userId: order.userId,
        amount: -delta,
        type: "weight_adjustment",
        title: `تسویه اختلاف وزن سفارش ${order.code}`,
        description:
          delta > 0
            ? "وزن نهایی پس از پلمب بیشتر از تخمین بود و مبلغ از کیف پول کسر شد."
            : "وزن نهایی کمتر از تخمین بود و مابه‌التفاوت به کیف پول برگشت داده شد.",
        orderId: order.id,
        createdAt: new Date(),
      });
    }
    revalidatePath(`/orders/${order.code}`);
    revalidatePath("/account/wallet");
    revalidatePath("/account/orders");
    return {
      ok: true,
      message: "توزین نهایی انجام شد و مابه‌التفاوت در کیف پول ثبت شد.",
      code: order.code,
    };
  }

  try {
    for (const u of updated) {
      await db
        .update(orderItems)
        .set({ finalWeightGram: u.finalWeight, lineTotal: u.newTotal })
        .where(eq(orderItems.id, u.item.id));
    }
    await db
      .update(orders)
      .set({
        subtotal: newSubtotal,
        total: newTotal,
        weightDelta: delta,
        status: "delivered",
        deliveredAt: new Date(),
      })
      .where(eq(orders.id, order.id));

    if (delta !== 0 && order.userId) {
      await db
        .update(users)
        .set({ walletBalance: sql`${users.walletBalance} - ${delta}` })
        .where(eq(users.id, order.userId));
      await db.insert(walletTransactions).values({
        userId: order.userId,
        amount: -delta,
        type: "weight_adjustment",
        title: `تسویه اختلاف وزن سفارش ${order.code}`,
        description:
          delta > 0
            ? "وزن نهایی پس از پلمب بیشتر از تخمین بود و مبلغ از کیف پول کسر شد."
            : "وزن نهایی کمتر از تخمین بود و مابه‌التفاوت به کیف پول برگشت داده شد.",
        orderId: order.id,
      });
    }
  } catch {
    return { ok: false, message: "خطا در نهایی‌سازی سفارش." };
  }

  revalidatePath(`/orders/${order.code}`);
  revalidatePath("/account/wallet");
  revalidatePath("/account/orders");
  return {
    ok: true,
    message: "توزین نهایی انجام شد و مابه‌التفاوت در کیف پول ثبت شد.",
    code: order.code,
  };
}

export async function topUpWalletAction(data: FormData): Promise<ActionState> {
  const userId = await getCurrentUserId();
  if (!userId) return { ok: false, message: "ابتدا وارد حساب شوید." };
  const amount = Number(data.get("amount"));
  if (!Number.isFinite(amount) || amount < 50000) {
    return { ok: false, message: "حداقل مبلغ شارژ ۵۰٫۰۰۰ تومان است." };
  }
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const memUser = store.users.find((u) => u.id === userId);
    if (memUser) memUser.walletBalance += amount;
    store.walletTransactions.unshift({
      id: store.nextTxId++,
      userId,
      amount,
      type: "topup",
      title: "شارژ کیف پول",
      description: "پرداخت آنلاین (نمایشی)",
      orderId: null,
      createdAt: new Date(),
    });
    revalidatePath("/account/wallet");
    return { ok: true, message: "کیف پول شارژ شد." };
  }
  try {
    await db
      .update(users)
      .set({ walletBalance: sql`${users.walletBalance} + ${amount}` })
      .where(eq(users.id, userId));
    await db.insert(walletTransactions).values({
      userId,
      amount,
      type: "topup",
      title: "شارژ کیف پول",
      description: "پرداخت آنلاین (نمایشی)",
    });
    revalidatePath("/account/wallet");
    return { ok: true, message: "کیف پول شارژ شد." };
  } catch {
    return { ok: false, message: "خطا در شارژ کیف پول." };
  }
}

export async function subscribeNewsletterAction(data: FormData): Promise<ActionState> {
  const email = str(data, "email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "ایمیل معتبر نیست." };
  }
  if (!isDatabaseConfigured()) {
    getMemoryStore().newsletterEmails.add(email);
    return { ok: true, message: "عضویت شما در خبرنامه لوتکا ثبت شد." };
  }
  try {
    await db.insert(newsletterSubscribers).values({ email }).onConflictDoNothing();
    return { ok: true, message: "عضویت شما در خبرنامه لوتکا ثبت شد." };
  } catch {
    return { ok: false, message: "خطا در ثبت عضویت." };
  }
}

export async function contactMessageAction(data: FormData): Promise<ActionState> {
  const name = str(data, "name");
  const phone = str(data, "phone").replace(/\D/g, "");
  const subject = str(data, "subject") || "پیام از فرم تماس";
  const message = str(data, "message");
  if (name.length < 2) return { ok: false, message: "نام خود را وارد کنید." };
  if (phone.length < 10) return { ok: false, message: "شماره تماس معتبر نیست." };
  if (message.length < 10) return { ok: false, message: "متن پیام کوتاه است." };
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    store.contactMessages.push({
      id: store.nextMessageId++,
      name,
      phone,
      subject,
      message,
      createdAt: new Date(),
    });
    return { ok: true, message: "پیام شما ثبت شد. کارشناسان لوتکا تماس می‌گیرند." };
  }
  try {
    await db.insert(contactMessages).values({ name, phone, subject, message });
    return { ok: true, message: "پیام شما ثبت شد. کارشناسان لوتکا تماس می‌گیرند." };
  } catch {
    return { ok: false, message: "خطا در ارسال پیام." };
  }
}

export async function quickAddValidation(productId: number, variantId: number | null): Promise<ActionState> {
  if (!isDatabaseConfigured()) {
    const rows = getMemoryStore().variants.filter((v) => v.productId === productId);
    if (variantId && !rows.some((v) => v.id === variantId)) {
      return { ok: false, message: "گزینه انتخابی نامعتبر است." };
    }
    return { ok: true, message: "" };
  }
  const rows = await db.select().from(productVariants).where(eq(productVariants.productId, productId));
  if (variantId && !rows.some((v) => v.id === variantId)) {
    return { ok: false, message: "گزینه انتخابی نامعتبر است." };
  }
  return { ok: true, message: "" };
}
