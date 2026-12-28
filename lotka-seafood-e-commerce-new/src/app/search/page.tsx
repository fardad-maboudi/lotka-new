import Link from "next/link";
import { Search } from "lucide-react";
import { getAllProducts, getCategories, filterProducts } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { EmptyState, PageHero } from "@/components/ui";
import { toFa } from "@/lib/shop";

export const dynamic = "force-dynamic";

export const metadata = { title: "نتایج جستجو" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const [all, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const results = query ? filterProducts(all, { q: query }) : [];
  const suggestions = [...all].sort((a, b) => b.popularity - a.popularity).slice(0, 4);

  return (
    <main>
      <PageHero
        eyebrow="جستجو"
        title={query ? `نتایج جستجو برای «${query}»` : "جستجو در لوتکا"}
        description={query ? `${toFa(results.length)} کالا پیدا شد.` : "نام ماهی، میگو، نوع پردازش یا دسته‌بندی را وارد کنید."}
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "جستجو" }]}
      />
      <div className="container-lotka -mt-6 space-y-12 pb-24">
        <form action="/search" className="card mx-auto flex max-w-2xl items-center gap-2 p-2">
          <Search className="ms-3 h-5 w-5 text-navy/40" />
          <input name="q" defaultValue={query} placeholder="مثلاً: میگو، سالمون، مرغ..." className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none" />
          <button type="submit" className="btn-primary !py-3">جستجو</button>
        </form>

        {query && results.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {results.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <EmptyState
            title="نتیجه‌ای پیدا نشد"
            description="املای کلمه را بررسی کنید یا از دسته‌بندی‌ها استفاده کنید."
            action={
              <Link href="/categories" className="btn-primary">مشاهده‌ی دسته‌بندی‌ها</Link>
            }
          />
        )}

        <section>
          <h2 className="mb-6 text-xl font-black">{query ? "شاید این‌ها را بخواهید" : "پرجستجوترین‌ها"}</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {suggestions.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-navy shadow-sm transition hover:-translate-y-0.5 hover:text-ocean">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
