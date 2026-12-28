"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { PRICE_RANGES, PRODUCT_TYPE_OPTIONS, PROCESSING_OPTIONS, SIZE_OPTIONS, SORT_OPTIONS, WEIGHT_OPTIONS } from "@/lib/shop";

type Category = { slug: string; name: string };

export function ProductFilters({
  categories,
  showCategory = true,
  counts,
}: {
  categories: Category[];
  showCategory?: boolean;
  counts?: { total: number };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  function reset() {
    const next = new URLSearchParams();
    const q = params.get("q");
    if (q) next.set("q", q);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  const hasFilters = ["category", "price", "type", "weight", "size", "processing", "offer"].some((k) => params.get(k));

  const selectClass = "input h-11 appearance-none rounded-2xl select-arrow";

  return (
    <div className={`card p-5 transition ${pending ? "opacity-70" : ""}`}>
      <div className="mb-5 flex items-center justify-between">
        <h3 className="inline-flex items-center gap-2 font-black">
          <SlidersHorizontal className="h-4 w-4 text-ocean" /> فیلترها
          {counts && <span className="text-xs font-semibold text-navy/50">({counts.total} کالا)</span>}
        </h3>
        {hasFilters && (
          <button onClick={reset} className="inline-flex items-center gap-1 text-xs font-bold text-coral transition hover:opacity-80">
            <X className="h-3.5 w-3.5" /> پاک کردن
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {showCategory && (
          <label className="grid gap-2 text-xs font-bold text-navy/70">
            دسته‌بندی
            <select className={selectClass} value={params.get("category") ?? ""} onChange={(e) => update("category", e.target.value)}>
              <option value="">همه‌ی دسته‌ها</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </label>
        )}
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          نوع محصول
          <select className={selectClass} value={params.get("type") ?? ""} onChange={(e) => update("type", e.target.value)}>
            <option value="">همه‌ی انواع</option>
            {PRODUCT_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          محدوده‌ی قیمت
          <select className={selectClass} value={params.get("price") ?? ""} onChange={(e) => update("price", e.target.value)}>
            <option value="">همه‌ی قیمت‌ها</option>
            {PRICE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          وزن بسته
          <select className={selectClass} value={params.get("weight") ?? ""} onChange={(e) => update("weight", e.target.value)}>
            <option value="">همه‌ی وزن‌ها</option>
            {WEIGHT_OPTIONS.map((w) => (
              <option key={w.value} value={w.value}>{w.label}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          سایز
          <select className={selectClass} value={params.get("size") ?? ""} onChange={(e) => update("size", e.target.value)}>
            <option value="">همه‌ی سایزها</option>
            {SIZE_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          نوع پردازش
          <select className={selectClass} value={params.get("processing") ?? ""} onChange={(e) => update("processing", e.target.value)}>
            <option value="">همه‌ی پردازش‌ها</option>
            {PROCESSING_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-foam px-4 py-3 text-sm font-bold text-navy">
          فقط تخفیف‌دارها
          <input
            type="checkbox"
            className="peer sr-only"
            checked={params.get("offer") === "1"}
            onChange={(e) => update("offer", e.target.checked ? "1" : "")}
          />
          <span className="relative h-6 w-11 rounded-full bg-navy/15 transition peer-checked:bg-coral after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:translate-x-[-20px] rtl:peer-checked:after:translate-x-[-20px]" />
        </label>
      </div>
    </div>
  );
}

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <label className="inline-flex items-center gap-2 text-xs font-bold text-navy/70">
      مرتب‌سازی
      <select
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          next.set("sort", e.target.value);
          router.replace(`${pathname}?${next.toString()}`, { scroll: false });
        }}
        className="input h-11 w-auto rounded-full ps-4 pe-4 text-xs font-semibold"
      >
        {SORT_OPTIONS.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>
    </label>
  );
}
