import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { PageHero } from "@/components/ui";
import { BRAND, toFa } from "@/lib/shop";

export const metadata = { title: "تماس با ما" };

export default function ContactPage() {
  const infos = [
    { icon: Phone, title: "تلفن پشتیبانی", value: toFa(BRAND.phone), href: `tel:${BRAND.phone}` },
    { icon: Mail, title: "ایمیل", value: BRAND.email, href: `mailto:${BRAND.email}` },
    { icon: MapPin, title: "نشانی", value: BRAND.address },
    { icon: Clock, title: "ساعات پاسخ‌گویی", value: "شنبه تا پنجشنبه ۸ تا ۲۰ · جمعه ۹ تا ۱۴" },
  ];
  return (
    <main>
      <PageHero
        eyebrow="ارتباط با ما"
        title="در خدمت شما هستیم"
        description="سوال درباره‌ی سفارش، توزین یا ارسال دارید؟ پیام بگذارید تا تیم پشتیبانی لوتکا پاسخ دهد."
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "تماس با ما" }]}
      />
      <div className="container-lotka -mt-6 grid gap-8 pb-24 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {infos.map((i) => (
            <div key={i.title} className="card flex items-start gap-4 p-6 transition hover:-translate-y-0.5 hover:shadow-soft">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-turq-soft text-ocean">
                <i.icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs font-bold text-navy/50">{i.title}</div>
                {i.href ? (
                  <a href={i.href} className="mt-1 block font-black transition hover:text-ocean">{i.value}</a>
                ) : (
                  <div className="mt-1 text-sm font-bold leading-7">{i.value}</div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="card p-6 sm:p-10 lg:col-span-7">
          <h2 className="mb-6 text-xl font-black">فرم تماس</h2>
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
