import Link from "next/link";
import { Share2, Send, Mail, MapPin, Phone, ShieldCheck, Truck, Snowflake } from "lucide-react";
import { BRAND, toFa } from "@/lib/shop";
import { Logo } from "@/components/site-header";
import { NewsletterForm } from "@/components/newsletter-form";

const COLUMNS = [
  {
    title: "فروشگاه",
    links: [
      { href: "/categories", label: "دسته‌بندی‌ها" },
      { href: "/products", label: "همه‌ی محصولات" },
      { href: "/products?offer=1", label: "تخفیف‌ها و پیشنهادها" },
      { href: "/search?q=ماهی", label: "ماهی تازه" },
    ],
  },
  {
    title: "حساب من",
    links: [
      { href: "/account", label: "داشبورد" },
      { href: "/account/orders", label: "سفارش‌ها و پیگیری" },
      { href: "/account/wallet", label: "کیف پول" },
      { href: "/cart", label: "سبد خرید" },
    ],
  },
  {
    title: "پشتیبانی",
    links: [
      { href: "/faq", label: "سوالات متداول" },
      { href: "/shipping-policy", label: "شرایط ارسال و توزین" },
      { href: "/about", label: "درباره‌ی لوتکا" },
      { href: "/contact", label: "تماس با ما" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-12 overflow-hidden bg-navy text-white sm:mt-16 lg:mt-24">
      <div className="container-lotka relative grid gap-8 py-10 sm:gap-12 sm:py-14 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-block">
            <Logo inverted />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/70 sm:mt-5 sm:leading-8">
            از سال {toFa(BRAND.founded)} با تعهد به تازگی و کیفیت، ماهی، میگو، گوشت و مرغ را با زنجیره‌ی سرد و توزین دقیق به دست شما می‌رسانیم.
          </p>
          <div className="mt-5 flex gap-3 sm:mt-6">
            {[Share2, Send, Mail].map((Icon, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white/85"
              >
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 sm:gap-8 lg:col-span-5">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 text-sm font-bold text-turq sm:mb-4">{col.title}</h3>
              <ul className="space-y-1">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-block py-1.5 text-sm text-white/70 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-3 text-sm font-bold text-turq sm:mb-4">تماس با ما</h3>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-turq" />{BRAND.address}</li>
            <li className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-turq" /><a href={`tel:${BRAND.phone}`} className="hover:text-white">{toFa(BRAND.phone)}</a></li>
            <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-turq" /><a href={`mailto:${BRAND.email}`} className="hover:text-white">{BRAND.email}</a></li>
          </ul>
        </div>
      </div>

      <div className="container-lotka relative pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
        <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10 sm:p-8">
          <div className="grid items-center gap-5 lg:grid-cols-2 lg:gap-6">
            <div>
              <h3 className="text-lg font-black sm:text-xl">عضویت در خبرنامه‌ی لوتکا</h3>
              <p className="mt-2 text-sm leading-7 text-white/70">پیشنهادهای هفتگی، تخفیف‌های اختصاصی و اعلام ورود ماهی تازه روزانه را زودتر از دیگران دریافت کنید.</p>
            </div>
            <NewsletterForm variant="dark" />
          </div>
        </div>

        <div className="mt-6 grid gap-3 text-xs text-white/65 sm:mt-8 sm:grid-cols-3 sm:gap-4">
          <span className="inline-flex items-center gap-2"><Snowflake className="h-4 w-4 shrink-0 text-turq" /> زنجیره‌ی سرد از بسته‌بندی تا تحویل</span>
          <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-turq" /> توزین دقیق و درج وزن نهایی روی بسته</span>
          <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 shrink-0 text-turq" /> ارسال به بیش از ۳۰ استان کشور</span>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-white/55 sm:mt-10 sm:flex-row sm:gap-3 sm:pt-6">
          <span>© {toFa(2026)} {BRAND.name} — تمامی حقوق محفوظ است.</span>
          <span>ساخته‌شده با عشق به دریا 🌊</span>
        </div>
      </div>
    </footer>
  );
}
