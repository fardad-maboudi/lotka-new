import Link from "next/link";
import type { Metadata } from "next";
import { FilterPanel, SortBar } from "@/components/filter-panel";
import { ProductCard } from "@/components/product-card";
import { Breadcrumbs, EmptyState, Reveal } from "@/components/ui";
import { toFa } from "@/lib/format";
import { filterProducts, getCatalog } from "@/lib/queries";
import { toCardData } from "@/lib/view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه محصولات",
  description: "خرید ماهی، میگو، ماهی دودی، مرغ، گوشت و خاویار با فیلتر قیمت، وزن و نوع فرآوری.",
};

type SearchParams = {
  category?: string;
  q?: string;
  min?: string;
  max?: string;
  sort?: string;
  weight?: string;
  tag?: string | string[];
  discount?: string;
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const catalog = await getCatalog();

  const tags = Array.isArray(params.tag) ? params.tag : params.tag ? [params.tag] : [];
  const filters = {
    category: params.category,
    q: params.q,
    min: params.min ? Number(params.min) : undefined,
    max: params.max ? Number(params.max) : undefined,
    sort: params.sort ?? "popular",
    weight: params.weight,
    tags,
    onlyDiscount: params.discount === "1",
  };

  const items = filterProducts(catalog, filters);
  const category = params.category ? catalog.categoryBySlug.get(params.category) : undefined;

  const tagCounts = new Map<string, number>();
  catalog.products.forEach((p) => p.tags.forEach((t) => tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1)));
  const tagOptions = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14)
    .map(([tag]) => tag);

  const categoryOptions = catalog.categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    emoji: c.emoji,
    count: catalog.products.filter((p) => p.categoryId === c.id).length,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs
        items={[{ href: "/categories", label: "دسته‌بندی‌ها" }, { label: category ? category.name : "همه محصولات" }]}
      />

      <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-navy-800/10 bg-white p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-navy-900 md:text-2xl">
            {category ? `${category.emoji} ${category.name}` : "همه محصولات لوتکا"}
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-7 text-navy-800/60">
            {category?.description ??
              "هر محصول با برچسب وزن، قیمت واحد و قیمت نهایی عرضه می‌شود. برای افزودن سریع، از دکمه «افزودن» روی کارت استفاده کنید."}
          </p>
        </div>
        {params.q ? (
          <div className="rounded-2xl bg-seafoam-50 px-4 py-3 text-xs font-bold text-ocean-700">
            نتایج جستجو برای «{params.q}»
          </div>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <FilterPanel
          categories={categoryOptions}
          tagOptions={tagOptions}
          resultCount={items.length}
          values={{
            category: params.category ?? "",
            q: params.q ?? "",
            min: params.min ?? "",
            max: params.max ?? "",
            sort: params.sort ?? "popular",
            tags,
            weight: params.weight ?? "",
            discount: params.discount === "1",
          }}
        />

        <div>
          <SortBar value={params.sort ?? "popular"} count={items.length} />

          {items.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="محصولی با این فیلترها پیدا نشد"
              description="فیلترها را ساده‌تر کنید یا عبارت دیگری را جستجو کنید."
              action={{ href: "/products", label: "حذف فیلترها" }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index, 8) * 50}>
                  <ProductCard
                    product={toCardData(
                      product,
                      catalog.categoryById.get(product.categoryId),
                      catalog.variantsByProduct.get(product.id)?.[0],
                    )}
                  />
                </Reveal>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-l from-navy-900 to-ocean-700 px-6 py-5 text-white">
            <p className="text-[13px] leading-7 text-white/75">
              {toFa(items.length)} محصول نمایش داده شده — بیش از {toFa(catalog.products.length)} محصول در فروشگاه لوتکا
            </p>
            <Link href="/categories" className="rounded-2xl bg-white px-5 py-2.5 text-xs font-extrabold text-navy-900">
              مرور دسته‌بندی‌ها
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
