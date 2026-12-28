import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Clock,
  Fish,
  Package,
  Snowflake,
  Sparkles,
  Star,
  Truck,
  ShieldCheck,
  Flame,
} from "lucide-react";
import { getAllProducts, getCategories, getTestimonials } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { SectionHeading, Stars } from "@/components/ui";
import { NewsletterForm } from "@/components/newsletter-form";
import { BRAND, formatNumber, formatPrice, pexels, toFa } from "@/lib/shop";

export const dynamic = "force-dynamic";

const TRUST = ["ماهی تازه روزانه", "توزین دقیق", "زنجیره‌ی سرد", "ارسال به ۳۰ استان", "کیف پول وزن متغیر", "۱۰ سال تجربه"];

export default async function HomePage() {
  const [categories, products, testimonials] = await Promise.all([
    getCategories(),
    getAllProducts(),
    getTestimonials(),
  ]);

  const daily = products.filter((p) => p.isDaily).slice(0, 4);
  const offers = products.filter((p) => p.isOffer && p.discountPercent > 0).sort((a, b) => b.discountPercent - a.discountPercent);
  const popular = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  const recommended = products.filter((p) => p.isRecommended).slice(0, 4);
  const featuredOffer = offers[0];
  const heroProduct = products.find((p) => p.slug === "trout-fillet") ?? products[0];

  return (
    <main className="overflow-hidden">
      {/* ============================ HERO ============================ */}
      <section className="hero-bg grain relative text-white">
        <div className="container-lotka relative grid items-center gap-12 py-16 lg:grid-cols-12 lg:py-24">
          <div className="animate-fade-up lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-turq-soft ring-1 ring-white/15 backdrop-blur">
              <Sparkles className="h-4 w-4 text-gold" /> ماهی و میگوی امروز، صبح همان روز از بندر
            </span>
            <h1 className="mt-6 text-4xl font-black leading-[1.25] sm:text-5xl lg:text-6xl">
              تازگی دریا،
              <span className="block bg-gradient-to-l from-turq via-white to-gold bg-clip-text text-transparent">
                روی میز خانواده‌ی شما
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              ماهی تازه، میگوی درجه‌یک، ماهی دودی، مرغ و گوشت قرمز با توزین دقیق، بسته‌بندی وکیوم و زنجیره‌ی سرد کامل از انبار تا در خانه‌ی شما.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className="btn-accent !px-8 !py-4 text-base">
                خرید از فروشگاه <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link href="/categories" className="btn-light !px-8 !py-4 text-base">
                مشاهده‌ی دسته‌بندی‌ها
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
              {[
                { v: "۱۰", l: "سال تجربه" },
                { v: "+۵۰هزار", l: "مشتری راضی" },
                { v: "۴٫۸", l: "امتیاز مشتریان" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-2xl font-black text-white">{toFa(s.v)}</div>
                  <div className="text-xs text-white/60">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="absolute -inset-6 rounded-[3rem] bg-turq/20 blur-3xl" />
            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-[2.5rem] shadow-lift ring-1 ring-white/20 animate-fade-up">
              <img src={pexels(38549526, 1000, 1250)} alt="ترکیب تازه‌ی غذاهای دریایی" className="h-full w-full object-cover" />
              <div className="absolute inset-x-5 bottom-5 flex items-center gap-4 rounded-3xl bg-white/85 p-4 text-navy backdrop-blur-xl">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-navy text-turq">
                  <Fish className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-navy/60">پرفروش امروز</div>
                  <div className="truncate font-black">فیله ماهی قزل‌آلای تازه</div>
                </div>
                <div className="text-sm font-black">{formatPrice(heroProduct?.price ?? 0)}</div>
              </div>
            </div>
            <div className="animate-float-slow absolute -start-4 top-10 hidden rounded-2xl bg-white p-4 text-navy shadow-lift sm:block">
              <div className="flex items-center gap-2 text-xs font-bold"><Snowflake className="h-4 w-4 text-ocean" /> زنجیره‌ی سرد ۰ تا ۴°C</div>
            </div>
            <div className="animate-float-slow absolute -end-2 bottom-24 hidden rounded-2xl bg-gold p-4 text-navy shadow-lift sm:block" style={{ animationDelay: "1.5s" }}>
              <div className="flex items-center gap-2 text-xs font-black"><Award className="h-4 w-4" /> ۱۰ سال اعتماد</div>
            </div>
          </div>
        </div>

        <svg className="relative block w-full text-foam" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
          <path fill="currentColor" d="M0,40 C180,80 360,0 540,40 C720,80 900,0 1080,40 C1260,80 1350,20 1440,40 L1440,80 L0,80 Z" />
        </svg>
      </section>

      {/* ============================ MARQUEE ============================ */}
      <div className="border-y border-navy/5 bg-white py-4">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
          {[...TRUST, ...TRUST].map((t, i) => (
            <span key={i} className="inline-flex items-center gap-10 text-sm font-bold text-navy/70">
              {t} <span className="text-turq">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* ============================ CATEGORIES ============================ */}
      <section className="container-lotka py-20">
        <Reveal>
          <SectionHeading
            eyebrow="دسته‌بندی‌ها"
            title="هر آنچه سفره‌ی دریایی‌تان نیاز دارد"
            description="از ماهی‌های تازه‌ی شمال و جنوب تا خاویار لوکس؛ همه‌ی دسته‌ها را با بهترین کیفیت پیدا کنید."
            action={<Link href="/categories" className="btn-ghost">همه‌ی دسته‌ها</Link>}
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={i * 80}>
              <Link
                href={`/products?category=${c.slug}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-[2rem] shadow-soft sm:aspect-[5/4]"
              >
                <img src={c.imageUrl} alt={c.name} className="img-zoom absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent transition duration-500 group-hover:from-navy" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white sm:p-7">
                  <div>
                    <h3 className="text-lg font-black sm:text-2xl">{c.name}</h3>
                    <p className="mt-1 hidden max-w-xs text-xs leading-6 text-white/75 line-clamp-2 sm:block">{c.description}</p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur transition duration-300 group-hover:-translate-x-1 group-hover:bg-turq group-hover:text-navy">
                    <ArrowLeft className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================ DAILY ============================ */}
      <section className="bg-white py-20">
        <div className="container-lotka">
          <Reveal>
            <SectionHeading
              eyebrow="انتخاب امروز"
              title="صید و ورود امروز"
              description="این کالاها امروز صبح از بندر و مرغداری رسیده و تا ساعت ۱۲ قابل سفارش هستند."
              action={<Link href="/products?sort=newest" className="btn-ghost">جدیدترین‌ها</Link>}
            />
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {daily.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ OFFERS ============================ */}
      <section className="container-lotka py-20">
        <Reveal>
          <SectionHeading eyebrow="پیشنهاد ویژه" title="تخفیف‌های این هفته" description="قیمت‌ها تا پایان موجودی یا پایان هفته معتبر است." />
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {featuredOffer && (
            <Reveal className="lg:col-span-7">
              <Link
                href={`/products/${featuredOffer.slug}`}
                className="group relative block h-full min-h-[360px] overflow-hidden rounded-[2.25rem] bg-navy text-white shadow-lift"
              >
                <img src={featuredOffer.imageUrl} alt={featuredOffer.name} className="img-zoom absolute inset-0 h-full w-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-l from-navy via-navy/60 to-transparent" />
                <div className="relative flex h-full max-w-md flex-col justify-end gap-4 p-8 sm:p-10">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-coral px-4 py-1.5 text-xs font-black">
                    <Flame className="h-4 w-4" /> ٪{toFa(featuredOffer.discountPercent)} تخفیف ویژه
                  </span>
                  <h3 className="text-2xl font-black sm:text-3xl">{featuredOffer.name}</h3>
                  <p className="text-sm text-white/70">{featuredOffer.processing} · بسته‌ی {featuredOffer.nominalWeightGrams >= 1000 ? `${toFa(featuredOffer.nominalWeightGrams / 1000)} کیلویی` : `${toFa(featuredOffer.nominalWeightGrams)} گرمی`}</p>
                  <div className="flex items-end gap-4">
                    <span className="text-3xl font-black text-gold">{formatPrice(featuredOffer.price)}</span>
                    <span className="pb-1 text-sm text-white/50 line-through">{formatNumber(featuredOffer.originalPrice)}</span>
                  </div>
                  <span className="btn-light w-fit">مشاهده‌ی محصول <ArrowLeft className="h-4 w-4" /></span>
                </div>
              </Link>
            </Reveal>
          )}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {offers.slice(1, 3).map((p, i) => (
              <Reveal key={p.id} delay={i * 120}>
                <Link href={`/products/${p.slug}`} className="card group flex items-center gap-5 p-4 transition hover:-translate-y-1 hover:shadow-lift">
                  <div className="img-zoom-parent h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-turq-soft">
                    <img src={p.imageUrl} alt={p.name} className="img-zoom h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-black text-coral">٪{toFa(p.discountPercent)} تخفیف</span>
                    <h3 className="truncate font-black">{p.name}</h3>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-black">{formatPrice(p.price)}</span>
                      <span className="text-xs text-navy/40 line-through">{formatNumber(p.originalPrice)}</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ PROMO BANNERS ============================ */}
      <section className="container-lotka grid gap-6 pb-20 md:grid-cols-2">
        <Reveal>
          <Link href="/products?category=chicken" className="group relative block min-h-[260px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-ocean to-navy p-8 text-white shadow-lift">
            <img src={pexels(5769375, 900, 700)} alt="" className="img-zoom absolute -bottom-10 -start-10 h-72 w-72 rounded-full object-cover opacity-40 mix-blend-luminosity" />
            <div className="relative max-w-xs">
              <span className="text-xs font-bold text-gold">بسته‌ی خانوادگی</span>
              <h3 className="mt-2 text-2xl font-black">مرغ تازه، هفته‌ای یک‌بار</h3>
              <p className="mt-3 text-sm text-white/75">سبد ۳ کیلویی مرغ با تخفیف ویژه‌ی اشتراکی.</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-black text-turq">مشاهده‌ی پیشنهاد <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" /></span>
            </div>
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <Link href="/products?category=caviar" className="group relative block min-h-[260px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-sand to-white p-8 text-navy shadow-lift ring-1 ring-gold/30">
            <img src={pexels(8112406, 900, 700)} alt="" className="img-zoom absolute -bottom-6 -end-6 h-64 w-64 rounded-full object-cover opacity-90" />
            <div className="relative max-w-xs">
              <span className="text-xs font-black text-ocean">ویژه‌ی مهمانی‌ها</span>
              <h3 className="mt-2 text-2xl font-black">خاویار؛ لوکس در بسته‌ی کوچک</h3>
              <p className="mt-3 text-sm text-navy/70">ارسال با یخ مخصوص و جعبه‌ی هدیه‌ی رایگان.</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-black text-ocean">خرید خاویار <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" /></span>
            </div>
          </Link>
        </Reveal>
      </section>

      {/* ============================ POPULAR ============================ */}
      <section className="bg-white py-20">
        <div className="container-lotka">
          <Reveal>
            <SectionHeading eyebrow="محبوب‌ترین‌ها" title="پرطرفدارترین انتخاب مشتریان" action={<Link href="/products?sort=popular" className="btn-ghost">مشاهده‌ی همه</Link>} />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {popular.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 80}>
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ RECOMMENDED ============================ */}
      {recommended.length > 0 && (
        <section className="container-lotka py-20">
          <Reveal>
            <SectionHeading eyebrow="پیشنهاد آشپز" title="انتخاب سرآشپزهای لوتکا" description="کالاهایی که تیم آشپزخانه‌ی ما برای دستور پخت‌های هفتگی توصیه می‌کند." />
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ============================ FRESH SECTION ============================ */}
      <section className="container-lotka py-10">
        <div className="grid items-center gap-12 overflow-hidden rounded-[2.5rem] bg-navy text-white lg:grid-cols-2">
          <Reveal className="relative aspect-[4/3] h-full min-h-[320px] overflow-hidden lg:order-first">
            <img src={pexels(40427585, 1200, 900)} alt="بازار تازه‌ی ماهی" className="img-zoom absolute inset-0 h-full w-full object-cover" />
          </Reveal>
          <Reveal delay={120} className="p-8 pt-0 sm:p-12 lg:pt-12 lg:ps-0">
            <span className="eyebrow !bg-white/10 !text-turq-soft">صید روزانه</span>
            <h2 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">از بندر تا آشپزخانه‌ی شما، در کمتر از ۲۴ ساعت</h2>
            <p className="mt-4 text-sm leading-8 text-white/70">
              ماهی‌ها هر صبح از بندرهای مجاز خریداری و در سردخانه‌ی ما با دمای کنترل‌شده تمیز، توزین و بسته‌بندی می‌شوند.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "تمیزکاری و شکم‌گیری دستی در لحظه‌ی سفارش",
                "توزین با ترازوی تأییدشده و درج وزن واقعی روی بسته",
                "انتقال با یخ طبیعی و کارتن عایق حرارتی",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm text-white/85">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-turq text-navy">✓</span>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/products?sort=newest" className="btn-accent mt-10">ماهی‌های امروز <ArrowLeft className="h-4 w-4" /></Link>
          </Reveal>
        </div>
      </section>

      {/* ============================ WHY LOTKA ============================ */}
      <section className="container-lotka py-20">
        <Reveal>
          <SectionHeading align="center" eyebrow="چرا لوتکا؟" title="تازگی، کیفیت و اعتماد؛ سه دلیل انتخاب ما" description="تمام فرآیند از صید تا تحویل با استانداردهای سخت‌گیرانه کنترل می‌شود." />
        </Reveal>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Snowflake, title: "تازگی تضمینی", text: "زنجیره‌ی سرد از لحظه‌ی صید تا تحویل. هر بسته تاریخ تولید و مدت نگهداری روشن دارد." },
            { icon: ShieldCheck, title: "کیفیت تأییدشده", text: "بازرسی دامپزشکی و بهداشتی برای هر محموله؛ بدون مواد نگهدارنده و افزودنی." },
            { icon: Package, title: "بسته‌بندی حرفه‌ای", text: "وکیوم، یخ طبیعی و کارتن عایق؛ برچسب شامل وزن خالص، قیمت هر کیلو و بارکد." },
            { icon: Truck, title: "ارسال مطمئن", text: "پیک همان‌روز در تهران، ارسال به ۳۰ استان و بازگشت وجه برای هر مغایرت وزنی." },
          ].map((f, i) => (
            <Reveal key={f.title} delay={i * 100}>
              <div className="card group h-full p-7 transition duration-500 hover:-translate-y-2 hover:shadow-lift">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-turq-soft text-ocean transition duration-500 group-hover:rotate-6 group-hover:bg-navy group-hover:text-turq">
                  <f.icon className="h-7 w-7" />
                </span>
                <h3 className="mt-6 text-lg font-black">{f.title}</h3>
                <p className="mt-3 text-sm leading-7 text-navy/65">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mt-14 grid grid-cols-2 gap-4 rounded-[2rem] bg-white p-6 shadow-soft sm:grid-cols-4 sm:p-8">
            {[
              { v: "۱۰", l: "سال تجربه در بازار آبزیان" },
              { v: "۳۰", l: "استان تحت پوشش ارسال" },
              { v: "۲۴", l: "ساعت تازه‌سازی سرد" },
              { v: "۹۹٪", l: "رضایت از توزین نهایی" },
            ].map((s) => (
              <div key={s.l} className="text-center">
                <div className="text-3xl font-black text-navy sm:text-4xl">{toFa(s.v)}{s.v === "۹۹٪" ? "" : "+"}</div>
                <div className="mt-2 text-xs text-navy/60">{s.l}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ============================ TESTIMONIALS ============================ */}
      <section className="bg-white py-20">
        <div className="container-lotka">
          <Reveal>
            <SectionHeading align="center" eyebrow="نظر مشتریان" title="خانواده‌هایی که دوباره سفارش می‌دهند" />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.id} delay={i * 90}>
                <figure className="flex h-full flex-col gap-5 rounded-[2rem] bg-foam p-7 ring-1 ring-navy/5 transition duration-500 hover:-translate-y-1 hover:shadow-soft">
                  <Stars value={t.rating * 10} size={16} />
                  <blockquote className="text-sm leading-8 text-navy/80">«{t.text}»</blockquote>
                  <figcaption className="mt-auto flex items-center gap-3 border-t border-navy/5 pt-5">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-navy text-sm font-black text-turq">{t.name.charAt(0)}</span>
                    <span>
                      <span className="block text-sm font-black">{t.name}</span>
                      <span className="block text-xs text-navy/55">{t.city}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ NEWSLETTER ============================ */}
      <section className="container-lotka py-20">
        <Reveal>
          <div className="hero-bg grain relative overflow-hidden rounded-[2.5rem] p-8 text-white sm:p-14">
            <div className="relative grid items-center gap-8 lg:grid-cols-2">
              <div>
                <Clock className="mb-4 h-8 w-8 text-gold" />
                <h2 className="text-3xl font-black sm:text-4xl">اولین نفر باشید که ورود ماهی تازه را می‌بیند</h2>
                <p className="mt-4 text-sm leading-8 text-white/75">با عضویت در خبرنامه، کدهای تخفیف اختصاصی و هشدار ورود محموله‌ی جدید را دریافت کنید.</p>
              </div>
              <NewsletterForm variant="dark" />
            </div>
          </div>
        </Reveal>
      </section>

      <span className="sr-only">{BRAND.name} - {BRAND.slogan} <Star className="hidden" /></span>
    </main>
  );
}
