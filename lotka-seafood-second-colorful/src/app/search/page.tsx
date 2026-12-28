import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { Breadcrumbs, EmptyState } from "@/components/ui";
import { toFa } from "@/lib/format";
import { filterProducts, getCatalog } from "@/lib/queries";
import { toCardData } from "@/lib/view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "جستجو" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const catalog = await getCatalog();
  const results = query ? filterProducts(catalog, { q: query }) : [];
  const suggestions = ["سالمون", "میگو", "خاویار", "فیله مرغ", "استیک", "دودی"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs items={[{ label: "جستجو" }]} />

      <div className="mb-8 rounded-[2rem] border border-navy-800/10 bg-white p-6">
        <h1 className="text-xl font-extrabold text-navy-900 md:text-2xl">
          {query ? `نتایج جستجو برای «${query}»` : "جستجو در محصولات لوتکا"}
        </h1>
        <p className="mt-2 text-[13px] text-navy-800/60">
          {query
            ? `${toFa(results.length)} محصول مطابق عبارت شما پیدا شد.`
            : "عبارت مورد نظر خود را در نوار جستجوی بالای صفحه وارد کنید."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <Link
              key={suggestion}
              href={`/search?q=${encodeURIComponent(suggestion)}`}
              className="rounded-2xl border border-navy-800/12 bg-slate-50 px-4 py-2 text-xs font-bold text-navy-800/70 transition hover:border-aqua-400 hover:text-ocean-700"
            >
              {suggestion}
            </Link>
          ))}
        </div>
      </div>

      {query && results.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="نتیجه‌ای پیدا نشد"
          description="عبارت دیگری را امتحان کنید یا از دسته‌بندی‌ها شروع کنید."
          action={{ href: "/categories", label: "مرور دسته‌بندی‌ها" }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((product, index) => (
            <ProductCard
              key={product.id}
              compact
              product={toCardData(
                product,
                catalog.categoryById.get(product.categoryId),
                catalog.variantsByProduct.get(product.id)?.[0],
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
