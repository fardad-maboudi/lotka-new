"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeCartItemAction, updateCartQuantityAction } from "@/app/actions";
import { money, toFa, toman, weight } from "@/lib/format";
import { useCart } from "./cart-provider";

export type CartLineView = {
  itemId: number;
  slug: string;
  name: string;
  image: string;
  variantLabel: string;
  quantity: number;
  weightGram: number;
  unitPrice: number;
  gross: number;
  lineTotal: number;
  discount: number;
  isVariableWeight: boolean;
  stock: number;
  barcode: string;
};

export function CartLines({ lines }: { lines: CartLineView[] }) {
  const router = useRouter();
  const { refresh, notify } = useCart();
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  function update(itemId: number, quantity: number) {
    setPendingId(itemId);
    const data = new FormData();
    data.set("itemId", String(itemId));
    data.set("quantity", String(quantity));
    startTransition(async () => {
      await updateCartQuantityAction(data);
      await refresh();
      router.refresh();
      setPendingId(null);
    });
  }

  function remove(itemId: number) {
    setPendingId(itemId);
    const data = new FormData();
    data.set("itemId", String(itemId));
    startTransition(async () => {
      const result = await removeCartItemAction(data);
      notify(result.message, result.ok);
      await refresh();
      router.refresh();
      setPendingId(null);
    });
  }

  return (
    <div className="space-y-4">
      {lines.map((line) => {
        const busy = pendingId === line.itemId;
        return (
          <div
            key={line.itemId}
            className={`flex flex-col gap-4 rounded-3xl border border-navy-800/10 bg-white p-4 transition sm:flex-row ${
              busy ? "opacity-60" : ""
            }`}
          >
            <Link href={`/products/${line.slug}`} className="relative shrink-0 overflow-hidden rounded-2xl">
              <img src={line.image} alt={line.name} className="size-24 object-cover sm:size-28" />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/products/${line.slug}`} className="text-sm font-extrabold text-navy-900 hover:text-ocean-700">
                    {line.name}
                  </Link>
                  {line.variantLabel ? (
                    <div className="mt-1 text-[11px] font-bold text-navy-800/55">{line.variantLabel}</div>
                  ) : null}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    <span className="rounded-lg bg-seafoam-50 px-2 py-1 text-ocean-700">{weight(line.weightGram)}</span>
                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-navy-800/60">
                      {money(line.unitPrice)} / کیلوگرم
                    </span>
                    {line.isVariableWeight ? (
                      <span className="rounded-lg bg-sand-50 px-2 py-1 text-amber-700">وزن متغیر</span>
                    ) : null}
                  </div>
                  <div className="mt-1.5 text-[10px] tracking-wide text-navy-800/35" dir="ltr">
                    {line.barcode}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => remove(line.itemId)}
                  className="shrink-0 rounded-xl px-2 py-1 text-[11px] font-bold text-navy-800/45 transition hover:bg-rose-50 hover:text-coral-600"
                >
                  🗑 حذف
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 rounded-2xl border border-navy-800/12 px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => update(line.itemId, line.quantity - 1)}
                    className="grid size-8 place-items-center rounded-xl bg-seafoam-50 font-extrabold text-ocean-700 transition hover:bg-seafoam-100"
                    aria-label="کاهش"
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center text-sm font-extrabold text-navy-900">{toFa(line.quantity)}</span>
                  <button
                    type="button"
                    onClick={() => update(line.itemId, Math.min(20, line.quantity + 1))}
                    className="grid size-8 place-items-center rounded-xl bg-seafoam-50 font-extrabold text-ocean-700 transition hover:bg-seafoam-100"
                    aria-label="افزایش"
                  >
                    +
                  </button>
                </div>

                <div className="text-end">
                  {line.discount > 0 ? (
                    <div className="text-[11px] text-navy-800/45 line-through">{toman(line.gross * line.quantity)}</div>
                  ) : null}
                  <div className="text-base font-extrabold text-navy-900">{toman(line.lineTotal)}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
