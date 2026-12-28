"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ArrowUpDown, Flame, SlidersHorizontal, X } from "lucide-react";
import { SelectMenu } from "@/components/select-menu";
import {
  PRICE_RANGES,
  PRODUCT_TYPE_OPTIONS,
  PROCESSING_OPTIONS,
  SIZE_OPTIONS,
  SORT_OPTIONS,
  WEIGHT_OPTIONS,
  toFa,
} from "@/lib/shop";

type Category = { slug: string; name: string };

const FILTER_KEYS = ["category", "price", "type", "weight", "size", "processing", "offer"] as const;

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
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  function reset() {
    const next = new URLSearchParams();
    const q = params.get("q");
    const sort = params.get("sort");
    if (q) next.set("q", q);
    if (sort) next.set("sort", sort);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  const activeCount = FILTER_KEYS.filter((k) => Boolean(params.get(k))).length;
  const hasFilters = activeCount > 0;

  const categoryOptions = [
    { value: "", label: "همه‌ی دسته‌ها" },
    ...categories.map((c) => ({ value: c.slug, label: c.name })),
  ];
  const typeOptions = [
    { value: "", label: "همه‌ی انواع" },
    ...PRODUCT_TYPE_OPTIONS.map((t) => ({ value: t, label: t })),
  ];
  const priceOptions = [
    { value: "", label: "همه‌ی قیمت‌ها" },
    ...PRICE_RANGES.map((r) => ({ value: r.value, label: r.label })),
  ];
  const weightOptions = [
    { value: "", label: "همه‌ی وزن‌ها" },
    ...WEIGHT_OPTIONS.map((w) => ({ value: w.value, label: w.label })),
  ];
  const sizeOptions = [
    { value: "", label: "همه‌ی سایزها" },
    ...SIZE_OPTIONS.map((s) => ({ value: s, label: s })),
  ];
  const processingOptions = [
    { value: "", label: "همه‌ی پردازش‌ها" },
    ...PROCESSING_OPTIONS.map((p) => ({ value: p, label: p })),
  ];

  const fieldsContent = (
    <div className="grid gap-4">
      {showCategory && (
        <div className="grid gap-1.5">
          <span className="text-xs font-bold text-navy/70">دسته‌بندی</span>
          <SelectMenu
            ariaLabel="دسته‌بندی"
            value={params.get("category") ?? ""}
            onChange={(v) => update("category", v)}
            options={categoryOptions}
            highlightActive
          />
        </div>
      )}

      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-navy/70">نوع محصول</span>
        <SelectMenu
          ariaLabel="نوع محصول"
          value={params.get("type") ?? ""}
          onChange={(v) => update("type", v)}
          options={typeOptions}
          highlightActive
        />
      </div>

      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-navy/70">محدوده‌ی قیمت</span>
        <SelectMenu
          ariaLabel="محدوده‌ی قیمت"
          value={params.get("price") ?? ""}
          onChange={(v) => update("price", v)}
          options={priceOptions}
          highlightActive
        />
      </div>

      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-navy/70">وزن بسته</span>
        <SelectMenu
          ariaLabel="وزن بسته"
          value={params.get("weight") ?? ""}
          onChange={(v) => update("weight", v)}
          options={weightOptions}
          highlightActive
        />
      </div>

      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-navy/70">سایز</span>
        <SelectMenu
          ariaLabel="سایز"
          value={params.get("size") ?? ""}
          onChange={(v) => update("size", v)}
          options={sizeOptions}
          highlightActive
        />
      </div>

      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-navy/70">نوع پردازش</span>
        <SelectMenu
          ariaLabel="نوع پردازش"
          value={params.get("processing") ?? ""}
          onChange={(v) => update("processing", v)}
          options={processingOptions}
          highlightActive
        />
      </div>

      <label
        className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-bold transition-colors ${
          params.get("offer") === "1"
            ? "border-coral/40 bg-coral/10 text-navy"
            : "border-transparent bg-foam text-navy hover:bg-turq-soft/50"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <Flame className={`h-4 w-4 ${params.get("offer") === "1" ? "text-coral" : "text-navy/45"}`} />
          فقط تخفیف‌دارها
        </span>
        <input
          type="checkbox"
          className="peer sr-only"
          checked={params.get("offer") === "1"}
          onChange={(e) => update("offer", e.target.checked ? "1" : "")}
        />
        <span className="relative h-6 w-11 shrink-0 rounded-full bg-navy/15 transition-colors duration-150 peer-checked:bg-coral after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-150 after:ease-[cubic-bezier(0.23,1,0.32,1)] peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5" />
      </label>
    </div>
  );

  return (
    <>
      {/* Mobile filter trigger bar */}
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-full border px-4 text-sm font-bold shadow-sm transition-[transform,border-color,background-color] duration-150 active:scale-[0.98] ${
            hasFilters
              ? "border-turq bg-turq-soft/70 text-ocean"
              : "border-navy/10 bg-white text-navy"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4 text-ocean" />
          فیلترها
          {hasFilters && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ocean px-1.5 text-[11px] font-black text-white">
              {toFa(activeCount)}
            </span>
          )}
        </button>
        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full border border-coral/25 bg-white px-4 text-xs font-bold text-coral transition-[transform,background-color] duration-150 active:scale-[0.97] hover:bg-coral/5"
          >
            <X className="h-3.5 w-3.5" /> پاک کردن
          </button>
        )}
      </div>

      {/* Mobile bottom-sheet drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-navy/45 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="فیلترهای محصولات"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="animate-sheet-in flex max-h-[85dvh] w-full flex-col rounded-t-[2rem] bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-navy/8 px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-ocean" />
                <h3 className="text-base font-black text-navy">فیلترها</h3>
                {counts && (
                  <span className="rounded-full bg-foam px-2.5 py-0.5 text-xs font-bold text-navy/60">
                    {toFa(counts.total)} کالا
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="بستن فیلترها"
                className="grid h-10 w-10 place-items-center rounded-full bg-foam text-navy transition-[transform,background-color] duration-150 active:scale-[0.94] hover:bg-turq-soft"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className={`flex-1 overflow-y-auto overscroll-contain px-5 py-4 ${pending ? "opacity-75" : ""}`}>
              {fieldsContent}
            </div>

            <div className="flex items-center gap-2.5 border-t border-navy/8 bg-white px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {hasFilters && (
                <button
                  type="button"
                  onClick={reset}
                  className="btn-ghost shrink-0 !border-coral/25 !text-coral hover:!bg-coral/5"
                >
                  پاک کردن
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="btn-primary flex-1"
              >
                {counts ? `نمایش ${toFa(counts.total)} کالا` : "اعمال فیلترها"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sticky sidebar */}
      <div className={`card hidden p-5 transition-opacity duration-150 lg:block ${pending ? "opacity-75" : ""}`} aria-busy={pending}>
        <div className="mb-5 flex items-center justify-between gap-2 border-b border-navy/6 pb-4">
          <h3 className="inline-flex items-center gap-2 text-sm font-black text-navy">
            <SlidersHorizontal className="h-4 w-4 text-ocean" /> فیلترها
            {counts && (
              <span className="rounded-full bg-foam px-2 py-0.5 text-[11px] font-bold text-navy/60">
                {toFa(counts.total)} کالا
              </span>
            )}
          </h3>
          {hasFilters && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-coral transition-colors hover:bg-coral/10"
            >
              <X className="h-3.5 w-3.5" /> پاک کردن
            </button>
          )}
        </div>
        {fieldsContent}
      </div>
    </>
  );
}

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  return (
    <div className="inline-flex shrink-0 items-center gap-2">
      <span className="hidden whitespace-nowrap text-xs font-bold text-navy/60 sm:inline">مرتب‌سازی:</span>
      <SelectMenu
        ariaLabel="مرتب‌سازی محصولات"
        value={value}
        variant="pill"
        align="end"
        disabled={pending}
        leadingIcon={<ArrowUpDown className="h-3.5 w-3.5" />}
        options={SORT_OPTIONS.map((s) => ({ value: s.value, label: s.label }))}
        onChange={(nextValue) => {
          const next = new URLSearchParams(params.toString());
          next.set("sort", nextValue);
          startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
        }}
      />
    </div>
  );
}

export function ActiveFilterChips({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const chips: { key: string; label: string }[] = [];
  const q = params.get("q");
  if (q) chips.push({ key: "q", label: `جستجو: «${q}»` });

  const category = params.get("category");
  if (category) {
    const name = categories.find((c) => c.slug === category)?.name ?? category;
    chips.push({ key: "category", label: name });
  }
  const type = params.get("type");
  if (type) chips.push({ key: "type", label: type });

  const price = params.get("price");
  if (price) {
    const label = PRICE_RANGES.find((r) => r.value === price)?.label ?? price;
    chips.push({ key: "price", label });
  }
  const weight = params.get("weight");
  if (weight) {
    const label = WEIGHT_OPTIONS.find((w) => w.value === weight)?.label ?? weight;
    chips.push({ key: "weight", label });
  }
  const size = params.get("size");
  if (size) chips.push({ key: "size", label: `سایز: ${size}` });

  const processing = params.get("processing");
  if (processing) chips.push({ key: "processing", label: processing });

  if (params.get("offer") === "1") chips.push({ key: "offer", label: "فقط تخفیف‌دارها" });

  if (chips.length === 0) return null;

  function removeChip(key: string) {
    const next = new URLSearchParams(params.toString());
    next.delete(key);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  function clearAll() {
    const next = new URLSearchParams();
    const sort = params.get("sort");
    if (sort) next.set("sort", sort);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => removeChip(chip.key)}
          className="inline-flex items-center gap-1.5 rounded-full border border-turq/40 bg-turq-soft/70 px-3 py-1.5 text-xs font-bold text-ocean transition-[transform,background-color,border-color] duration-150 active:scale-[0.96] hover:border-ocean/40 hover:bg-turq-soft"
        >
          <span>{chip.label}</span>
          <X aria-hidden="true" className="h-3.5 w-3.5 opacity-75" />
        </button>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={clearAll}
          className="px-2 py-1 text-xs font-bold text-coral transition-colors hover:underline"
        >
          پاک کردن همه
        </button>
      )}
    </div>
  );
}
