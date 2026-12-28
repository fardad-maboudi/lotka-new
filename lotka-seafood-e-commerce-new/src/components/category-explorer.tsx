"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpDown, Search } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { SelectMenu } from "@/components/select-menu";
import type { ProductCard as ProductData } from "@/lib/data";
import { formatPrice, toFa } from "@/lib/shop";

export type CategoryInfo = {
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  productCount: number;
  startingPrice: number;
};

const SORTS = [
  { value: "order", label: "پیش‌فرض" },
  { value: "name", label: "نام (الفبا)" },
  { value: "count", label: "بیشترین کالا" },
  { value: "price-asc", label: "ارزان‌ترین شروع قیمت" },
  { value: "price-desc", label: "گران‌ترین شروع قیمت" },
];

export function CategoryExplorer({ categories, featured }: { categories: CategoryInfo[]; featured: ProductData[] }) {
  const [active, setActive] = useState<string>("all");
  const [sort, setSort] = useState("order");
  const [q, setQ] = useState("");

  const visible = useMemo(() => {
    const list = categories.filter((c) => {
      if (active !== "all" && c.slug !== active) return false;
      if (q.trim() && !`${c.name} ${c.description}`.includes(q.trim())) return false;
      return true;
    });
    const sorted = [...list];
    switch (sort) {
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name, "fa"));
        break;
      case "count":
        sorted.sort((a, b) => b.productCount - a.productCount);
        break;
      case "price-asc":
        sorted.sort((a, b) => a.startingPrice - b.startingPrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.startingPrice - a.startingPrice);
        break;
    }
    return sorted;
  }, [categories, active, sort, q]);

  const featuredList = featured.filter((p) => active === "all" || p.categorySlug === active).slice(0, 4);

  return (
    <div className="space-y-10 sm:space-y-14">
      <div className="card relative z-20 flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {[{ slug: "all", name: "همه" }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))].map((c) => (
            <button
              key={c.slug}
              onClick={() => setActive(c.slug)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition duration-300 ${
                active === c.slug ? "bg-navy text-white shadow-lg" : "bg-foam text-navy/70 hover:-translate-y-0.5 hover:bg-turq-soft hover:text-ocean"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در دسته‌ها..." className="input h-11 w-full rounded-full pe-11 ps-4 sm:w-60" />
          </div>
          <SelectMenu
            ariaLabel="مرتب‌سازی دسته‌بندی‌ها"
            value={sort}
            onChange={setSort}
            options={SORTS}
            variant="pill"
            align="end"
            leadingIcon={<ArrowUpDown className="h-3.5 w-3.5" />}
            className="w-full sm:w-auto [&>button]:w-full sm:[&>button]:w-auto sm:[&>button]:min-w-[180px]"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-center text-navy/60">دسته‌بندی‌ای با این مشخصات پیدا نشد.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((c, i) => (
            <Reveal key={c.slug} delay={i * 70}>
              <Link href={`/products?category=${c.slug}`} className="group card block h-full overflow-hidden transition duration-500 hover:-translate-y-2 hover:shadow-lift">
                <div className="img-zoom-parent relative aspect-[16/10] overflow-hidden">
                  <img src={c.imageUrl} alt={c.name} className="img-zoom h-full w-full object-cover" />
                  <span className="absolute start-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-navy backdrop-blur">
                    {toFa(c.productCount)} کالا
                  </span>
                </div>
                <div className="space-y-3 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-black">{c.name}</h3>
                    <ArrowLeft className="h-5 w-5 text-ocean transition group-hover:-translate-x-1" />
                  </div>
                  <p className="text-sm leading-7 text-navy/65">{c.description}</p>
                  <p className="text-xs font-bold text-ocean">از {formatPrice(c.startingPrice)} (هر بسته)</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}

      {featuredList.length > 0 && (
        <section>
          <h2 className="mb-6 text-2xl font-black">محصولات ویژه {active !== "all" ? `- ${categories.find((c) => c.slug === active)?.name}` : ""}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredList.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
