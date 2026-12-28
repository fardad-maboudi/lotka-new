import type {
  Category,
  Order,
  OrderItem,
  Product,
  ProductVariant,
  ShippingZone,
  WalletTransaction,
} from "@/db/schema";
import { seedCategories, seedFaqs, seedProducts, seedTestimonials, seedZones } from "./seed-data";

export type MemoryUser = {
  id: number;
  name: string;
  phone: string;
  email: string;
  walletBalance: number;
  createdAt: Date;
};

export type MemoryCartItem = {
  id: number;
  sessionId: string;
  productId: number;
  variantId: number | null;
  quantity: number;
  createdAt: Date;
};

export type MemoryFaq = {
  id: number;
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
};

export type MemoryTestimonial = {
  id: number;
  name: string;
  city: string;
  rating: number;
  text: string;
  sortOrder: number;
};

export type MemoryStore = {
  categories: Category[];
  products: Product[];
  variants: ProductVariant[];
  zones: ShippingZone[];
  testimonials: MemoryTestimonial[];
  faqs: MemoryFaq[];
  users: MemoryUser[];
  walletTransactions: WalletTransaction[];
  cartItems: MemoryCartItem[];
  orders: Order[];
  orderItems: OrderItem[];
  newsletterEmails: Set<string>;
  contactMessages: { id: number; name: string; phone: string; subject: string; message: string; createdAt: Date }[];
  nextCartItemId: number;
  nextUserId: number;
  nextOrderId: number;
  nextOrderItemId: number;
  nextTxId: number;
  nextMessageId: number;
};

const globalForMemory = globalThis as typeof globalThis & {
  __lotkaColorfulMemoryStore?: MemoryStore;
};

export function getMemoryStore(): MemoryStore {
  if (globalForMemory.__lotkaColorfulMemoryStore) {
    return globalForMemory.__lotkaColorfulMemoryStore;
  }

  const now = new Date();
  const catRows: Category[] = seedCategories.map((c, idx) => ({
    id: idx + 1,
    slug: c.slug,
    name: c.name,
    tagline: c.tagline,
    description: c.description,
    image: c.image,
    emoji: c.emoji,
    sortOrder: c.sortOrder,
    isFeatured: true,
  }));
  const catBySlug = new Map(catRows.map((c) => [c.slug, c.id]));

  const prodRows: Product[] = [];
  const variantRows: ProductVariant[] = [];
  let prodId = 1;
  let varId = 1;

  seedProducts.forEach((p, counter) => {
    const categoryId = catBySlug.get(p.category);
    if (!categoryId) return;
    const id = prodId++;
    const barcode = `6${String(200000000000 + counter * 137).slice(0, 12)}`;
    prodRows.push({
      id,
      slug: p.slug,
      name: p.name,
      nameEn: p.nameEn,
      categoryId,
      shortDesc: p.shortDesc,
      description: p.description,
      origin: p.origin,
      processing: p.processing,
      storage: "یخچال ۰ تا ۴ درجه",
      unit: "کیلوگرم",
      pricePerUnit: p.pricePerUnit,
      weightGram: p.weightGram,
      isVariableWeight: p.isVariableWeight ?? true,
      discountPercent: p.discountPercent ?? 0,
      images: p.images,
      tags: p.tags,
      rating: p.rating ?? 46,
      reviewCount: p.reviewCount ?? 0,
      soldCount: p.soldCount ?? 0,
      stock: p.stock ?? 60,
      barcode,
      isFeatured: p.isFeatured ?? false,
      isNew: p.isNew ?? false,
      isDailyCatch: p.isDailyCatch ?? false,
      createdAt: now,
    });

    p.variants.forEach((v, index) => {
      variantRows.push({
        id: varId++,
        productId: id,
        group: v.group,
        label: v.label,
        priceDelta: v.priceDelta ?? 0,
        weightGram: v.weightGram ?? null,
        note: v.note ?? "",
        sortOrder: index,
      });
    });
  });

  const zoneRows: ShippingZone[] = seedZones.map((z, idx) => ({
    id: idx + 1,
    ...z,
  }));

  const testimonialRows: MemoryTestimonial[] = seedTestimonials.map((t, idx) => ({
    id: idx + 1,
    ...t,
  }));

  const faqRows: MemoryFaq[] = seedFaqs.map((f, idx) => ({
    id: idx + 1,
    ...f,
  }));

  const demoUser: MemoryUser = {
    id: 1,
    name: "مشتری نمونه لوتکا",
    phone: "09120000000",
    email: "demo@lotka.ir",
    walletBalance: 286500,
    createdAt: now,
  };

  const txRows: WalletTransaction[] = [
    {
      id: 1,
      userId: demoUser.id,
      amount: 300000,
      type: "topup",
      title: "شارژ کیف پول",
      description: "شارژ آزمایشی کیف پول",
      orderId: null,
      createdAt: now,
    },
    {
      id: 2,
      userId: demoUser.id,
      amount: -13500,
      type: "weight_adjustment",
      title: "تسویه اختلاف وزن سفارش LTK-10241",
      description: "۴۵ گرم کمتر از وزن تخمینی در قزل‌آلای رنگین‌کمان",
      orderId: null,
      createdAt: now,
    },
  ];

  globalForMemory.__lotkaColorfulMemoryStore = {
    categories: catRows,
    products: prodRows,
    variants: variantRows,
    zones: zoneRows,
    testimonials: testimonialRows,
    faqs: faqRows,
    users: [demoUser],
    walletTransactions: txRows,
    cartItems: [],
    orders: [],
    orderItems: [],
    newsletterEmails: new Set(),
    contactMessages: [],
    nextCartItemId: 1,
    nextUserId: 2,
    nextOrderId: 1,
    nextOrderItemId: 1,
    nextTxId: 3,
    nextMessageId: 1,
  };
  return globalForMemory.__lotkaColorfulMemoryStore;
}
