import Link from "next/link";
import type { Metadata } from "next";
import { FaqAccordion } from "@/components/faq-accordion";
import { Breadcrumbs } from "@/components/ui";
import { getFaqs } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "سوالات متداول",
  description: "پاسخ پرسش‌های رایج درباره سفارش، توزین، کیف پول، ارسال و بسته‌بندی محصولات لوتکا.",
};

export default async function FaqPage() {
  const faqs = await getFaqs();
  const categories = [...new Set(faqs.map((faq) => faq.category))];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "سوالات متداول" }]} />

      <div className="mb-10 rounded-[2.5rem] bg-gradient-to-l from-navy-900 to-ocean-700 p-8 text-white md:p-10">
        <span className="rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-bold text-aqua-400">
          مرکز راهنمایی لوتکا
        </span>
        <h1 className="mt-5 text-2xl font-black md:text-3xl">سوالات متداول مشتریان</h1>
        <p className="mt-4 text-[13px] leading-8 text-white/70">
          پاسخ پرسش‌های رایج درباره سفارش، توزین محصولات تازه، کیف پول، ارسال و مرجوعی. اگر پاسخ خود را
          نیافتید با پشتیبانی تماس بگیرید.
        </p>
      </div>

      <FaqAccordion
        items={faqs.map((faq) => ({
          id: faq.id,
          category: faq.category,
          question: faq.question,
          answer: faq.answer,
        }))}
        categories={categories}
      />

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <h2 className="text-sm font-extrabold text-navy-900">هنوز سوالی دارید؟</h2>
          <p className="mt-2 text-[12px] leading-7 text-navy-800/65">
            کارشناسان لوتکا هر روز از ساعت ۸ تا ۲۱ پاسخگوی شما هستند.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-block rounded-2xl bg-navy-800 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-ocean-600"
          >
            تماس با پشتیبانی
          </Link>
        </div>
        <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <h2 className="text-sm font-extrabold text-navy-900">جزئیات ارسال و مرجوعی</h2>
          <p className="mt-2 text-[12px] leading-7 text-navy-800/65">
            شهرهای تحت پوشش، هزینه‌ها، شرایط ارسال رایگان و فرآیند مرجوعی را کامل بخوانید.
          </p>
          <Link
            href="/shipping-policy"
            className="mt-4 inline-block rounded-2xl border border-aqua-500/40 bg-seafoam-50 px-5 py-2.5 text-xs font-extrabold text-ocean-700"
          >
            شیوه ارسال و مرجوعی
          </Link>
        </div>
      </div>
    </div>
  );
}
