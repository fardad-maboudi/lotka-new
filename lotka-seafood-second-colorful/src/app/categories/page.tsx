import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { Breadcrumbs, Reveal, SectionHeading } from "@/components/ui";
import { toFa, weight } from "@/lib/format";
import { priceOf } from "@/lib/queries";
import { getCatalog } from "@/lib/queries";
import { toCardData } from "@/lib/view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دسته‌بندی محصولات",
  description: "دسته‌بندی‌های لوتکا: ماهی، میگو، ماهی دودی، مرغ، گوشت قرمز و خاویار.",
};

const sortOptions = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
];

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const params = await searchParams;
  const sort = params.sort ?? "popular";
  const catalog = await getCatalog();

  const enriched = catalog.categories.map((category) => {
    const items = catalog.products
      .filter((p) => p.categoryId === category.id)
      .sort((a, b) => {
        if (sort === "price-asc") return priceOf(catalog, a).total - priceOf(catalog, b).total;
        if (sort === "price-desc") return priceOf(catalog, b).total - priceOf(catalog, a).total;
        return b.soldCount - a.soldCount;
      });
    const min = items.length ? Math.min(...items.map((p) => priceOf(catalog, p).total)) : 0;
    return { category, items, min };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs items={[{ label: "دسته‌بندی‌ها" }]} />

      <div className="mb-10 overflow-hidden rounded-[2.5rem] bg-gradient-to-l from-navy-900 to-ocean-700 p-8 text-white md:p-12">
        <span className="rounded-full bg-white/15 px-4 py-1.5 text-[11px] font-bold">دسته‌بندی‌های لوتکا</span>
        <h1 className="mt-5 text-2xl font-black md:text-4xl">هر چیزی که برای یک وعده پروتئینی لازم دارید</h1>
        <p className="mt-4 max-w-2xl text-sm leading-8 text-white/70">
          شش دسته‌بندی اصلی، بیش از {toFa(catalog.products.length)} محصول با برش و وزن دلخواه. روی هر دسته
          کلیک کنید تا محصولات آن را با فیلترهای قیمت، وزن و نوع فرآوری ببینید.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {["زنجیره سرد", "توزین دقیق", "برچسب اطلاعات", "ارسال همان روز"].map((badge) => (
            <span key={badge} className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold">
              {badge}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <span className="text-xs font-bold text-navy-800/60">ترتیب بر اساس:</span>
        {sortOptions.map((option) => (
          <Link
            key={option.value}
            href={`/categories?sort=${option.value}`}
            className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
              sort === option.value
                ? "bg-navy-800 text-white"
                : "border border-navy-800/12 bg-white text-navy-800/70 hover:border-aqua-400"
            }`}
          >
            {option.label}
          </Link>
        ))}
      </div>

      <div className="space-y-16">
        {enriched.map(({ category, items, min }) => (
          <section key={category.id} id={category.slug}>
            <div className="mb-6 grid gap-6 lg:grid-cols-[1.1fr_1.4fr] lg:items-center">
              <Reveal>
                <Link
                  href={`/products?category=${category.slug}`}
                  className="card-lift group relative block overflow-hidden rounded-[2rem]"
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    className="aspect-[16/10] size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                    <div>
                      <div className="flex items-center gap-2 text-lg font-extrabold">
                        <span>{category.emoji}</span>
                        {category.name}
                      </div>
                      <div className="mt-1 text-[11px] text-white/70">{category.tagline}</div>
                    </div>
                    <span className="rounded-full bg-white/20 px-3 py-1.5 text-[11px] font-bold backdrop-blur">
                      {toFa(items.length)} محصول
                    </span>
                  </div>
                </Link>
              </Reveal>

              <div>
                <SectionHeading
                  title={category.name}
                  description={category.description}
                  action={{ href: `/products?category=${category.slug}`, label: "مشاهده محصولات" }}
                />
                <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-navy-800/10 bg-white px-5 py-4">
                  <div>
                    <div className="text-[11px] text-navy-800/50">شروع قیمت از</div>
                    <div className="mt-0.5 text-sm font-extrabold text-navy-900">
                      {toFa(new Intl.NumberFormat("en-US").format(min))} تومان
                    </div>
                  </div>
                  <span className="h-8 w-px bg-navy-800/10" />
                  <div>
                    <div className="text-[11px] text-navy-800/50">بازه وزن</div>
                    <div className="mt-0.5 text-sm font-extrabold text-navy-900">
                      {weight(Math.min(...items.map((p) => p.weightGram), 1000))} تا{" "}
                      {weight(Math.max(...items.map((p) => p.weightGram), 500))}
                    </div>
                  </div>
                  <span className="h-8 w-px bg-navy-800/10" />
                  <div className="flex flex-wrap gap-1.5">
                    {[...new Set(items.flatMap((p) => p.tags))].slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-seafoam-50 px-2.5 py-1 text-[11px] font-bold text-ocean-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.slice(0, 4).map((product, index) => (
                <Reveal key={product.id} delay={index * 60}>
                  <ProductCard
                    compact
                    product={toCardData(product, category, catalog.variantsByProduct.get(product.id)?.[0])}
                  />
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
