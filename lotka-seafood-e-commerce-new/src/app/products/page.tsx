import { Suspense } from "react";
import { getAllProducts, getCategories, filterProducts, type ProductFilters } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { ProductFilters as FilterPanel, SortSelect } from "@/components/product-filters";
import { EmptyState, PageHero } from "@/components/ui";
import { toFa } from "@/lib/shop";

export const dynamic = "force-dynamic";

export const metadata = { title: "محصولات" };

type SP = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filters: ProductFilters = {
    q: one(sp.q),
    category: one(sp.category),
    price: one(sp.price),
    type: one(sp.type),
    weight: one(sp.weight),
    size: one(sp.size),
    processing: one(sp.processing),
    sort: one(sp.sort) ?? "popular",
    offer: one(sp.offer) === "1",
  };

  const [all, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const list = filterProducts(all, filters);
  const activeCategory = categories.find((c) => c.slug === filters.category);

  return (
    <main>
      <PageHero
        eyebrow={activeCategory ? "دسته‌بندی" : "فروشگاه"}
        title={activeCategory ? activeCategory.name : "همه‌ی محصولات"}
        description={activeCategory?.description ?? "کالاهای تازه‌ی لوتکا با قیمت هر کیلو، وزن خالص و بارکد روی برچسب."}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "محصولات", href: "/products" },
          ...(activeCategory ? [{ label: activeCategory.name }] : []),
        ]}
      />

      <div className="container-lotka -mt-6 grid gap-8 pb-24 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-28">
            <Suspense fallback={<div className="card h-96 animate-pulse" />}>
              <FilterPanel categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} counts={{ total: list.length }} />
            </Suspense>
          </div>
        </aside>

        <section className="space-y-6 lg:col-span-9">
          <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <form action="/products" method="get" role="search" className="relative flex-1 sm:max-w-sm">
              {filters.category && <input type="hidden" name="category" value={filters.category} />}
              <input name="q" defaultValue={filters.q ?? ""} placeholder="جستجو در این فهرست..." className="input h-11 rounded-full ps-4 pe-4" />
            </form>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="text-sm text-navy/60">{toFa(list.length)} کالا</span>
              <Suspense fallback={null}>
                <SortSelect value={filters.sort ?? "popular"} />
              </Suspense>
            </div>
          </div>

          {list.length === 0 ? (
            <EmptyState
              title="محصولی با این فیلترها پیدا نشد"
              description="فیلترها را کمتر کنید یا عبارت دیگری جستجو کنید. می‌توانید همه‌ی فیلترها را پاک کنید."
              action={<a href="/products" className="btn-primary">نمایش همه‌ی محصولات</a>}
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
              {list.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
