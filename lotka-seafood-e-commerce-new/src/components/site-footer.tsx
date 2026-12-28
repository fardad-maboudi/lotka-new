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
    <footer className="relative mt-24 overflow-hidden bg-navy text-white">
      <div className="container-lotka relative grid gap-12 py-14 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-block">
            <Logo />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-8 text-white/65">
            از سال {toFa(BRAND.founded)} با تعهد به تازگی و کیفیت، ماهی، میگو، گوشت و مرغ را با زنجیره‌ی سرد و توزین دقیق به دست شما می‌رسانیم.
          </p>
          <div className="mt-6 flex gap-3">
            {[Share2, Send, Mail].map((Icon, i) => (
              <span
                key={i}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:-translate-y-0.5 hover:bg-turq hover:text-navy"
              >
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-4 text-sm font-bold text-turq">{col.title}</h3>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-white/65 transition hover:text-white hover:ps-1">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-4 text-sm font-bold text-turq">تماس با ما</h3>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-turq" />{BRAND.address}</li>
            <li className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-turq" />{toFa(BRAND.phone)}</li>
            <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-turq" />{BRAND.email}</li>
          </ul>
        </div>
      </div>

      <div className="container-lotka relative pb-12">
        <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-xl font-black">عضویت در خبرنامه‌ی لوتکا</h3>
              <p className="mt-2 text-sm text-white/65">پیشنهادهای هفتگی، تخفیف‌های اختصاصی و اعلام ورود ماهی تازه روزانه را زودتر از دیگران دریافت کنید.</p>
            </div>
            <NewsletterForm variant="dark" />
          </div>
        </div>

        <div className="mt-8 grid gap-4 text-xs text-white/60 sm:grid-cols-3">
          <span className="inline-flex items-center gap-2"><Snowflake className="h-4 w-4 text-turq" /> زنجیره‌ی سرد از بسته‌بندی تا تحویل</span>
          <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-turq" /> توزین دقیق و درج وزن نهایی روی بسته</span>
          <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-turq" /> ارسال به بیش از ۳۰ استان کشور</span>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <span>© {toFa(2026)} {BRAND.name} — تمامی حقوق محفوظ است.</span>
          <span>ساخته‌شده با عشق به دریا 🌊</span>
        </div>
      </div>
    </footer>
  );
}
