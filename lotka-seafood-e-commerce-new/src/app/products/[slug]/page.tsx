import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarDays, Truck, Snowflake, Clock, MapPin, Star } from "lucide-react";
import { getProductDetail } from "@/lib/data";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductCard } from "@/components/product-card";
import { Badge, Breadcrumbs, SectionHeading, Stars } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { SERVED_PROVINCES, formatNumber, formatPrice, formatWeight, toFa } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getProductDetail(slug);
  return { title: detail ? detail.product.name : "محصول یافت نشد" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getProductDetail(slug);
  if (!detail) notFound();

  const { product, category, options, related, recommended } = detail;
  const gallery = [...new Set([product.imageUrl, ...product.gallery])];

  const specs = [
    ["دسته‌بندی", category.name],
    ["نوع محصول", product.productType],
    ["نوع پردازش", product.processing],
    ["سایز", product.sizeClass],
    ["وزن نامی بسته", formatWeight(product.nominalWeightGrams)],
    ["وزن متغیر", product.variableWeight ? "بله (توزین نهایی)" : "خیر (وزن ثابت)"],
    ["بارکد", product.barcode],
    ["موجودی", product.stock === "limited" ? "محدود" : "موجود"],
  ];

  return (
    <main>
      <div className="container-lotka pt-8">
        <Breadcrumbs
          items={[
            { label: "خانه", href: "/" },
            { label: "محصولات", href: "/products" },
            { label: category.name, href: `/products?category=${category.slug}` },
            { label: product.name },
          ]}
        />
      </div>

      <section className="container-lotka grid gap-12 py-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <ProductGallery images={gallery} name={product.name} discount={product.discountPercent} />
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap gap-2">
            <Badge tone="turq">{category.name}</Badge>
            {product.isDaily && <Badge tone="gold">ورود امروز</Badge>}
            {product.isOffer && product.discountPercent > 0 && <Badge tone="coral">٪{toFa(product.discountPercent)} تخفیف</Badge>}
          </div>
          <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Stars value={product.rating} size={16} />
            <span className="text-xs text-navy/55">{toFa(product.reviewCount)} نظر تأییدشده</span>
            <span className={`inline-flex items-center gap-2 text-xs font-bold ${product.stock === "limited" ? "text-coral" : "text-ocean"}`}>
              <span className={`h-2 w-2 rounded-full ${product.stock === "limited" ? "bg-coral" : "bg-ocean animate-pulse-ring"}`} />
              {product.stock === "limited" ? "موجودی محدود" : "موجود در انبار"}
            </span>
          </div>
          <p className="mt-6 text-sm leading-8 text-navy/70 sm:text-base">{product.description}</p>

          <div className="mt-8">
            <ProductPurchase product={product} options={options} />
          </div>
        </div>
      </section>

      <section className="container-lotka grid gap-6 pb-16 lg:grid-cols-12">
        <Reveal className="card p-7 lg:col-span-5">
          <h2 className="mb-5 text-lg font-black">مشخصات و برچسب محصول</h2>
          <dl className="divide-y divide-navy/5">
            {specs.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3 text-sm">
                <dt className="text-navy/55">{k}</dt>
                <dd className={`font-bold ${k === "بارکد" ? "font-mono" : ""}`} dir={k === "بارکد" ? "ltr" : undefined}>{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={120} className="card p-7 lg:col-span-7">
          <h2 className="mb-2 text-lg font-black">ارسال و زمان تحویل</h2>
          <p className="mb-5 text-xs text-navy/55">هزینه‌ی دقیق در مرحله‌ی تسویه بر اساس آدرس و مبلغ سبد محاسبه می‌شود.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-foam p-5">
              <Clock className="mb-3 h-5 w-5 text-ocean" />
              <div className="text-sm font-black">تهران</div>
              <div className="mt-1 text-xs leading-6 text-navy/65">پیک همان‌روز (۱۶ تا ۲۰) یا ۱ روز کاری · ارسال رایگان از ۱ میلیون</div>
            </div>
            <div className="rounded-2xl bg-foam p-5">
              <MapPin className="mb-3 h-5 w-5 text-ocean" />
              <div className="text-sm font-black">البرز و قم</div>
              <div className="mt-1 text-xs leading-6 text-navy/65">۲ تا ۳ روز کاری · ارسال رایگان از ۱٫۵ میلیون</div>
            </div>
            <div className="rounded-2xl bg-foam p-5">
              <Truck className="mb-3 h-5 w-5 text-ocean" />
              <div className="text-sm font-black">سایر استان‌ها</div>
              <div className="mt-1 text-xs leading-6 text-navy/65">
                {toFa(Object.keys(SERVED_PROVINCES).length)} استان با ۳ تا ۶ روز کاری
              </div>
            </div>
          </div>
          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-turq-soft/60 p-4 text-xs leading-6 text-navy/75">
            <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
            <span>
              این محصول با بسته‌بندی یخ‌دار ارسال می‌شود. پس از تحویل، در صورت هرگونه مغایرت کیفیت یا وزن، ظرف ۲۴ ساعت گزارش دهید.{" "}
              <Link href="/shipping-policy" className="font-bold text-ocean underline-offset-4 hover:underline">
                شرایط کامل ارسال
              </Link>
            </span>
          </div>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section className="bg-white py-20">
          <div className="container-lotka">
            <SectionHeading eyebrow="مکمل خرید" title={`محصولات مشابه در ${category.name}`} />
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {recommended.length > 0 && (
        <section className="container-lotka py-20">
          <SectionHeading eyebrow="پیشنهاد لوتکا" title="شاید این‌ها را هم دوست داشته باشید" />
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {recommended.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
          <p className="mt-10 flex items-center justify-center gap-2 text-xs text-navy/50">
            <CalendarDays className="h-4 w-4" /> قیمت‌ها بر اساس نرخ روز بازار است و هر ۲۴ ساعت به‌روزرسانی می‌شود.
          </p>
          <p className="sr-only">قیمت هر کیلو {formatNumber(product.unitPricePerKg)} تومان و قیمت بسته {formatPrice(product.price)}.<Star /></p>
        </section>
      )}
    </main>
  );
}
