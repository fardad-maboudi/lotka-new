import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Breadcrumbs, Reveal } from "@/components/ui";
import { toFa } from "@/lib/format";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "راه‌های ارتباط با پشتیبانی لوتکا؛ تلفن، ایمیل، شبکه‌های اجتماعی و آدرس فروشگاه.",
};

const channels = [
  { icon: "☎", title: "تلفن پشتیبانی", value: toFa("021-91008800"), hint: "هر روز ۸ تا ۲۱" },
  { icon: "✉", title: "ایمیل", value: "support@lotka.ir", hint: "پاسخ حداکثر تا ۱۲ ساعت", ltr: true },
  { icon: "💬", title: "پیام‌رسان", value: "lotka_seafood@", hint: "پاسخ سریع در واتس‌اپ و ایتا", ltr: true },
  { icon: "📍", title: "آدرس", value: "تهران، ولیعصر، بالاتر از ونک، ساختمان نسیم، طبقه ۴", hint: "بازدید با هماهنگی" },
];

const departments = [
  { title: "پیگیری سفارش", phone: "داخلی ۱" },
  { title: "کیفیت و مرجوعی", phone: "داخلی ۲" },
  { title: "عمده‌فروشی رستوران", phone: "داخلی ۳" },
  { title: "مالی و کیف پول", phone: "داخلی ۴" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "تماس با ما" }]} />

      <section className="mb-12 overflow-hidden rounded-[2.5rem] bg-gradient-to-l from-navy-900 to-ocean-700 p-8 text-white md:p-12">
        <span className="rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-bold text-aqua-400">
          پشتیبانی لوتکا
        </span>
        <h1 className="mt-5 text-2xl font-black md:text-4xl">هر سوالی دارید، بپرسید</h1>
        <p className="mt-4 max-w-2xl text-[13px] leading-8 text-white/70">
          تیم پشتیبانی لوتکا از کارشناسان شیلات و آشپز تشکیل شده است؛ از انتخاب برش مناسب تا نحوه پخت و
          پیگیری سفارش، کنار شما هستیم.
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          {channels.map((channel, index) => (
            <Reveal key={channel.title} delay={index * 60}>
              <div className="card-lift flex items-start gap-4 rounded-3xl border border-navy-800/10 bg-white p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-seafoam-50 text-lg">
                  {channel.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-navy-800/55">{channel.title}</div>
                  <div
                    dir={channel.ltr ? "ltr" : "rtl"}
                    className={`mt-1 break-words text-sm font-extrabold text-navy-900 ${channel.ltr ? "text-start" : ""}`}
                  >
                    {channel.value}
                  </div>
                  <div className="mt-1 text-[11px] text-navy-800/50">{channel.hint}</div>
                </div>
              </div>
            </Reveal>
          ))}

          <div className="rounded-3xl border border-navy-800/10 bg-white p-5">
            <h2 className="mb-3 text-sm font-extrabold text-navy-900">داخلی‌های سازمانی</h2>
            <ul className="space-y-2 text-[12px]">
              {departments.map((department) => (
                <li key={department.title} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <span className="font-bold text-navy-800/75">{department.title}</span>
                  <span className="text-[11px] text-navy-800/50">{department.phone}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-seafoam-50 p-5">
            <p className="text-[12px] leading-7 text-ocean-700">
              برای موارد فوری مانند مشکل کیفیت محصول پس از تحویل، لطفاً حداکثر تا ۶ ساعت با ما تماس بگیرید
              تا بازگشت وجه یا جایگزینی انجام شود.
            </p>
            <Link href="/faq" className="mt-3 inline-block text-[12px] font-extrabold text-ocean-700 hover:underline">
              سوالات متداول ←
            </Link>
          </div>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
