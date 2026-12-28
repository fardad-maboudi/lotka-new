import Link from "next/link";
import { Snowflake, Scale, Truck, Wallet, RotateCcw, Clock } from "lucide-react";
import { PageHero } from "@/components/ui";
import { FREE_SHIPPING_NOTE, PROVINCES, SERVED_PROVINCES, formatNumber, toFa } from "@/lib/shop";

export const metadata = { title: "شرایط ارسال و توزین" };

export default function ShippingPolicyPage() {
  const rows = Object.entries(SERVED_PROVINCES);
  return (
    <main>
      <PageHero
        eyebrow="شرایط خرید"
        title="شرایط ارسال، توزین و بازگشت وجه"
        description="همه‌ی جزئیات مربوط به مناطق ارسال، هزینه‌ها، زمان تحویل و سیاست توزین را در یک صفحه ببینید."
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "شرایط ارسال" }]}
      />

      <div className="container-lotka -mt-6 space-y-8 pb-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Truck, t: "ارسال رایگان", d: FREE_SHIPPING_NOTE },
            { icon: Snowflake, t: "زنجیره‌ی سرد", d: "تمام محصولات تازه با یخ طبیعی یا ژل‌پک و کارتن عایق ارسال می‌شوند. دمای بسته در لحظه‌ی تحویل باید زیر ۸ درجه باشد." },
            { icon: Scale, t: "توزین دقیق", d: "کالاهای وزن متغیر پس از بسته‌بندی توزین و وزن واقعی روی برچسب درج می‌شود." },
            { icon: Wallet, t: "تسویه با کیف پول", d: "اگر وزن واقعی کمتر باشد، تفاوت به کیف پول شما اضافه می‌شود. اگر بیشتر باشد، از کیف پول کسر یا هنگام تحویل دریافت می‌شود." },
            { icon: Clock, t: "زمان تحویل", d: "پیک همان‌روز در تهران (سفارش تا ساعت ۱۲). ارسال عادی ۱ تا ۶ روز کاری بسته به استان. بازه‌ی زمانی دلخواه برای تهران و البرز." },
            { icon: RotateCcw, t: "بازگشت وجه", d: "در صورت مغایرت کیفیت یا تحویل محصول خراب، ظرف ۲۴ ساعت گزارش دهید تا مبلغ به کیف پول یا حساب شما بازگردانده شود." },
          ].map((c) => (
            <div key={c.t} className="card p-7 transition duration-500 hover:-translate-y-1 hover:shadow-lift">
              <c.icon className="h-8 w-8 text-ocean" />
              <h2 className="mt-5 text-lg font-black">{c.t}</h2>
              <p className="mt-3 text-sm leading-7 text-navy/65">{c.d}</p>
            </div>
          ))}
        </div>

        <section className="card overflow-hidden">
          <div className="border-b border-navy/5 p-7">
            <h2 className="text-xl font-black">مناطق پوشش ارسال و هزینه‌ها</h2>
            <p className="mt-2 text-sm text-navy/60">هزینه‌ی ارسال عادی برای هر استان؛ سفارش‌های بالاتر از حد نصاب، ارسال رایگان دارند.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-foam text-xs text-navy/60">
                <tr>
                  <th className="px-6 py-4 text-start font-bold">استان</th>
                  <th className="px-6 py-4 text-start font-bold">هزینه‌ی ارسال</th>
                  <th className="px-6 py-4 text-start font-bold">ارسال رایگان از</th>
                  <th className="px-6 py-4 text-start font-bold">زمان تحویل</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, z]) => (
                  <tr key={name} className="border-t border-navy/5 transition hover:bg-turq-soft/40">
                    <td className="px-6 py-4 font-bold">{name}</td>
                    <td className="px-6 py-4">{formatNumber(z.cost)} تومان</td>
                    <td className="px-6 py-4">{formatNumber(z.freeFrom)} تومان</td>
                    <td className="px-6 py-4 text-navy/70">{z.days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-navy/5 bg-foam p-6 text-xs leading-7 text-navy/60">
            سایر استان‌ها ({toFa(PROVINCES.length - rows.length)} استان) در حال حاضر تحت پوشش نیستند. برای اطلاع از امکان ارسال با{" "}
            <Link href="/contact" className="font-bold text-ocean underline-offset-4 hover:underline">پشتیبانی</Link> تماس بگیرید.
          </p>
        </section>
      </div>
    </main>
  );
}
