import { getAllProducts, getCategories } from "@/lib/data";
import { pexels } from "@/lib/shop";
import { CategoryExplorer, type CategoryInfo } from "@/components/category-explorer";
import { PageHero } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "دسته‌بندی‌ها" };

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);

  const infos: CategoryInfo[] = categories.map((c) => {
    const inCat = products.filter((p) => p.categorySlug === c.slug);
    return {
      slug: c.slug,
      name: c.name,
      description: c.description,
      imageUrl: c.imageUrl,
      productCount: inCat.length,
      startingPrice: inCat.length ? Math.min(...inCat.map((p) => p.price)) : 0,
    };
  });

  const featured = [...products].sort((a, b) => b.popularity - a.popularity);

  return (
    <main>
      <PageHero
        eyebrow="کاتالوگ کامل لوتکا"
        title="دسته‌بندی‌ها"
        description="ماهی تازه، میگو، ماهی دودی، مرغ، گوشت قرمز و خاویار. هر دسته را فیلتر و مرتب کنید یا محصولات ویژه‌اش را ببینید."
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "دسته‌بندی‌ها" }]}
        image={pexels(38549526, 1600, 800)}
      />
      <div className="container-lotka relative z-10 mt-2 pb-16 sm:mt-3 lg:pb-24">
        <CategoryExplorer categories={infos} featured={featured} />
      </div>
    </main>
  );
}
