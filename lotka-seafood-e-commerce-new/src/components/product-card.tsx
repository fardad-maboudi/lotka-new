"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Check, Scale, Barcode } from "lucide-react";
import { useCart } from "@/components/cart-context";
import { Badge, Stars } from "@/components/ui";
import type { ProductCard as ProductCardData } from "@/lib/data";
import { formatNumber, formatPrice, formatWeight, toFa } from "@/lib/shop";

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
      className="group card relative flex h-full flex-col overflow-hidden transition duration-500 hover:-translate-y-1.5 hover:shadow-lift"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <Link href={`/products/${product.slug}`} className="img-zoom-parent relative block aspect-[4/3] overflow-hidden bg-turq-soft">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="img-zoom h-full w-full object-cover"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between">
          <div className="flex flex-col gap-1.5">
            {product.isOffer && product.discountPercent > 0 && (
              <Badge tone="coral">٪{toFa(product.discountPercent)} تخفیف</Badge>
            )}
            {product.isDaily && <Badge tone="turq">ورود امروز</Badge>}
          </div>
          {product.stock === "limited" && <Badge tone="white">موجودی محدود</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-ocean">
          <span>{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 text-navy/50">
            <Barcode className="h-3.5 w-3.5" />
            {toFa(product.barcode.slice(-6))}
          </span>
        </div>

        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.75rem] text-base font-black leading-snug text-navy transition group-hover:text-ocean">
            {product.name}
          </h3>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs text-navy/60">
          <span className="rounded-full bg-foam px-2.5 py-1">{product.processing}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-foam px-2.5 py-1">
            <Scale className="h-3 w-3" /> {formatWeight(product.nominalWeightGrams)}
          </span>
        </div>

        <Stars value={product.rating} />

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-navy/5 pt-4">
          <div className="min-w-0">
            {product.discountPercent > 0 && (
              <div className="text-xs text-navy/40 line-through">{formatNumber(product.originalPrice)}</div>
            )}
            <div className="text-lg font-black text-navy">{formatPrice(product.price)}</div>
            <div className="text-[11px] text-navy/50">
              هر کیلو {formatNumber(product.unitPricePerKg)} ت
              {product.variableWeight && " · وزن نهایی پس از توزین"}
            </div>
          </div>

          <button
            type="button"
            onClick={quickAdd}
            disabled={outOfStock}
            aria-label={`افزودن ${product.name} به سبد`}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition duration-300 active:scale-90 ${
              added
                ? "bg-ocean text-white"
                : "bg-navy text-white hover:-translate-y-0.5 hover:bg-turq hover:text-navy hover:shadow-[0_10px_20px_-8px_rgba(43,196,201,0.9)]"
            } disabled:opacity-40`}
          >
            {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </article>
  );
}
