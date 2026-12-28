import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, Reveal, SectionHeading } from "@/components/ui";
import { money, toFa, toman } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { getZones } from "@/lib/queries";
import { zoneEta } from "@/lib/shipping";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "شیوه ارسال و مرجوعی",
  description: "شرایط ارسال، شهرهای تحت پوشش، هزینه‌ها، بسته‌بندی زنجیره سرد و سیاست مرجوعی لوتکا.",
};

const steps = [
  { icon: "🧾", title: "ثبت و تأیید سفارش", text: "سفارش شما ثبت و موجودی و تازگی محصول توسط کارشناس تأیید می‌شود." },
  { icon: "🔪", title: "فرآوری و برش", text: "تمیزکاری، برش و بسته‌بندی وکیوم مطابق انتخاب شما انجام می‌شود." },
  { icon: "⚖️", title: "توزین نهایی و پلمب", text: "وزن دقیق روی برچسب درج و بسته پلمب می‌شود؛ اختلاف وزن در کیف پول تسویه می‌گردد." },
  { icon: "🧊", title: "بسته‌بندی ایزوترم", text: "محصول همراه یخ خشک در کیسه ایزوترم سه‌لایه قرار می‌گیرد." },
  { icon: "🚚", title: "ارسال و تحویل", text: "پیک اختصاصی لوتکا سفارش را در بازه انتخابی تحویل می‌دهد." },
];

export default async function ShippingPolicyPage() {
  const zones = await getZones();
  const available = zones.filter((zone) => zone.isAvailable);
  const unavailable = zones.filter((zone) => !zone.isAvailable);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ label: "شیوه ارسال" }]} />

      <div className="mb-12 rounded-[2.5rem] bg-gradient-to-l from-navy-900 to-ocean-700 p-8 text-white md:p-10">
        <span className="rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-bold text-aqua-400">
          زنجیره سرد لوتکا
        </span>
        <h1 className="mt-5 text-2xl font-black md:text-3xl">شیوه ارسال، هزینه‌ها و مرجوعی</h1>
        <p className="mt-4 max-w-2xl text-[13px] leading-8 text-white/70">
          محصولات تازه حساس‌اند؛ برای همین ارسال لوتکا فقط به شهرهایی انجام می‌شود که مسیر آن‌ها در بازه
          ایمن زنجیره سرد قرار دارد. در جدول پایین می‌توانید شهر خود را بررسی کنید.
        </p>
      </div>

      <section className="mb-14">
        <SectionHeading eyebrow="فرآیند" title="از سفارش تا درب منزل، پنج مرحله" />
        <div className="grid gap-4 md:grid-cols-5">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 60}>
              <div className="card-lift h-full rounded-3xl border border-navy-800/10 bg-white p-5">
                <span className="text-2xl">{step.icon}</span>
                <div className="mt-3 text-[11px] font-extrabold text-aqua-600">مرحله {toFa(index + 1)}</div>
                <h3 className="mt-1 text-[13px] font-extrabold text-navy-900">{step.title}</h3>
                <p className="mt-2 text-[11px] leading-6 text-navy-800/60">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mb-14">
        <SectionHeading
          eyebrow="شهرهای تحت پوشش"
          title="هزینه و زمان ارسال بر اساس شهر"
          description="هزینه‌ها بر اساس مسیر و شرایط زنجیره سرد محاسبه می‌شود."
        />
        <div className="overflow-x-auto rounded-3xl border border-navy-800/10 bg-white hide-scrollbar">
          <table className="w-full min-w-[720px] text-[12px]">
            <thead className="bg-slate-50 text-navy-800/60">
              <tr>
                <th className="py-3.5 pe-4 ps-5 text-start font-bold">شهر</th>
                <th className="py-3.5 text-start font-bold">منطقه</th>
                <th className="py-3.5 text-start font-bold">ارسال استاندارد</th>
                <th className="py-3.5 text-start font-bold">ارسال اکسپرس</th>
                <th className="py-3.5 text-start font-bold">زمان تحویل</th>
                <th className="py-3.5 text-end font-bold pe-5">سقف ارسال رایگان</th>
              </tr>
            </thead>
            <tbody>
              {available.map((zone) => (
                <tr key={zone.id} className="border-t border-navy-800/8">
                  <td className="py-4 pe-4 ps-5 font-extrabold text-navy-900">{zone.city}</td>
                  <td className="py-4 text-navy-800/60">{zone.zone}</td>
                  <td className="py-4 font-bold text-navy-900">{toman(zone.standardCost)}</td>
                  <td className="py-4 font-bold text-navy-900">
                    {zone.expressAvailable ? toman(zone.expressCost) : "—"}
                  </td>
                  <td className="py-4 text-navy-800/60">{zoneEta(zone)}</td>
                  <td className="py-4 pe-5 text-end font-bold text-ocean-700">
                    {zone.freeThreshold === 0 ? "—" : toman(zone.freeThreshold)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {unavailable.length ? (
          <div className="mt-5 rounded-3xl border border-rose-200 bg-rose-50 p-5">
            <h3 className="text-xs font-extrabold text-coral-600">شهرهای بدون پوشش ارسال تازه</h3>
            <ul className="mt-3 space-y-2">
              {unavailable.map((zone) => (
                <li key={zone.id} className="text-[12px] leading-7 text-coral-600">
                  <strong>{zone.city}:</strong> {zone.note}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-aqua-500/30 bg-seafoam-50 p-5">
            <h3 className="text-xs font-extrabold text-ocean-700">ارسال رایگان</h3>
            <p className="mt-2 text-[12px] leading-7 text-navy-800/70">
              در تهران و کرج، سفارش‌های بالای {money(FREE_SHIPPING_THRESHOLD)} تومان ارسال استاندارد رایگان
              دارند.
            </p>
          </div>
          <div className="rounded-3xl border border-navy-800/10 bg-white p-5">
            <h3 className="text-xs font-extrabold text-navy-900">ارسال همان روز</h3>
            <p className="mt-2 text-[12px] leading-7 text-navy-800/70">
              سفارش‌های ثبت‌شده تا ساعت {toFa(12)} در تهران و کرج، همان روز و پیش از ساعت {toFa(21)} تحویل
              می‌شوند.
            </p>
          </div>
          <div className="rounded-3xl border border-navy-800/10 bg-white p-5">
            <h3 className="text-xs font-extrabold text-navy-900">بازه تحویل</h3>
            <p className="mt-2 text-[12px] leading-7 text-navy-800/70">
              در مرحله تسویه حساب می‌توانید بازه زمانی دلخواه را انتخاب کنید؛ پیشنهاد ما بازه‌های ۳ ساعته
              است.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-14 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <h2 className="mb-4 text-sm font-extrabold text-navy-900">🧊 بسته‌بندی زنجیره سرد</h2>
          <ul className="space-y-3 text-[12px] leading-7 text-navy-800/70">
            {[
              "کیسه ایزوترم سه‌لایه با لایه آلومینیومی و ضخامت ۴۰ میلیمتر",
              "یخ خشک فود گریید به میزان محاسبه‌شده بر اساس وزن و مسیر",
              "بسته‌بندی وکیوم برای برش‌های فیله و محصولات دودی",
              "برچسب اطلاعاتی شامل وزن، قیمت واحد، قیمت نهایی، تاریخ بسته‌بندی و بارکد",
              "جعبه مقوایی مقاوم برای حمل خاویار و محصولات لوکس",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-aqua-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <h2 className="mb-4 text-sm font-extrabold text-navy-900">↩️ سیاست مرجوعی</h2>
          <ul className="space-y-3 text-[12px] leading-7 text-navy-800/70">
            {[
              "در صورت مشاهده مشکل کیفیت، پیش از مصرف و حداکثر تا ۶ ساعت پس از تحویل با پشتیبانی تماس بگیرید.",
              "بررسی انجام و در صورت تأیید، مبلغ به کیف پول شما برگشت داده می‌شود یا محصول جایگزین ارسال می‌شود.",
              "اختلاف وزن زیر ۵ درصد، طبیعی و از طریق کیف پول تسویه می‌شود؛ نه موضوع مرجوعی.",
              "به دلیل ماهیت فاسدشدنی، مرجوعی محصولات پس از خروج از زنجیره سرد پذیرفته نمی‌شود.",
              "خاویارهای دربست تنها در صورت آسیب بسته‌بندی و ارسال بازگردانده می‌شوند.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-[2.5rem] bg-gradient-to-l from-ocean-700 to-navy-900 p-8 text-center text-white">
        <h2 className="text-xl font-extrabold">سوالی درباره ارسال دارید؟</h2>
        <p className="mx-auto mt-3 max-w-lg text-[13px] leading-7 text-white/70">
          کارشناسان لوتکا درباره پوشش شهر شما، هزینه و زمان تحویل پاسخ می‌دهند.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-block rounded-2xl bg-aqua-500 px-7 py-3.5 text-sm font-extrabold text-navy-900 transition hover:bg-aqua-400"
        >
          تماس با پشتیبانی
        </Link>
      </section>
    </div>
  );
}
