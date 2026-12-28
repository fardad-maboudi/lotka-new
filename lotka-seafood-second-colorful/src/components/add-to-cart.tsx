"use client";

import { useMemo, useState, useTransition } from "react";
import { addToCartAction } from "@/app/actions";
import { money, toFa, weight } from "@/lib/format";
import { useCart } from "./cart-provider";

export type VariantOption = {
  id: number;
  group: string;
  label: string;
  priceDelta: number;
  weightGram: number | null;
  note: string;
};

export type AddToCartProduct = {
  id: number;
  slug: string;
  name: string;
  pricePerUnit: number;
  weightGram: number;
  discountPercent: number;
  unit: string;
  isVariableWeight: boolean;
  stock: number;
};

export function AddToCartPanel({
  product,
  variants,
}: {
  product: AddToCartProduct;
  variants: VariantOption[];
}) {
  const { refresh, notify } = useCart();

  const groups = useMemo(() => {
    const map = new Map<string, VariantOption[]>();
    variants.forEach((v) => {
      const list = map.get(v.group) ?? [];
      list.push(v);
      map.set(v.group, list);
    });
    return [...map.entries()];
  }, [variants]);

  const [selected, setSelected] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    groups.forEach(([, options]) => {
      if (options[0]) initial[options[0].group] = options[0].id;
    });
    return initial;
  });
  const [quantity, setQuantity] = useState(1);
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);

  const chosen = variants.filter((v) => selected[v.group] === v.id);
  const priceDelta = chosen.reduce((sum, v) => sum + v.priceDelta, 0);
  const overrideWeight = chosen.find((v) => v.weightGram != null)?.weightGram ?? null;
  const effWeight = overrideWeight ?? product.weightGram;
  const gross = Math.round(((product.pricePerUnit + priceDelta) * effWeight) / 1000);
  const discount = Math.round((gross * product.discountPercent) / 100);
  const total = gross - discount;
  const unitPrice = Math.round((product.pricePerUnit + priceDelta) * (1 - product.discountPercent / 100));

  function handleAdd() {
    const data = new FormData();
    data.set("productId", String(product.id));
    const primary = chosen[0];
    if (primary) data.set("variantId", String(primary.id));
    data.set("quantity", String(quantity));
    startTransition(async () => {
      const result = await addToCartAction(data);
      notify(result.message, result.ok);
      if (result.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
        await refresh();
      }
    });
  }

  return (
    <div className="rounded-3xl border border-navy-800/10 bg-white p-5 shadow-[0_10px_40px_-30px_rgba(6,42,69,0.5)]">
      <div className="mb-5 flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          {product.discountPercent > 0 ? (
            <div className="text-xs text-navy-800/50 line-through">{money(gross)} تومان</div>
          ) : null}
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-navy-900">{money(total * quantity)}</span>
            <span className="text-xs font-bold text-navy-800/60">تومان</span>
          </div>
          <div className="mt-1 text-[11px] text-navy-800/55">
            مبلغ کل برای {toFa(quantity)} × {weight(effWeight)}
          </div>
        </div>
        <div className="rounded-2xl bg-seafoam-50 px-4 py-2 text-[11px] font-bold leading-5 text-ocean-700">
          <div>وزن بسته: {weight(effWeight)}</div>
          <div>قیمت واحد: {money(unitPrice)} تومان / {product.unit === "کیلوگرم" ? "کیلوگرم" : "واحد"}</div>
        </div>
      </div>

      {groups.map(([group, options]) => (
        <div key={group} className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold text-navy-900">{group}</span>
            {options.find((o) => o.id === selected[group])?.note ? (
              <span className="text-[11px] text-navy-800/50">
                {options.find((o) => o.id === selected[group])?.note}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => {
              const active = selected[group] === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelected((prev) => ({ ...prev, [group]: option.id }))}
                  className={`rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                    active
                      ? "border-aqua-500 bg-seafoam-50 text-ocean-700 shadow-[0_6px_18px_-12px_rgba(20,184,166,0.9)]"
                      : "border-navy-800/12 bg-white text-navy-800/70 hover:border-aqua-400"
                  }`}
                >
                  {option.label}
                  {option.priceDelta ? (
                    <span className={`ms-1 text-[10px] ${active ? "text-coral-600" : "text-navy-800/45"}`}>
                      +{money(option.priceDelta)}
                    </span>
                  ) : null}
                  {option.weightGram && option.weightGram !== product.weightGram ? (
                    <span className="ms-1 text-[10px] text-navy-800/45">({weight(option.weightGram)})</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex flex-col gap-3 border-t border-navy-800/8 pt-5 sm:flex-row">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-navy-800/12 bg-white px-3 py-2">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="grid size-9 place-items-center rounded-xl bg-seafoam-50 text-lg font-extrabold text-ocean-700 transition hover:bg-seafoam-100"
            aria-label="کاهش"
          >
            −
          </button>
          <span className="min-w-10 text-center text-base font-extrabold text-navy-900">{toFa(quantity)}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            className="grid size-9 place-items-center rounded-xl bg-seafoam-50 text-lg font-extrabold text-ocean-700 transition hover:bg-seafoam-100"
            aria-label="افزایش"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={pending || product.stock <= 0}
          className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold text-white transition active:scale-[0.98] disabled:opacity-50 ${
            added ? "bg-aqua-600" : "bg-navy-800 hover:bg-ocean-600"
          }`}
        >
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              در حال افزودن…
            </>
          ) : added ? (
            "✓ به سبد خرید اضافه شد"
          ) : product.stock > 0 ? (
            "افزودن به سبد خرید"
          ) : (
            "موجودی تمام شده"
          )}
        </button>
      </div>

      {product.isVariableWeight ? (
        <p className="mt-4 rounded-2xl bg-sand-50 px-4 py-3 text-[11px] leading-6 text-amber-800">
          ⚖️ وزن این محصول تخمینی است؛ پس از پلمب و توزین نهایی، مابه‌التفاوت تا ۵ درصد به‌صورت خودکار در
          کیف پول شما تسویه می‌شود.
        </p>
      ) : null}
    </div>
  );
}
