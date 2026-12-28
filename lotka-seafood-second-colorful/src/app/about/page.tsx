import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, Reveal, SectionHeading } from "@/components/ui";
import { toFa } from "@/lib/format";
import { IMG } from "@/lib/seed-data";

export const metadata: Metadata = {
  title: "درباره لوتکا",
  description: "داستان ۱۰ ساله لوتکا؛ از بازار ماهی تا فروشگاه آنلاین پروتئین تازه.",
};

const timeline = [
  { year: "۱۳۹۴", title: "شروع با یک دکه در بازار ماهی", text: "لوتکا با یک دکه کوچک در بازار ماهی تهران و فروش مستقیم به رستوران‌ها آغاز شد." },
  { year: "۱۳۹۷", title: "راه‌اندازی سردخانه و خط فرآوری", text: "با احداث سردخانه ۰ تا ۴ درجه و خط تمیزکاری، بسته‌بندی استاندارد آغاز شد." },
  { year: "۱۴۰۰", title: "شروع فروش آنلاین", text: "فروشگاه آنلاین لوتکا با ارسال همان روز در تهران راه‌اندازی شد." },
  { year: "۱۴۰۲", title: "طراحی سیستم توزین و کیف پول", text: "برای شفافیت کامل، سیستم توزین دقیق و تسویه خودکار وزن با کیف پول راه‌اندازی شد." },
  { year: "۱۴۰۵", title: "بیش از ۱۲ هزار خانواده", text: "امروز بیش از ۱۲ هزار خانواده و ۳۰۰ رستوران پروتئین خود را از لوتکا تهیه می‌کنند." },
];

const values = [
  { icon: "🐟", title: "تازگی بدون سازش", text: "اگر محصولی تازه نباشد، وارد سبد لوتکا نمی‌شود؛ هر بچته پیش از پلمب بازرسی می‌شود." },
  { icon: "⚖️", title: "صداقت در توزین", text: "وزن واقعی روی برچسب. اختلاف وزن با کیف پول تسویه می‌شود، نه با تقریب." },
  { icon: "🤝", title: "پشتیبانی واقعی", text: "کارشناسان ما خودشان آشپزخانه‌دارد؛ راهنمایی پخت و انتخاب، بخشی از خدمت ماست." },
  { icon: "🌍", title: "احترام به دریا", text: "فقط از صید مجاز و مزارع گواهی‌شده تأمین می‌کنیم و ضایعات را به حداقل می‌رسانیم." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "درباره لوتکا" }]} />

      <section className="mb-16 grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-seafoam-50 px-4 py-1.5 text-[11px] font-bold text-ocean-600">
            ۱۰ سال تجربه در تأمین پروتئین تازه
          </span>
          <h1 className="text-balance mt-5 text-3xl font-black leading-[1.35] text-navy-900 md:text-4xl">
            ما عاشق دریاییم؛ و باور داریم غذای خوب از مواد اولیه تازه شروع می‌شود
          </h1>
          <p className="mt-5 text-[14px] leading-8 text-navy-800/70">
            لوتکا از یک دکه کوچک در بازار ماهی تهران شروع شد؛ جایی که هر روز صبح، صید تازه را از بندر
            می‌دیدیم و به آشپزخانه‌های تهران می‌رساندیم. امروز همان مسیر را با استانداردهای حرفه‌ای‌تر طی
            می‌کنیم: زنجیره سرد کامل، بسته‌بندی ایزوترم، توزین دقیق و برچسب اطلاعاتی شفاف روی هر بسته.
          </p>
          <p className="mt-4 text-[14px] leading-8 text-navy-800/70">
            تیم ما از کارشناسان شیلات، دامپزشک و آشپز تشکیل شده است. ما انتخاب برش، نگهداری و روش پخت را
            با شما در میان می‌گذاریم تا نتیجه، همان چیزی باشد که روی میز خانواده شما می‌ارزد.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-2xl bg-navy-800 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-ocean-600"
            >
              مشاهده محصولات
            </Link>
            <Link
              href="/contact"
              className="rounded-2xl border border-navy-800/12 bg-white px-6 py-3.5 text-sm font-bold text-navy-800 transition hover:border-aqua-400"
            >
              تماس با ما
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <img src={IMG.ocean[3]} alt="صید" className="col-span-2 aspect-[16/9] rounded-[2rem] object-cover" />
          <img src={IMG.fishIce[1]} alt="ماهی تازه" className="aspect-square rounded-[1.75rem] object-cover" />
          <img src={IMG.delivery[1]} alt="ارسال" className="aspect-square rounded-[1.75rem] object-cover" />
        </div>
      </section>

      <section id="story" className="mb-16">
        <SectionHeading eyebrow="مسیر ما" title="از بازار ماهی تا خانه شما" align="center" />
        <div className="relative space-y-5 border-s-2 border-dashed border-aqua-500/40 ps-8">
          {timeline.map((item, index) => (
            <Reveal key={item.year} delay={index * 70}>
              <div className="card-lift rounded-3xl border border-navy-800/10 bg-white p-6">
                <div className="absolute -start-[13px] mt-1 grid size-6 place-items-center rounded-full bg-aqua-500 text-[10px] font-extrabold text-white">
                  ●
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-xl bg-seafoam-50 px-3 py-1 text-xs font-extrabold text-ocean-700">
                    {item.year}
                  </span>
                  <h3 className="text-sm font-extrabold text-navy-900">{item.title}</h3>
                </div>
                <p className="mt-2 text-[13px] leading-7 text-navy-800/65">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="quality" className="mb-16 rounded-[2.5rem] bg-navy-900 p-8 text-white md:p-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <span className="rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-bold text-aqua-400">
              کنترل کیفیت
            </span>
            <h2 className="mt-5 text-2xl font-extrabold md:text-3xl">پنج ایستگاه کنترل، پیش از بسته‌بندی</h2>
            <ol className="mt-6 space-y-4 text-[13px] leading-7 text-white/70">
              {[
                "بازرسی چشمی و بو در لحظه تحویل صید",
                "اندازه‌گیری دمای بدن ماهی (باید زیر ۴ درجه باشد)",
                "آب‌گیری، تمیزکاری و شست‌وشو با آب سرد",
                "برش و فرآوری طبق سفارش مشتری",
                "توزین نهایی، چاپ برچسب و پلمب در بسته ایزوترم",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-aqua-500/25 text-[10px] font-extrabold text-aqua-400">
                    {toFa(index + 1)}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <img src={IMG.fillet[2]} alt="کنترل کیفیت" className="aspect-[4/3] rounded-[2rem] object-cover" />
        </div>
      </section>

      <section className="mb-16">
        <SectionHeading eyebrow="ارزش‌های ما" title="چهار چیزی که هرگز از آن‌ها عدول نمی‌کنیم" align="center" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {values.map((value, index) => (
            <Reveal key={value.title} delay={index * 70}>
              <div className="card-lift h-full rounded-3xl border border-navy-800/10 bg-white p-6">
                <span className="grid size-12 place-items-center rounded-2xl bg-seafoam-50 text-2xl">{value.icon}</span>
                <h3 className="mt-4 text-sm font-extrabold text-navy-900">{value.title}</h3>
                <p className="mt-2 text-[12px] leading-7 text-navy-800/65">{value.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="rounded-[2.5rem] bg-gradient-to-l from-ocean-700 to-navy-900 p-8 text-center text-white md:p-12">
        <h2 className="text-2xl font-extrabold">آماده‌اید طعم تازگی را بچشید؟</h2>
        <p className="mx-auto mt-4 max-w-xl text-[13px] leading-7 text-white/70">
          سفارش امروز، تحویل امروز در تهران و کرج. ارسال رایگان برای سفارش‌های بالای ۱٫۵۰۰٫۰۰۰ تومان.
        </p>
        <Link
          href="/products"
          className="mt-7 inline-block rounded-2xl bg-aqua-500 px-8 py-4 text-sm font-extrabold text-navy-900 transition hover:bg-aqua-400"
        >
          شروع خرید
        </Link>
      </section>
    </div>
  );
}
