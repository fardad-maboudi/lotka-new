"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Check, Scale, Barcode } from "lucide-react";
import { useCart } from "@/components/cart-context";
import { Badge, Stars } from "@/components/ui";
import type { ProductCard as ProductCardData } from "@/lib/data";
import { formatNumber, formatWeight, toFa } from "@/lib/shop";

export function ProductCard({ product, index = 0 }: { product: ProductCardData; index?: number }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock === "unavailable";

  function quickAdd() {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
      variantIds: product.defaultVariantIds,
      variantLabel: `${product.defaultVariantLabel} · ${formatWeight(product.nominalWeightGrams)}`,
      unitPrice: product.price,
      grams: product.nominalWeightGrams,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <article
      className="group card relative flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:shadow-lift"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <Link href={`/products/${product.slug}`} className="img-zoom-parent relative block aspect-[4/3] overflow-hidden bg-turq-soft">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="img-zoom h-full w-full object-cover"
        />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-1.5 sm:inset-x-3 sm:top-3">
          <div className="flex flex-col gap-1 sm:gap-1.5">
            {product.isOffer && product.discountPercent > 0 && (
              <Badge tone="coral">٪{toFa(product.discountPercent)} تخفیف</Badge>
            )}
            {product.isDaily && <Badge tone="turq">ورود امروز</Badge>}
          </div>
          {product.stock === "limited" && <Badge tone="white">محدود</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-ocean sm:text-[11px]">
          <span className="truncate">{product.categoryName}</span>
          <span className="hidden items-center gap-1 text-navy/50 sm:inline-flex">
            <Barcode className="h-3.5 w-3.5" />
            {toFa(product.barcode.slice(-6))}
          </span>
        </div>

        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.4rem] text-[13px] font-black leading-snug text-navy transition-colors group-hover:text-ocean sm:min-h-[2.75rem] sm:text-base">
            {product.name}
          </h3>
        </Link>

        <div className="flex flex-wrap items-center gap-1 text-[10px] text-navy/60 sm:gap-2 sm:text-xs">
          <span className="rounded-full bg-foam px-2 py-0.5 sm:px-2.5 sm:py-1">{product.processing}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-foam px-2 py-0.5 sm:px-2.5 sm:py-1">
            <Scale className="h-3 w-3 shrink-0" /> {formatWeight(product.nominalWeightGrams)}
          </span>
        </div>

        <Stars value={product.rating} />

        <div className="mt-auto flex items-end justify-between gap-1.5 border-t border-navy/5 pt-2.5 sm:gap-3 sm:pt-4">
          <div className="min-w-0">
            {product.discountPercent > 0 && (
              <div className="text-[10px] text-navy/40 line-through sm:text-xs">{formatNumber(product.originalPrice)}</div>
            )}
            <div className="whitespace-nowrap text-[13px] font-black text-navy sm:text-lg">
              {formatNumber(product.price)}{" "}
              <span className="text-[10px] font-bold text-navy/60 sm:text-xs">تومان</span>
            </div>
            <div className="truncate text-[10px] text-navy/50 sm:text-[11px]">
              هر کیلو {formatNumber(product.unitPricePerKg)} ت
              {product.variableWeight && <span className="hidden sm:inline"> · وزن نهایی پس از توزین</span>}
            </div>
          </div>

          <button
            type="button"
            onClick={quickAdd}
            disabled={outOfStock}
            aria-label={`افزودن ${product.name} به سبد`}
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.94] sm:h-11 sm:w-11 ${
              added
                ? "bg-ocean text-white"
                : "bg-navy text-white hover:-translate-y-0.5 hover:bg-turq hover:text-navy hover:shadow-[0_10px_20px_-8px_rgba(43,196,201,0.9)]"
            } disabled:opacity-40`}
          >
            {added ? <Check className="h-4 w-4 sm:h-5 sm:w-5" /> : <Plus className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>
    </article>
  );
}
