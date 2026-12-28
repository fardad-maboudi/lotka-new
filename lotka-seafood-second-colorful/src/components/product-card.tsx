"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { addToCartAction } from "@/app/actions";
import { money, toFa, weight } from "@/lib/format";
import type { ProductCardData } from "@/lib/view";
import { useCart } from "./cart-provider";
import { Stars } from "./ui";

export function ProductCard({ product, compact = false }: { product: ProductCardData; compact?: boolean }) {
  const { refresh, notify } = useCart();
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);
  const second = product.images[1] ?? product.images[0];

  function handleAdd() {
    const data = new FormData();
    data.set("productId", String(product.id));
    if (product.defaultVariantId) data.set("variantId", String(product.defaultVariantId));
    data.set("quantity", "1");
    startTransition(async () => {
      const result = await addToCartAction(data);
      notify(result.message, result.ok);
      if (result.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 1800);
        await refresh();
      }
    });
  }

  return (
    <article className="card-lift group relative flex h-full flex-col overflow-hidden rounded-3xl border border-navy-800/10 bg-white">
      <Link href={`/products/${product.slug}`} className="relative block overflow-hidden">
        <div className={compact ? "aspect-[5/3]" : "aspect-[4/3]"}>
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition-all duration-700 group-hover:scale-[1.06] group-hover:opacity-0"
          />
          <img
            src={second}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-all duration-700 group-hover:scale-[1.06] group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/45 via-transparent to-transparent opacity-70" />
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {product.discountPercent > 0 ? (
            <span className="rounded-full bg-coral-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
              {toFa(product.discountPercent)}٪ تخفیف
            </span>
          ) : null}
          {product.isNew ? (
            <span className="rounded-full bg-aqua-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">جدید</span>
          ) : null}
          {product.isDailyCatch ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-ocean-700 shadow-sm">
              صید روز
            </span>
          ) : null}
        </div>

        {product.stock <= 0 ? (
          <div className="absolute inset-0 grid place-items-center bg-navy-950/55 text-sm font-bold text-white">
            موجود نیست
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-ocean-600">{product.categoryName}</span>
          <Stars rating={product.rating} />
        </div>

        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-1 text-[15px] font-extrabold text-navy-900 transition group-hover:text-ocean-700">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 min-h-9 text-xs leading-5 text-navy-800/60">{product.shortDesc}</p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-lg bg-seafoam-50 px-2 py-1 text-[11px] font-bold text-ocean-700">
            {weight(product.weightGram)}
          </span>
          {product.isVariableWeight ? (
            <span className="rounded-lg bg-sand-50 px-2 py-1 text-[11px] font-bold text-amber-700">وزن متغیر</span>
          ) : (
            <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">وزن دقیق</span>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-navy-800/8 pt-3">
          <div>
            {product.discountPercent > 0 ? (
              <div className="mb-0.5 text-[11px] text-navy-800/45 line-through">{money(product.gross)}</div>
            ) : null}
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-navy-900">{money(product.total)}</span>
              <span className="text-[11px] font-bold text-navy-800/60">تومان</span>
            </div>
            <div className="mt-0.5 text-[11px] text-navy-800/50">
              {money(product.unitPrice)} تومان / {product.unit === "کیلوگرم" ? "کیلوگرم" : "واحد"}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={pending || product.stock <= 0}
            className={`flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition active:scale-95 disabled:opacity-50 ${
              added ? "bg-aqua-600 text-white" : "bg-navy-800 text-white hover:bg-ocean-600"
            }`}
          >
            {pending ? (
              <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : added ? (
              "✓"
            ) : (
              "+"
            )}
            {added ? "افزوده شد" : "افزودن"}
          </button>
        </div>
      </div>
    </article>
  );
}
