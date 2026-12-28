"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { money, toFa } from "@/lib/format";

type CategoryOption = { slug: string; name: string; emoji: string; count: number };

export type FilterValues = {
  category: string;
  q: string;
  min: string;
  max: string;
  sort: string;
  tags: string[];
  weight: string;
  discount: boolean;
};

const SORT_OPTIONS = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "discount", label: "بیشترین تخفیف" },
  { value: "rating", label: "بهترین امتیاز" },
];

const WEIGHT_RANGES = [
  { value: "", label: "همه وزن‌ها" },
  { value: "sub-500", label: "کمتر از ۵۰۰ گرم" },
  { value: "500-1000", label: "۵۰۰ گرم تا ۱ کیلو" },
  { value: "1000-1500", label: "۱ تا ۱٫۵ کیلوگرم" },
  { value: "1500-plus", label: "بیش از ۱٫۵ کیلوگرم" },
];

export function FilterPanel({
  categories,
  tagOptions,
  values,
  resultCount,
}: {
  categories: CategoryOption[];
  tagOptions: string[];
  values: FilterValues;
  resultCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FilterValues>(values);

  function update<K extends keyof FilterValues>(key: K, value: FilterValues[K]) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  function apply(next?: Partial<FilterValues>) {
    const merged = { ...state, ...next };
    setState(merged);
    const params = new URLSearchParams();
    if (merged.category) params.set("category", merged.category);
    if (merged.q) params.set("q", merged.q);
    if (merged.min) params.set("min", merged.min);
    if (merged.max) params.set("max", merged.max);
    if (merged.sort && merged.sort !== "popular") params.set("sort", merged.sort);
    if (merged.weight) params.set("weight", merged.weight);
    if (merged.discount) params.set("discount", "1");
    merged.tags.forEach((tag) => params.append("tag", tag));
    router.push(`/products${params.toString() ? `?${params.toString()}` : ""}`);
    setOpen(false);
  }

  function toggleTag(tag: string) {
    const tags = state.tags.includes(tag) ? state.tags.filter((t) => t !== tag) : [...state.tags, tag];
    update("tags", tags);
  }

  function reset() {
    setState({ category: "", q: "", min: "", max: "", sort: "popular", tags: [], weight: "", discount: false });
    router.push("/products");
    setOpen(false);
  }

  const body = (
    <div className="space-y-7">
      <div>
        <label className="mb-2 block text-xs font-extrabold text-navy-900">جستجو</label>
        <div className="relative">
          <input
            value={state.q}
            onChange={(e) => update("q", e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") apply();
            }}
            placeholder="نام محصول…"
            className="w-full rounded-2xl border border-navy-800/12 bg-seafoam-50/50 px-4 py-2.5 pe-10 text-sm outline-none focus:border-aqua-500"
          />
          <button
            type="button"
            onClick={() => apply()}
            className="absolute inset-y-0 end-3 text-navy-800/40"
            aria-label="جستجو"
          >
            🔍
          </button>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-extrabold text-navy-900">دسته‌بندی</h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => apply({ category: "" })}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
              !state.category ? "bg-seafoam-50 text-ocean-700" : "text-navy-800/70 hover:bg-slate-50"
            }`}
          >
            همه محصولات
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => apply({ category: category.slug })}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                state.category === category.slug ? "bg-seafoam-50 text-ocean-700" : "text-navy-800/70 hover:bg-slate-50"
              }`}
            >
              <span className="flex items-center gap-2">
                <span>{category.emoji}</span>
                {category.name}
              </span>
              <span className="text-[11px] text-navy-800/40">{toFa(category.count)}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-extrabold text-navy-900">بازه قیمت (تومان)</h3>
        <div className="flex items-center gap-2">
          <input
            inputMode="numeric"
            value={state.min}
            onChange={(e) => update("min", e.target.value.replace(/\D/g, ""))}
            placeholder="از"
            className="w-full rounded-xl border border-navy-800/12 px-3 py-2 text-xs outline-none focus:border-aqua-500"
          />
          <span className="text-navy-800/30">—</span>
          <input
            inputMode="numeric"
            value={state.max}
            onChange={(e) => update("max", e.target.value.replace(/\D/g, ""))}
            placeholder="تا"
            className="w-full rounded-xl border border-navy-800/12 px-3 py-2 text-xs outline-none focus:border-aqua-500"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { label: "زیر ۵۰۰ هزار", min: "", max: "500000" },
            { label: "۵۰۰ تا ۱ میلیون", min: "500000", max: "1000000" },
            { label: "بالای ۱ میلیون", min: "1000000", max: "" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => apply({ min: preset.min, max: preset.max })}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-navy-800/70 transition hover:bg-seafoam-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-extrabold text-navy-900">وزن / اندازه</h3>
        <select
          value={state.weight}
          onChange={(e) => apply({ weight: e.target.value })}
          className="w-full rounded-2xl border border-navy-800/12 bg-white px-3 py-2.5 text-xs font-bold outline-none focus:border-aqua-500"
        >
          {WEIGHT_RANGES.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-extrabold text-navy-900">نوع فرآوری</h3>
        <div className="flex flex-wrap gap-2">
          {tagOptions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={`rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                state.tags.includes(tag)
                  ? "border-aqua-500 bg-seafoam-50 text-ocean-700"
                  : "border-navy-800/12 text-navy-800/60 hover:border-aqua-400"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-rose-50 px-4 py-3">
        <span className="text-xs font-extrabold text-coral-600">فقط محصولات تخفیف‌دار</span>
        <input
          type="checkbox"
          checked={state.discount}
          onChange={(e) => apply({ discount: e.target.checked })}
          className="size-4 accent-coral-500"
        />
      </label>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => apply()}
          className="flex-1 rounded-2xl bg-navy-800 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-ocean-600"
        >
          اعمال فیلتر
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-2xl border border-navy-800/12 px-4 py-3 text-xs font-bold text-navy-800/60 transition hover:border-coral-500 hover:text-coral-600"
        >
          حذف
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 rounded-2xl border border-navy-800/12 bg-white px-4 py-2.5 text-xs font-bold"
        >
          ⚙️ فیلترها
        </button>
        <select
          value={state.sort}
          onChange={(e) => apply({ sort: e.target.value })}
          className="rounded-2xl border border-navy-800/12 bg-white px-3 py-2.5 text-xs font-bold outline-none"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {open ? <div className="animate-rise mb-6 rounded-3xl border border-navy-800/10 bg-white p-5 lg:hidden">{body}</div> : null}

      <aside className="sticky top-32 hidden h-fit rounded-3xl border border-navy-800/10 bg-white p-5 lg:block">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy-900">فیلتر محصولات</h2>
          <span className="text-[11px] text-navy-800/45">{toFa(resultCount)} نتیجه</span>
        </div>
        {body}
      </aside>
    </>
  );
}

export function SortBar({ value, count }: { value: string; count: number }) {
  const router = useRouter();
  const [sort, setSort] = useState(value);
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-navy-800/10 bg-white px-5 py-3">
      <span className="text-xs font-bold text-navy-800/60">
        {toFa(count)} محصول — مرتب‌سازی بر اساس
      </span>
      <select
        value={sort}
        onChange={(e) => {
          setSort(e.target.value);
          const params = new URLSearchParams(window.location.search);
          params.set("sort", e.target.value);
          router.push(`/products?${params.toString()}`);
        }}
        className="rounded-2xl border border-navy-800/12 bg-white px-4 py-2 text-xs font-bold outline-none focus:border-aqua-500"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function PriceRangeLabel({ min, max }: { min: number; max: number }) {
  return (
    <span className="text-[11px] text-navy-800/50">
      {money(min)} — {money(max)} تومان
    </span>
  );
}
