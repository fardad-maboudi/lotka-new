"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Minus, Plus, ShoppingBag, Zap, ShieldCheck, Scale, Barcode, Snowflake, Info } from "lucide-react";
import { useCart } from "@/components/cart-context";
import type { VariantOption } from "@/lib/data";
import {
  calcPackagePrice,
  calcUnitPricePerKg,
  formatNumber,
  formatPrice,
  formatWeight,
  toFa,
} from "@/lib/shop";

export function ProductPurchase({
  product,
  options,
}: {
  product: {
    id: number;
    slug: string;
    name: string;
    imageUrl: string;
    pricePerKg: number;
    discountPercent: number;
    nominalWeightGrams: number;
    variableWeight: boolean;
    barcode: string;
    stock: string;
    processing: string;
    productType: string;
    sizeClass: string;
  };
  options: VariantOption[];
}) {
  const { addItem } = useCart();
  const groups = useMemo(() => {
    const map = new Map<string, VariantOption[]>();
    options.forEach((o) => map.set(o.group, [...(map.get(o.group) ?? []), o]));
    return [...map.entries()];
  }, [options]);

  const [selected, setSelected] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    groups.forEach(([group, list]) => {
      const def = list.find((o) => o.isDefault) ?? list[0];
      init[group] = def.id;
    });
    return init;
  });
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const chosen = groups.map(([group]) => options.find((o) => o.id === selected[group])!).filter(Boolean);
  const delta = chosen.reduce((sum, o) => sum + o.delta, 0);
  const weightOpt = chosen.find((o) => o.weightGrams);
  const grams = weightOpt?.weightGrams ?? product.nominalWeightGrams;
  const unitPrice = calcPackagePrice(product.pricePerKg, delta, grams, product.discountPercent);
  const originalUnit = calcPackagePrice(product.pricePerKg, delta, grams, 0);
  const perKg = calcUnitPricePerKg(product.pricePerKg, delta, product.discountPercent);
  const outOfStock = product.stock === "unavailable";

  function add(goToCart: boolean) {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
      variantIds: chosen.map((c) => c.id),
      variantLabel: chosen.map((c) => c.label).join(" · ") + ` · ${formatWeight(grams)}`,
      unitPrice,
      grams,
      quantity: qty,
    });
    if (goToCart) {
      window.location.href = "/cart";
      return;
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  }

  return (
    <div className="flex flex-col gap-7">
      {groups.map(([group, list]) => (
        <fieldset key={group}>
          <legend className="mb-3 text-sm font-black text-navy">
            {group}
            {group === "وزن بسته" && <span className="ms-2 text-xs font-medium text-navy/50">(وزن بسته‌بندی شده)</span>}
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {list.map((opt) => {
              const active = selected[group] === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`relative cursor-pointer select-none rounded-2xl border px-4 py-2.5 text-sm font-semibold transition duration-300 ${
                    active
                      ? "border-navy bg-navy text-white shadow-[0_12px_24px_-14px_rgba(10,37,64,0.8)]"
                      : "border-navy/10 bg-white text-navy hover:-translate-y-0.5 hover:border-turq"
                  }`}
                >
                  <input
                    type="radio"
                    className="sr-only"
                    name={`group-${group}`}
                    checked={active}
                    onChange={() => setSelected((s) => ({ ...s, [group]: opt.id }))}
                  />
                  {opt.label}
                  {opt.delta !== 0 && (
                    <span className={`ms-2 text-[11px] ${active ? "text-turq-soft" : "text-navy/50"}`}>
                      {opt.delta > 0 ? "+" : "−"}
                      {formatNumber(Math.abs(opt.delta))} ت/کیلو
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="grid gap-4 rounded-3xl bg-white p-5 ring-1 ring-navy/5 sm:grid-cols-2">
        <div>
          <div className="text-xs font-semibold text-navy/50">قیمت هر بسته</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-black text-navy">{formatPrice(unitPrice)}</span>
            {product.discountPercent > 0 && (
              <span className="text-sm text-navy/40 line-through">{formatNumber(originalUnit)}</span>
            )}
          </div>
          <div className="mt-2 text-xs text-navy/60">
            قیمت هر کیلو: <span className="font-bold text-navy">{formatNumber(perKg)} تومان</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 text-xs text-navy/65">
          <span className="inline-flex items-center gap-2"><Scale className="h-4 w-4 text-ocean" /> وزن خالص بسته: <b className="text-navy">{formatWeight(grams)}</b></span>
          <span className="inline-flex items-center gap-2"><Barcode className="h-4 w-4 text-ocean" /> بارکد: <b className="font-mono text-navy" dir="ltr">{product.barcode}</b></span>
          <span className="inline-flex items-center gap-2"><Snowflake className="h-4 w-4 text-ocean" /> نگهداری: زیر ۴ درجه یا فریزر ۱۸-</span>
        </div>
        {product.variableWeight && (
          <p className="sm:col-span-2 flex gap-2 rounded-2xl bg-sand p-3 text-xs leading-6 text-navy/80">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            این کالا وزن متغیر دارد. پس از توزین نهایی بسته، اگر وزن واقعی کمتر یا بیشتر از وزن اعلام‌شده باشد، مابه‌التفاوت به‌صورت خودکار از کیف پول شما کسر یا به آن اضافه می‌شود.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex h-14 items-center justify-between gap-4 rounded-full bg-white px-2 ring-1 ring-navy/10 sm:w-44">
          <button
            type="button"
            aria-label="کاهش تعداد"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid h-10 w-10 place-items-center rounded-full bg-foam text-navy transition hover:bg-turq-soft active:scale-90"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-8 text-center text-lg font-black">{toFa(qty)}</span>
          <button
            type="button"
            aria-label="افزایش تعداد"
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            className="grid h-10 w-10 place-items-center rounded-full bg-foam text-navy transition hover:bg-turq-soft active:scale-90"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => add(false)}
          disabled={outOfStock}
          className={`btn-primary h-14 flex-1 text-base ${justAdded ? "!bg-ocean" : ""}`}
        >
          <ShoppingBag className="h-5 w-5" />
          {justAdded ? "به سبد خرید اضافه شد ✓" : outOfStock ? "ناموجود" : `افزودن به سبد · ${formatPrice(unitPrice * qty)}`}
        </button>
      </div>
      <button
        type="button"
        onClick={() => add(true)}
        disabled={outOfStock}
        className="btn-accent h-12 w-full sm:w-auto sm:self-start"
      >
        <Zap className="h-4 w-4" /> خرید سریع
      </button>

      <ul className="grid gap-3 text-xs text-navy/70 sm:grid-cols-3">
        <li className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 ring-1 ring-navy/5"><ShieldCheck className="h-4 w-4 text-ocean" /> تضمین تازگی و بازگشت وجه</li>
        <li className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 ring-1 ring-navy/5"><Snowflake className="h-4 w-4 text-ocean" /> بسته‌بندی وکیوم با یخ طبیعی</li>
        <li className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 ring-1 ring-navy/5"><Scale className="h-4 w-4 text-ocean" /> توزین دقیق با ترازوی تأییدشده</li>
      </ul>

      <p className="text-xs text-navy/50">
        نوع: {product.productType} · پردازش: {product.processing} · سایز: {product.sizeClass}.{" "}
        <Link href="/shipping-policy" className="font-bold text-ocean underline-offset-4 hover:underline">
          شرایط ارسال و توزین
        </Link>
      </p>
    </div>
  );
}
