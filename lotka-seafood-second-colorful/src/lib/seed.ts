import { sql } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import {
  categories,
  faqs,
  productVariants,
  products,
  shippingZones,
  testimonials,
  users,
  walletTransactions,
} from "@/db/schema";
import { seedCategories, seedFaqs, seedProducts, seedTestimonials, seedZones } from "./seed-data";

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  const existing = await db.select({ count: sql<number>`count(*)::int` }).from(products);
  if ((existing[0]?.count ?? 0) > 0) return;

  await db.transaction(async (tx) => {
    const insertedCategories = await tx
      .insert(categories)
      .values(seedCategories)
      .onConflictDoNothing()
      .returning({ id: categories.id, slug: categories.slug });

    const catBySlug = new Map(insertedCategories.map((c) => [c.slug, c.id]));

    let counter = 0;
    for (const p of seedProducts) {
      const categoryId = catBySlug.get(p.category);
      if (!categoryId) continue;
      const barcode = `6${String(200000000000 + counter * 137).slice(0, 12)}`;
      counter += 1;
      const [row] = await tx
        .insert(products)
        .values({
          slug: p.slug,
          name: p.name,
          nameEn: p.nameEn,
          categoryId,
          shortDesc: p.shortDesc,
          description: p.description,
          origin: p.origin,
          processing: p.processing,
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
        })
        .onConflictDoNothing()
        .returning({ id: products.id });

      if (!row) continue;
      if (p.variants.length) {
        await tx.insert(productVariants).values(
          p.variants.map((v, index) => ({
            productId: row.id,
            group: v.group,
            label: v.label,
            priceDelta: v.priceDelta ?? 0,
            weightGram: v.weightGram ?? null,
            note: v.note ?? "",
            sortOrder: index,
          })),
        );
      }
    }

    await tx.insert(shippingZones).values(seedZones).onConflictDoNothing();
    await tx.insert(testimonials).values(seedTestimonials).onConflictDoNothing();
    await tx.insert(faqs).values(seedFaqs).onConflictDoNothing();

    const [demoUser] = await tx
      .insert(users)
      .values({
        name: "مشتری نمونه لوتکا",
        phone: "09120000000",
        email: "demo@lotka.ir",
        walletBalance: 286500,
      })
      .onConflictDoNothing()
      .returning({ id: users.id });

    if (demoUser) {
      await tx.insert(walletTransactions).values([
        {
          userId: demoUser.id,
          amount: 300000,
          type: "topup",
          title: "شارژ کیف پول",
          description: "شارژ آزمایشی کیف پول",
        },
        {
          userId: demoUser.id,
          amount: -13500,
          type: "weight_adjustment",
          title: "تسویه اختلاف وزن سفارش LTK-10241",
          description: "۴۵ گرم کمتر از وزن تخمینی در قزل‌آلای رنگین‌کمان",
        },
      ]);
    }
  });
}

export function ensureSeed(): Promise<void> {
  if (!isDatabaseConfigured()) return Promise.resolve();
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      console.error("[lotka] seed failed:", error);
      throw error;
    });
  }
  return seedPromise;
}
