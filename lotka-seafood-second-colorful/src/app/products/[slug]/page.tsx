import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCartPanel } from "@/components/add-to-cart";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";
import { Breadcrumbs, Pill, Reveal, SectionHeading, Stars } from "@/components/ui";
import { hoursLabel, money, toFa, weight } from "@/lib/format";
import { pricing } from "@/lib/pricing";
import { getProductBySlug, getZones } from "@/lib/queries";
import { toCardData } from "@/lib/view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) return { title: "محصول یافت نشد" };
  return { title: data.product.name, description: data.product.shortDesc };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) notFound();

  const { product, category, variants, related } = data;
  const zones = await getZones();
  const tehran = zones.find((z) => z.city === "تهران");
  const p = pricing(product, variants[0] ?? null);

  const spec = [
    { label: "دسته‌بندی", value: category?.name ?? "—" },
    { label: "مبدأ", value: product.origin },
    { label: "نوع فرآوری", value: product.processing },
    { label: "شرایط نگهداری", value: product.storage },
    { label: "واحد فروش", value: product.unit },
    { label: "وزن هر بسته", value: weight(p.weightGram) },
    { label: "قیمت واحد", value: `${money(p.unitPrice)} تومان / ${product.unit === "کیلوگرم" ? "کیلوگرم" : "واحد"}` },
    { label: "بارکد", value: toFa(product.barcode) },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs
        items={[
          { href: "/categories", label: "دسته‌بندی‌ها" },
          { href: `/products?category=${category?.slug ?? ""}`, label: category?.name ?? "محصولات" },
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div className="animate-rise">
          <ProductGallery images={product.images} name={product.name} />

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: "❄️", title: "زنجیره سرد", text: "۰ تا ۴ درجه تا تحویل" },
              { icon: "⚖️", title: "توزین دقیق", text: "برچسب وزن روی بسته" },
              { icon: "🧾", title: "برچسب کامل", text: "قیمت واحد و بارکد" },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-navy-800/10 bg-white p-4">
                <span className="text-xl">{item.icon}</span>
                <div className="mt-2 text-xs font-extrabold text-navy-900">{item.title}</div>
                <div className="mt-1 text-[11px] text-navy-800/55">{item.text}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="animate-rise">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Pill tone="aqua">{category?.name}</Pill>
            {product.tags.slice(0, 3).map((tag) => (
              <Pill key={tag} tone="slate">
                {tag}
              </Pill>
            ))}
            {product.stock > 0 ? <Pill tone="navy">موجود در انبار</Pill> : <Pill tone="coral">ناموجود</Pill>}
          </div>

          <h1 className="text-2xl font-black leading-10 text-navy-900 md:text-3xl">{product.name}</h1>
          <p className="mt-2 text-[13px] font-bold text-navy-800/50" dir="ltr">
            {product.nameEn}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Stars rating={product.rating} size="md" />
            <span className="text-xs text-navy-800/55">{toFa(product.reviewCount)} دیدگاه</span>
            <span className="text-xs text-navy-800/55">|</span>
            <span className="text-xs text-navy-800/55">{toFa(product.soldCount)} فروش موفق</span>
          </div>

          <p className="mt-5 text-sm leading-8 text-navy-800/70">{product.shortDesc}</p>

          <div className="mt-6">
            <AddToCartPanel
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                pricePerUnit: product.pricePerUnit,
                weightGram: product.weightGram,
                discountPercent: product.discountPercent,
                unit: product.unit,
                isVariableWeight: product.isVariableWeight,
                stock: product.stock,
              }}
              variants={variants.map((v) => ({
                id: v.id,
                group: v.group,
                label: v.label,
                priceDelta: v.priceDelta,
                weightGram: v.weightGram,
                note: v.note,
              }))}
            />
          </div>

          <div className="mt-6 rounded-3xl border border-navy-800/10 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-navy-900">🚚 اطلاعات ارسال</h2>
            <div className="space-y-3 text-[13px] leading-7 text-navy-800/70">
              {tehran ? (
                <div className="flex items-start gap-3">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-aqua-500" />
                  <span>
                    ارسال همان روز در تهران برای سفارش‌های ثبت‌شده تا ساعت {toFa(12)}؛ بازه تحویل{" "}
                    {hoursLabel(tehran.minHours)} تا {hoursLabel(tehran.maxHours)}.
                  </span>
                </div>
              ) : null}
              <div className="flex items-start gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-aqua-500" />
                <span>
                  ارسال رایگان برای سفارش‌های بالای {money(1500000)} تومان در تهران و کرج؛ سایر شهرها در صفحه
                  تسویه حساب نمایش داده می‌شود.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-aqua-500" />
                <span>
                  بسته‌بندی: کیسه ایزوترم سه‌لایه + یخ خشک + بسته وکیوم. در صورت مشکل کیفیت، تا {toFa(6)} ساعت
                  پس از تحویل پیگیری می‌شود.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-coral-500" />
                <span>
                  برخی شهرها به دلیل طول مسیر، فقط محصولات منجمد و دودی را دریافت می‌کنند. شهر خود را در تسویه
                  حساب انتخاب کنید.
                </span>
              </div>
            </div>
            <Link href="/shipping-policy" className="mt-4 inline-block text-xs font-bold text-ocean-600 hover:underline">
              مطالعه کامل شیوه ارسال و مرجوعی ←
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-14 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
            <h2 className="mb-4 text-base font-extrabold text-navy-900">توضیحات محصول</h2>
            <p className="text-[13px] leading-8 text-navy-800/70">{product.description}</p>

            <div className="mt-6 rounded-2xl bg-seafoam-50 p-5">
              <h3 className="text-xs font-extrabold text-ocean-700">نکته لوتکا برای پخت</h3>
              <p className="mt-2 text-[12px] leading-7 text-navy-800/65">
                این محصول را پیش از پخت {product.categoryId === 1 || product.categoryId === 3 ? "به مدت ۲۰ دقیقه" : "به مدت ۱۵ دقیقه"}{" "}
                در یخچال آب‌بندی‌شده آب کنید؛ هرگز زیر آب مستقیم قرار ندهید تا بافت و طعم حفظ شود.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
            <h2 className="mb-4 text-base font-extrabold text-navy-900">برچسب اطلاعات محصول</h2>
            <dl className="divide-y divide-navy-800/8">
              {spec.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-xs font-bold text-navy-800/55">{row.label}</dt>
                  <dd className="text-xs font-extrabold text-navy-900">{row.value}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-xs font-bold text-navy-800/55">مبلغ نهایی (پیش از کارفرآوری)</dt>
                <dd className="text-xs font-extrabold text-ocean-700">{money(p.total)} تومان</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-xs font-bold text-navy-800/55">نوع توزین</dt>
                <dd className="text-xs font-extrabold text-amber-700">
                  {product.isVariableWeight ? "متغیر (تسویه با کیف پول)" : "دقیق"}
                </dd>
              </div>
            </dl>
          </div>
        </Reveal>
      </section>

      {related.length ? (
        <section className="mt-14">
          <SectionHeading
            eyebrow="پیشنهاد مرتبط"
            title="محصولات مشابه"
            description="اگر این را دوست دارید، این‌ها هم به کارتان می‌آیند."
            action={{ href: `/products?category=${category?.slug ?? ""}`, label: "همه محصولات این دسته" }}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <ProductCard compact product={toCardData(item, category, undefined)} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
