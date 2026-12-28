import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { Reveal, SectionHeading, Stars } from "@/components/ui";
import { money, ratingLabel, toFa, weight } from "@/lib/format";
import { IMG } from "@/lib/seed-data";
import { getCatalog, getTestimonials, priceOf } from "@/lib/queries";
import { toCardData } from "@/lib/view";

export const dynamic = "force-dynamic";

const whyItems = [
  {
    icon: "🐟",
    title: "تازگی تضمینی",
    text: "ماهی‌های ما حداکثر ۴۸ ساعت پس از صید و در زنجیره سرد کامل به دست شما می‌رسند؛ بدون فریز مجدد.",
  },
  {
    icon: "⚖️",
    title: "توزین دقیق و شفاف",
    text: "وزن نهایی هر بسته روی برچسب درج می‌شود. اختلاف وزن به‌صورت خودکار از طریق کیف پول تسویه می‌شود.",
  },
  {
    icon: "🧊",
    title: "بسته‌بندی حرفه‌ای",
    text: "کیسه ایزوترم سه‌لایه، یخ خشک و بسته وکیوم؛ دمای ۰ تا ۴ درجه تا لحظه تحویل.",
  },
  {
    icon: "🚚",
    title: "ارسال قابل‌اعتماد",
    text: "ارسال همان روز در تهران و کرج، انتخاب بازه زمانی تحویل و پیگیری لحظه‌ای سفارش.",
  },
];

const stats = [
  { value: "۱۰+", label: "سال تجربه" },
  { value: "۴۸", label: "ساعت از صید تا میز" },
  { value: "۱۲٫۰۰۰+", label: "مشتری وفادار" },
  { value: "۹۸٪", label: "رضایت مشتریان" },
];

export default async function HomePage() {
  const [catalog, testimonials] = await Promise.all([getCatalog(), getTestimonials()]);

  const featured = catalog.products
    .filter((p) => p.isFeatured)
    .slice(0, 8)
    .map((p) => toCardData(p, catalog.categoryById.get(p.categoryId), catalog.variantsByProduct.get(p.id)?.[0]));

  const offers = catalog.products
    .filter((p) => p.discountPercent >= 10)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 4)
    .map((p) => toCardData(p, catalog.categoryById.get(p.categoryId), catalog.variantsByProduct.get(p.id)?.[0]));

  const daily = catalog.products.filter((p) => p.isDailyCatch || p.tags.includes("روز صید")).slice(0, 4);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0">
          <img src={IMG.ocean[0]} alt="" className="size-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-l from-navy-950/95 via-navy-900/90 to-ocean-700/70" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-aqua-400/40 bg-white/10 px-4 py-2 text-[11px] font-bold backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-aqua-400" />
              صید امروز بندرها، تازه روی یخ
            </span>
            <h1 className="text-balance mt-6 text-3xl font-black leading-[1.35] md:text-5xl md:leading-[1.25]">
              طعم <span className="text-aqua-400">دریای تازه</span>
              <br />
              هر روز میز شماست
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-8 text-white/75 md:text-base">
              ماهی، میگو، خاویار، مرغ و گوشت — از صید روز و دامداری‌های منتخب، با برش دلخواه شما، بسته‌بندی
              زنجیره سرد و توزین دقیق. سفارش امروز، تحویل امروز.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="group flex items-center gap-2 rounded-2xl bg-aqua-500 px-7 py-4 text-sm font-extrabold text-navy-900 shadow-xl shadow-aqua-500/25 transition hover:bg-aqua-400 active:scale-[0.98]"
              >
                شروع خرید
                <span className="transition group-hover:-translate-x-1">←</span>
              </Link>
              <Link
                href="/categories"
                className="rounded-2xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-bold text-white backdrop-blur transition hover:border-aqua-400 hover:bg-white/10"
              >
                دیدن دسته‌بندی‌ها
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                  <div className="text-xl font-extrabold text-aqua-400">{stat.value}</div>
                  <div className="mt-1 text-[11px] text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="animate-floaty relative overflow-hidden rounded-[2.5rem] border border-white/15 shadow-2xl">
              <img src={IMG.fishIce[4]} alt="ماهی تازه روی یخ" className="aspect-[4/3] size-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 to-transparent p-6">
                <div className="text-xs font-bold text-aqua-400">قزل‌آلای رنگین‌کمان</div>
                <div className="mt-1 flex items-end justify-between">
                  <span className="text-lg font-extrabold">{money(465000)} تومان</span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">صید روز</span>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-8 -start-6 w-56 rounded-3xl border border-white/15 bg-white/95 p-4 text-navy-900 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-2xl bg-seafoam-100 text-lg">❄️</span>
                <div>
                  <div className="text-[11px] font-bold text-navy-800/60">دمای بسته‌بندی</div>
                  <div className="text-sm font-extrabold">۰ تا ۴ درجه</div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-[11px] font-bold text-aqua-600">
                <span className="size-2 animate-pulse rounded-full bg-aqua-500" />
                زنجیره سرد فعال
              </div>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10 bg-navy-950/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-4 text-[11px] font-bold text-white/60 md:text-xs">
            <span className="flex items-center gap-2"> ✅ توزین دقیق و تسویه خودکار وزن</span>
            <span className="flex items-center gap-2"> 🚚 ارسال همان روز تهران و کرج</span>
            <span className="flex items-center gap-2"> 🧾 برچسب اطلاعاتی کامل روی هر بسته</span>
            <span className="flex items-center gap-2"> 💳 پرداخت امن و در محل</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <SectionHeading
          eyebrow="دسته‌بندی‌ها"
          title="از دریا تا دامنه؛ هر پروتئینی که لازم دارید"
          description="شش دسته‌بندی اصلی لوتکا با انتخاب برش، فرآوری و وزن دلخواه."
          action={{ href: "/categories", label: "همه دسته‌بندی‌ها" }}
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {catalog.categories.map((category, index) => {
            const count = catalog.products.filter((p) => p.categoryId === category.id).length;
            return (
              <Reveal key={category.id} delay={index * 60}>
                <Link
                  href={`/products?category=${category.slug}`}
                  className="card-lift group block overflow-hidden rounded-3xl border border-navy-800/10 bg-white"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/10 to-transparent" />
                    <span className="absolute top-3 right-3 grid size-9 place-items-center rounded-2xl bg-white/90 text-lg">
                      {category.emoji}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <div className="text-sm font-extrabold">{category.name}</div>
                      <div className="mt-0.5 text-[11px] text-white/70">{toFa(count)} محصول</div>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading
            eyebrow="پیشنهاد لوتکا"
            title="محبوب‌ترین‌های این هفته"
            description="محصولاتی که مشتریان لوتکا بیشترین سفارش را داده‌اند."
            action={{ href: "/products?sort=popular", label: "دیدن همه" }}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product, index) => (
              <Reveal key={product.id} delay={index * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* OFFERS */}
      <section className="relative overflow-hidden bg-gradient-to-l from-navy-900 via-navy-800 to-ocean-700 py-16 text-white">
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-aqua-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-coral-500/20 px-4 py-1.5 text-xs font-bold text-coral-500">
                🔥 پیشنهاد ویژه
              </span>
              <h2 className="text-2xl font-extrabold md:text-3xl">تخفیف‌های پایان هفته</h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-white/70">
                تا پایان موجودی، روی منتخب ماهی و میگوها. کیفیت همان است، قیمت پایین‌تر.
              </p>
            </div>
            <Link
              href="/products?discount=1"
              className="rounded-2xl bg-white px-6 py-3 text-sm font-extrabold text-navy-900 transition hover:bg-seafoam-50"
            >
              همه تخفیف‌ها
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map((product, index) => (
              <Reveal key={product.id} delay={index * 60}>
                <div className="rounded-3xl bg-white p-1.5">
                  <ProductCard product={product} compact />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* DAILY CATCH */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem]">
              <img src={IMG.ocean[1]} alt="صید روز" className="aspect-[4/3] size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 to-transparent" />
              <div className="absolute bottom-6 start-6 rounded-2xl bg-white/95 px-5 py-4 text-navy-900">
                <div className="text-[11px] font-bold text-ocean-600">صبحگاهی، بندر</div>
                <div className="mt-1 text-sm font-extrabold">تحویل صید شب قبل، ساعت {toFa(6)} صبح</div>
              </div>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow="صید و انتخاب روز"
              title="هر روز صبح، تازه‌ترین‌ها"
              description="لیست صید روز لوتکا بر اساس دریای شمال و جنوب به‌روزرسانی می‌شود؛ اگر دنبال طعم واقعی هستید، این‌ها را انتخاب کنید."
            />
            <div className="space-y-3">
              {daily.map((product, index) => {
                const p = priceOf(catalog, product);
                return (
                  <Reveal key={product.id} delay={index * 70}>
                    <Link
                      href={`/products/${product.slug}`}
                      className="card-lift flex items-center gap-4 rounded-3xl border border-navy-800/10 bg-white p-3"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        loading="lazy"
                        className="size-20 shrink-0 rounded-2xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-extrabold text-navy-900">{product.name}</h3>
                          <Stars rating={product.rating} />
                        </div>
                        <p className="mt-1 line-clamp-1 text-[11px] text-navy-800/55">{product.origin}</p>
                        <div className="mt-2 flex items-center gap-3 text-[11px] font-bold text-navy-800/70">
                          <span className="rounded-lg bg-seafoam-50 px-2 py-0.5 text-ocean-700">
                            {weight(p.weightGram)}
                          </span>
                          <span className="text-coral-600">{toFa(product.discountPercent)}٪</span>
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-base font-extrabold text-navy-900">{money(p.total)}</div>
                        <div className="text-[11px] text-navy-800/50">تومان</div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* WHY LOTKA */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading
            eyebrow="چرا لوتکا؟"
            title="چهار دلیل که دستِ آشپزخانه را باز می‌گذاریم"
            description="ما فقط محصول نمی‌فرستیم؛ استاندارد تازگی، وزن و بسته‌بندی را هم ضمانت می‌کنیم."
            align="center"
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <div className="card-lift h-full rounded-3xl border border-navy-800/10 bg-gradient-to-b from-seafoam-50/60 to-white p-6">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm">
                    {item.icon}
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-7 text-navy-800/65">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROMO BANNERS */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-l from-ocean-700 to-navy-800 p-8 text-white">
              <div className="relative z-10 max-w-xs">
                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">بسته‌بندی خانواده</span>
                <h3 className="mt-4 text-xl font-extrabold leading-8">سبد هفتگی پروتئین خانواده</h3>
                <p className="mt-3 text-[13px] leading-7 text-white/70">
                  ۴ کیلو ترکیب ماهی، مرغ و گوشت با ۱۵٪ تخفیف، هر هفته درب منزل.
                </p>
                <Link
                  href="/products"
                  className="mt-6 inline-block rounded-2xl bg-white px-6 py-3 text-xs font-extrabold text-navy-900 transition hover:bg-seafoam-50"
                >
                  سفارش سبد هفتگی
                </Link>
              </div>
              <img
                src={IMG.fillet[3]}
                alt=""
                className="absolute -bottom-6 -left-6 hidden w-64 rotate-6 rounded-3xl opacity-90 sm:block"
              />
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-l from-aqua-600 to-ocean-600 p-8 text-navy-900">
              <div className="relative z-10 max-w-xs">
                <span className="rounded-full bg-navy-900/15 px-3 py-1 text-[11px] font-bold">لوکس و هدیه</span>
                <h3 className="mt-4 text-xl font-extrabold leading-8">خاویار اصل با شناسه اصالت</h3>
                <p className="mt-3 text-[13px] leading-7 text-navy-900/70">
                  بسته‌بندی لوکس همراه کوله یخ، مناسب هدیه و مهمانی‌های خاص.
                </p>
                <Link
                  href="/products?category=caviar"
                  className="mt-6 inline-block rounded-2xl bg-navy-900 px-6 py-3 text-xs font-extrabold text-white transition hover:bg-navy-800"
                >
                  دیدن خاویارها
                </Link>
              </div>
              <img
                src={IMG.caviar[1]}
                alt=""
                className="absolute -bottom-8 -left-8 hidden w-56 -rotate-6 rounded-3xl opacity-95 sm:block"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <SectionHeading
          eyebrow="نظر مشتریان"
          title="تجربه خرید از لوتکا"
          description="بیش از ۱۲٫۰۰۰ خانواده پروتئین هفته‌شان را از لوتکا تهیه می‌کنند."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {testimonials.map((item, index) => (
            <Reveal key={item.id} delay={index * 70}>
              <figure className="card-lift h-full rounded-3xl border border-navy-800/10 bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-seafoam-100 text-sm font-extrabold text-ocean-700">
                    {item.name.slice(0, 2)}
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-navy-900">{item.name}</div>
                    <div className="text-[11px] text-navy-800/50">{item.city}</div>
                  </div>
                  <span className="ms-auto text-xs text-amber-400">{"★★★★★".slice(0, item.rating)}</span>
                </div>
                <blockquote className="mt-4 text-[13px] leading-7 text-navy-800/70">{item.text}</blockquote>
                <div className="mt-4 text-[11px] font-bold text-aqua-600">امتیاز {ratingLabel(item.rating * 10)} از ۵</div>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
