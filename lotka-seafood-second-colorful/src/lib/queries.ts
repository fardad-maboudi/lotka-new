import { and, asc, desc, eq } from "drizzle-orm";
import { cache } from "react";
import { db, isDatabaseConfigured } from "@/db";
import {
  cartItems,
  categories,
  faqs,
  orderItems,
  orders,
  productVariants,
  products,
  shippingZones,
  testimonials,
  users,
  walletTransactions,
  addresses,
} from "@/db/schema";
import type { Category, Order, OrderItem, Product, ProductVariant, ShippingZone } from "@/db/schema";
import { ensureSeed } from "./seed";
import { pricing, type Pricing } from "./pricing";
import { getCurrentUserId } from "./session";
import { getMemoryStore } from "./memory-store";

export type Catalog = {
  products: Product[];
  variants: ProductVariant[];
  categories: Category[];
  variantsByProduct: Map<number, ProductVariant[]>;
  categoryBySlug: Map<string, Category>;
  categoryById: Map<number, Category>;
};

export const getCatalog = cache(async (): Promise<Catalog> => {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const variantsByProduct = new Map<number, ProductVariant[]>();
    for (const variant of store.variants) {
      const list = variantsByProduct.get(variant.productId) ?? [];
      list.push(variant);
      variantsByProduct.set(variant.productId, list);
    }
    return {
      products: store.products,
      variants: store.variants,
      categories: store.categories,
      variantsByProduct,
      categoryBySlug: new Map(store.categories.map((c) => [c.slug, c])),
      categoryById: new Map(store.categories.map((c) => [c.id, c])),
    };
  }
  try {
    await ensureSeed();
    const [productRows, variantRows, categoryRows] = await Promise.all([
      db.select().from(products).orderBy(asc(products.id)),
      db.select().from(productVariants).orderBy(asc(productVariants.sortOrder)),
      db.select().from(categories).orderBy(asc(categories.sortOrder)),
    ]);
    const variantsByProduct = new Map<number, ProductVariant[]>();
    for (const variant of variantRows) {
      const list = variantsByProduct.get(variant.productId) ?? [];
      list.push(variant);
      variantsByProduct.set(variant.productId, list);
    }
    return {
      products: productRows,
      variants: variantRows,
      categories: categoryRows,
      variantsByProduct,
      categoryBySlug: new Map(categoryRows.map((c) => [c.slug, c])),
      categoryById: new Map(categoryRows.map((c) => [c.id, c])),
    };
  } catch (error) {
    console.error("[lotka] catalog query failed:", error);
    return {
      products: [],
      variants: [],
      categories: [],
      variantsByProduct: new Map(),
      categoryBySlug: new Map(),
      categoryById: new Map(),
    };
  }
});

export type ProductFilters = {
  category?: string;
  q?: string;
  min?: number;
  max?: number;
  sort?: string;
  tags?: string[];
  weight?: string;
  onlyDiscount?: boolean;
};

export const SORT_OPTIONS = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "discount", label: "بیشترین تخفیف" },
  { value: "rating", label: "بهترین امتیاز" },
];

export const WEIGHT_RANGES = [
  { value: "sub-500", label: "کمتر از ۵۰۰ گرم", test: (g: number) => g < 500 },
  { value: "500-1000", label: "۵۰۰ گرم تا ۱ کیلوگرم", test: (g: number) => g >= 500 && g < 1000 },
  { value: "1000-1500", label: "۱ تا ۱٫۵ کیلوگرم", test: (g: number) => g >= 1000 && g < 1500 },
  { value: "1500-plus", label: "بیش از ۱٫۵ کیلوگرم", test: (g: number) => g >= 1500 },
];

export function defaultVariant(cat: Catalog, product: Product): ProductVariant | null {
  return cat.variantsByProduct.get(product.id)?.[0] ?? null;
}

export function priceOf(cat: Catalog, product: Product, variant?: ProductVariant | null): Pricing {
  return pricing(product, variant ?? defaultVariant(cat, product));
}

export function filterProducts(cat: Catalog, filters: ProductFilters): Product[] {
  const q = filters.q?.trim();
  const category = filters.category ? cat.categoryBySlug.get(filters.category) : undefined;
  const tagSet = filters.tags?.filter(Boolean) ?? [];

  const result = cat.products.filter((product) => {
    if (category && product.categoryId !== category.id) return false;
    if (q) {
      const haystack = `${product.name} ${product.nameEn} ${product.shortDesc} ${product.tags.join(" ")} ${product.origin}`;
      if (!haystack.toLowerCase().includes(q.toLowerCase())) return false;
    }
    if (tagSet.length) {
      const has = tagSet.every((tag) => product.tags.includes(tag));
      if (!has) return false;
    }
    if (filters.onlyDiscount && product.discountPercent <= 0) return false;
    if (filters.weight) {
      const range = WEIGHT_RANGES.find((r) => r.value === filters.weight);
      if (range && !range.test(product.weightGram)) return false;
    }
    const total = priceOf(cat, product).total;
    if (typeof filters.min === "number" && total < filters.min) return false;
    if (typeof filters.max === "number" && total > filters.max) return false;
    return true;
  });

  const sort = filters.sort ?? "popular";
  const sorted = [...result];
  sorted.sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return priceOf(cat, a).total - priceOf(cat, b).total;
      case "price-desc":
        return priceOf(cat, b).total - priceOf(cat, a).total;
      case "discount":
        return b.discountPercent - a.discountPercent;
      case "rating":
        return b.rating - a.rating;
      case "newest":
        return Number(b.isNew) - Number(a.isNew) || b.id - a.id;
      default:
        return b.soldCount - a.soldCount;
    }
  });
  return sorted;
}

export const getProductBySlug = cache(async (slug: string) => {
  const cat = await getCatalog();
  const product = cat.products.find((p) => p.slug === slug) ?? null;
  if (!product) return null;
  return {
    product,
    category: cat.categoryById.get(product.categoryId) ?? null,
    variants: cat.variantsByProduct.get(product.id) ?? [],
    related: cat.products
      .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 4),
  };
});

export const getZones = cache(async (): Promise<ShippingZone[]> => {
  if (!isDatabaseConfigured()) {
    return getMemoryStore().zones;
  }
  try {
    await ensureSeed();
    return await db.select().from(shippingZones).orderBy(asc(shippingZones.id));
  } catch {
    return [];
  }
});

export const getTestimonials = cache(async () => {
  if (!isDatabaseConfigured()) {
    return getMemoryStore().testimonials;
  }
  try {
    await ensureSeed();
    return await db.select().from(testimonials).orderBy(asc(testimonials.sortOrder));
  } catch {
    return [];
  }
});

export const getFaqs = cache(async () => {
  if (!isDatabaseConfigured()) {
    return getMemoryStore().faqs;
  }
  try {
    await ensureSeed();
    return await db.select().from(faqs).orderBy(asc(faqs.sortOrder));
  } catch {
    return [];
  }
});

export type CartLine = {
  itemId: number;
  quantity: number;
  product: Product;
  variant: ProductVariant | null;
  pricing: Pricing;
  lineTotal: number;
  image: string;
};

export type CartSummary = {
  lines: CartLine[];
  itemsCount: number;
  subtotal: number;
  discountTotal: number;
  weightGram: number;
};

export function emptyCart(): CartSummary {
  return { lines: [], itemsCount: 0, subtotal: 0, discountTotal: 0, weightGram: 0 };
}

export const getCart = cache(async (sessionId: string | null): Promise<CartSummary> => {
  if (!sessionId) return emptyCart();
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const lines: CartLine[] = [];
    for (const item of store.cartItems) {
      if (item.sessionId !== sessionId) continue;
      const product = store.products.find((p) => p.id === item.productId);
      if (!product) continue;
      const variant = item.variantId
        ? (store.variants.find((v) => v.id === item.variantId) ?? null)
        : null;
      const p = pricing(product, variant);
      lines.push({
        itemId: item.id,
        quantity: item.quantity,
        product,
        variant,
        pricing: p,
        lineTotal: p.total * item.quantity,
        image: product.images[0] ?? "",
      });
    }
    return {
      lines,
      itemsCount: lines.reduce((sum, l) => sum + l.quantity, 0),
      subtotal: lines.reduce((sum, l) => sum + l.lineTotal, 0),
      discountTotal: lines.reduce((sum, l) => sum + l.pricing.discount * l.quantity, 0),
      weightGram: lines.reduce((sum, l) => sum + l.pricing.weightGram * l.quantity, 0),
    };
  }
  try {
    const rows = await db
      .select({ item: cartItems, product: products, variant: productVariants })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .leftJoin(productVariants, eq(cartItems.variantId, productVariants.id))
      .where(eq(cartItems.sessionId, sessionId))
      .orderBy(asc(cartItems.id));

    const lines: CartLine[] = rows.map(({ item, product, variant }) => {
      const p = pricing(product, variant);
      return {
        itemId: item.id,
        quantity: item.quantity,
        product,
        variant,
        pricing: p,
        lineTotal: p.total * item.quantity,
        image: product.images[0] ?? "",
      };
    });

    return {
      lines,
      itemsCount: lines.reduce((sum, l) => sum + l.quantity, 0),
      subtotal: lines.reduce((sum, l) => sum + l.lineTotal, 0),
      discountTotal: lines.reduce((sum, l) => sum + l.pricing.discount * l.quantity, 0),
      weightGram: lines.reduce((sum, l) => sum + l.pricing.weightGram * l.quantity, 0),
    };
  } catch {
    return emptyCart();
  }
});

export type UserRow = typeof users.$inferSelect;

export const getCurrentUser = cache(async (): Promise<UserRow | null> => {
  if (!isDatabaseConfigured()) {
    const id = await getCurrentUserId();
    if (!id) return null;
    return getMemoryStore().users.find((u) => u.id === id) ?? null;
  }
  try {
    const id = await getCurrentUserId();
    if (!id) return null;
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return rows[0] ?? null;
  } catch {
    return null;
  }
});

export async function getUserOrders(userId: number) {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    return store.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.id - a.id)
      .map((order) => ({
        order,
        items: store.orderItems.filter((i) => i.orderId === order.id),
      }));
  }
  try {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.id));
    if (rows.length === 0) return [] as { order: Order; items: OrderItem[] }[];
    const items = await db.select().from(orderItems).orderBy(asc(orderItems.id));
    return rows.map((order) => ({
      order,
      items: items.filter((i) => i.orderId === order.id),
    }));
  } catch {
    return [] as { order: Order; items: OrderItem[] }[];
  }
}

export async function getOrderByCode(code: string) {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const order = store.orders.find((o) => o.code === code.toUpperCase());
    if (!order) return null;
    return { order, items: store.orderItems.filter((i) => i.orderId === order.id) };
  }
  try {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.code, code.toUpperCase()))
      .limit(1);
    const order = rows[0];
    if (!order) return null;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    return { order, items };
  } catch {
    return null;
  }
}

export async function getWalletTransactions(userId: number) {
  if (!isDatabaseConfigured()) {
    return getMemoryStore()
      .walletTransactions.filter((t) => t.userId === userId)
      .sort((a, b) => b.id - a.id);
  }
  try {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.id));
  } catch {
    return [];
  }
}

export async function getUserAddresses(userId: number) {
  if (!isDatabaseConfigured()) {
    return [];
  }
  try {
    return await db
      .select()
      .from(addresses)
      .where(and(eq(addresses.userId, userId)))
      .orderBy(desc(addresses.isDefault));
  } catch {
    return [];
  }
}
