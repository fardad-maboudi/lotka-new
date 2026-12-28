import Link from "next/link";
import { ArrowLeft, MapPin, Award, Users, Fish, HeartHandshake } from "lucide-react";
import { BRAND, pexels, toFa } from "@/lib/shop";
import { PageHero, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/reveal";

export const metadata = { title: "درباره‌ی لوتکا" };

const TIMELINE = [
  { year: "۱۳۹۵", title: "آغاز کار", text: "لوتکا با یک سردخانه‌ی کوچک در ونک و تأمین مستقیم ماهی از بندرعباس و گیلان آغاز شد." },
  { year: "۱۳۹۷", title: "ورود میگو و مرغ", text: "با گسترش زنجیره‌ی سرد، دسته‌های میگو، مرغ و گوشت قرمز به فروشگاه اضافه شدند." },
  { year: "۱۴۰۰", title: "فروشگاه آنلاین", text: "ارسال به ۱۰ استان و سیستم توزین دقیق با درج وزن واقعی روی بسته‌ها راه‌اندازی شد." },
  { year: "۱۴۰۴", title: "کیف پول وزن متغیر", text: "تفاوت وزن بسته‌ها به‌صورت خودکار در کیف پول مشتری محاسبه و تسویه می‌شود." },
];

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="داستان ما"
        title="ده سال تازگی، بدون ذره‌ای مصالحه"
        description={`${BRAND.name} از سال ${toFa(BRAND.founded)} تأمین‌کننده‌ی آبزیان و پروتئین تازه‌ی خانواده‌های ایرانی است؛ از ماهی و میگو تا مرغ، گوشت قرمز و خاویار.`}
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "درباره‌ی ما" }]}
        image={pexels(40427585, 1600, 800)}
      />

      <section className="container-lotka grid items-center gap-12 py-20 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="absolute -inset-4 rounded-[2.5rem] bg-turq/20 blur-2xl" />
          <img src={pexels(4370906, 1000, 800)} alt="بازار ماهی" className="relative aspect-[5/4] w-full rounded-[2.25rem] object-cover shadow-lift" />
          <div className="absolute -bottom-6 -end-4 rounded-3xl bg-navy p-6 text-white shadow-lift sm:-end-8">
            <div className="text-4xl font-black text-gold">{toFa("۱۰")}</div>
            <div className="text-xs text-white/70">سال تجربه‌ی بی‌وقفه</div>
          </div>
        </Reveal>
        <Reveal delay={120} className="space-y-6">
          <span className="eyebrow">فلسفه‌ی ما</span>
          <h2 className="text-3xl font-black leading-tight sm:text-4xl">دریا را با احترام صید می‌کنیم و با احترام می‌فروشیم</h2>
          <p className="text-sm leading-8 text-navy/70 sm:text-base">
            ما معتقدیم یک سفره‌ی خوب با یک ماده‌ی اولیه‌ی تازه شروع می‌شود. به همین خاطر هر محصول را از تأمین‌کننده‌ی مجاز تا بسته‌بندی نهایی با دقت کنترل می‌کنیم و هیچ کالایی را بدون بازرسی روانه‌ی انبار نمی‌کنیم.
          </p>
          <p className="text-sm leading-8 text-navy/70 sm:text-base">
            تیم ما از کارشناسان کیفیت، توزین‌کنندگان آموزش‌دیده و پشتیبانی پاسخ‌گو تشکیل شده است تا تجربه‌ی خرید شما شفاف و مطمئن باشد.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/products" className="btn-primary">خرید از فروشگاه <ArrowLeft className="h-4 w-4" /></Link>
            <Link href="/contact" className="btn-ghost">تماس با ما</Link>
          </div>
        </Reveal>
      </section>

      <section className="bg-white py-20">
        <div className="container-lotka grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Award, t: "۱۰ سال سابقه", d: "تجربه‌ی مستمر در بازار آبزیان تازه" },
            { icon: Users, t: "+۵۰ هزار مشتری", d: "خانواده‌هایی که به ما اعتماد کرده‌اند" },
            { icon: Fish, t: "۲۰+ گونه", d: "از ماهی‌های شمال تا میگو و خاویار" },
            { icon: HeartHandshake, t: "۹۹٪ رضایت", d: "در کیفیت، وزن و زمان تحویل" },
          ].map((s, i) => (
            <Reveal key={s.t} delay={i * 90}>
              <div className="rounded-[2rem] bg-foam p-7 transition duration-500 hover:-translate-y-1 hover:shadow-soft">
                <s.icon className="h-8 w-8 text-ocean" />
                <h3 className="mt-5 text-lg font-black">{s.t}</h3>
                <p className="mt-2 text-sm leading-7 text-navy/60">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-lotka py-20">
        <SectionHeading eyebrow="مسیر ما" title="ده سال، چهار مرحله‌ی مهم" />
        <ol className="relative mt-14 space-y-10 border-s-2 border-turq/30 ps-8">
          {TIMELINE.map((t, i) => (
            <Reveal key={t.year} delay={i * 100} as="li">
              <span className="absolute -start-[9px] mt-1.5 h-4 w-4 rounded-full bg-turq ring-4 ring-foam" />
              <div className="text-sm font-black text-ocean">{toFa(t.year)}</div>
              <h3 className="mt-1 text-xl font-black">{t.title}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-navy/65">{t.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container-lotka pb-24">
        <Reveal>
          <div className="grid overflow-hidden rounded-[2.5rem] bg-navy text-white lg:grid-cols-2">
            <div className="p-8 sm:p-12">
              <MapPin className="h-8 w-8 text-gold" />
              <h2 className="mt-5 text-2xl font-black sm:text-3xl">سردخانه و نمایشگاه ما در تهران</h2>
              <p className="mt-4 text-sm leading-8 text-white/70">{BRAND.address}</p>
              <ul className="mt-6 space-y-2 text-sm text-white/80">
                <li>ساعات کاری: شنبه تا پنجشنبه ۸ تا ۲۰ · جمعه ۹ تا ۱۴</li>
                <li>تلفن: {toFa(BRAND.phone)}</li>
                <li>ایمیل: {BRAND.email}</li>
              </ul>
            </div>
            <div className="relative min-h-[280px] bg-gradient-to-br from-ocean to-turq/60">
              <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
              <div className="absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-navy shadow-lift animate-pulse-ring">
                  <MapPin className="h-7 w-7" />
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
