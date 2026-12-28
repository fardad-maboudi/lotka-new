import Link from "next/link";
import { Suspense } from "react";
import { Search, X } from "lucide-react";
import { getAllProducts, getCategories, filterProducts, type ProductFilters } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { ActiveFilterChips, ProductFilters as FilterPanel, SortSelect } from "@/components/product-filters";
import { EmptyState, PageHero } from "@/components/ui";
import { pexels, toFa } from "@/lib/shop";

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

  const clearQueryParams = new URLSearchParams();
  if (filters.category) clearQueryParams.set("category", filters.category);
  if (filters.price) clearQueryParams.set("price", filters.price);
  if (filters.type) clearQueryParams.set("type", filters.type);
  if (filters.weight) clearQueryParams.set("weight", filters.weight);
  if (filters.size) clearQueryParams.set("size", filters.size);
  if (filters.processing) clearQueryParams.set("processing", filters.processing);
  if (filters.offer) clearQueryParams.set("offer", "1");
  if (filters.sort && filters.sort !== "popular") clearQueryParams.set("sort", filters.sort);
  const clearQueryHref = clearQueryParams.toString() ? `/products?${clearQueryParams.toString()}` : "/products";

  const categoryItems = categories.map((c) => ({ slug: c.slug, name: c.name }));

  return (
    <main>
      <PageHero
        eyebrow={activeCategory ? "دسته‌بندی" : "فروشگاه"}
        title={activeCategory ? activeCategory.name : "همه‌ی محصولات"}
        description={activeCategory?.description ?? "کالاهای تازه‌ی لوتکا با قیمت هر کیلو، وزن خالص و بارکد روی برچسب."}
        image={activeCategory?.imageUrl ?? pexels(4370906, 1600, 800)}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "محصولات", href: "/products" },
          ...(activeCategory ? [{ label: activeCategory.name }] : []),
        ]}
      />

      <div className="container-lotka relative z-10 mt-2 grid gap-4 pb-6 sm:mt-3 sm:gap-6 sm:pb-8 lg:grid-cols-12 lg:pb-10">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <Suspense fallback={<div className="card hidden h-96 animate-pulse lg:block" />}>
              <FilterPanel categories={categoryItems} counts={{ total: list.length }} />
            </Suspense>
          </div>
        </aside>

        <section className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-9">
          <div className="card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
            <form action="/products" method="get" role="search" className="relative flex-1 sm:max-w-md">
              {filters.category && <input type="hidden" name="category" value={filters.category} />}
              {filters.price && <input type="hidden" name="price" value={filters.price} />}
              {filters.type && <input type="hidden" name="type" value={filters.type} />}
              {filters.weight && <input type="hidden" name="weight" value={filters.weight} />}
              {filters.size && <input type="hidden" name="size" value={filters.size} />}
              {filters.processing && <input type="hidden" name="processing" value={filters.processing} />}
              {filters.offer && <input type="hidden" name="offer" value="1" />}
              {filters.sort && filters.sort !== "popular" && <input type="hidden" name="sort" value={filters.sort} />}
              <Search aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/40" />
              <input
                name="q"
                type="search"
                enterKeyHint="search"
                defaultValue={filters.q ?? ""}
                placeholder="جستجو در این فهرست..."
                aria-label="جستجو در فهرست محصولات"
                className="input h-11 rounded-full ps-10 pe-10 text-base sm:text-sm"
              />
              {filters.q && (
                <Link
                  href={clearQueryHref}
                  aria-label="پاک کردن جستجو"
                  className="absolute end-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-navy/45 transition-colors hover:bg-foam hover:text-navy"
                >
                  <X className="h-4 w-4" />
                </Link>
              )}
            </form>

            <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end sm:gap-4">
              <span className="shrink-0 whitespace-nowrap rounded-full bg-foam px-3 py-1.5 text-xs font-bold text-navy/65">
                {toFa(list.length)} کالا
              </span>
              <span aria-hidden="true" className="hidden h-5 w-px bg-navy/10 sm:block" />
              <Suspense fallback={null}>
                <SortSelect value={filters.sort ?? "popular"} />
              </Suspense>
            </div>
          </div>

          <Suspense fallback={null}>
            <ActiveFilterChips categories={categoryItems} />
          </Suspense>

          {list.length === 0 ? (
            <EmptyState
              title="محصولی با این فیلترها پیدا نشد"
              description="فیلترها را کمتر کنید یا عبارت دیگری جستجو کنید. می‌توانید همه‌ی فیلترها را پاک کنید."
              action={<Link href="/products" className="btn-primary">نمایش همه‌ی محصولات</Link>}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-3">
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
