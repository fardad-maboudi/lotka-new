import Link from "next/link";
import { toFa } from "@/lib/format";
import { NewsletterForm } from "./newsletter-form";

const columns = [
  {
    title: "خرید از لوتکا",
    links: [
      { href: "/products", label: "همه محصولات" },
      { href: "/products?category=fish", label: "ماهی" },
      { href: "/products?category=shrimp", label: "میگو" },
      { href: "/products?category=smoked-fish", label: "ماهی دودی" },
      { href: "/products?category=chicken", label: "مرغ و طیور" },
      { href: "/products?category=meat", label: "گوشت قرمز" },
      { href: "/products?category=caviar", label: "خاویار" },
    ],
  },
  {
    title: "خدمات مشتریان",
    links: [
      { href: "/faq", label: "سوالات متداول" },
      { href: "/shipping-policy", label: "شیوه ارسال و مرجوعی" },
      { href: "/account/orders", label: "پیگیری سفارش" },
      { href: "/account/wallet", label: "کیف پول و تسویه وزن" },
      { href: "/contact", label: "تماس با ما" },
    ],
  },
  {
    title: "لوتکا",
    links: [
      { href: "/about", label: "درباره ما" },
      { href: "/about#story", label: "داستان لوتکا" },
      { href: "/about#quality", label: "کنترل کیفیت" },
      { href: "/categories", label: "دسته‌بندی‌ها" },
      { href: "/search", label: "جستجو" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-navy-900 text-white">
      <div className="wave-strip h-2 bg-gradient-to-l from-aqua-500 via-ocean-600 to-navy-900" />
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-aqua-500 text-navy-900 text-xl">🐟</span>
              <span>
                <span className="block text-xl font-extrabold">لوتکا</span>
                <span className="text-[10px] font-bold tracking-[0.2em] text-aqua-400">LOTKA SEAFOOD</span>
              </span>
            </div>
            <p className="mt-5 max-w-sm text-[13px] leading-7 text-white/65">
              لوتکا فروشگاه آنلاین پروتئین تازه است؛ از صید روز و دامداری‌های منتخب تا میز شما، با بسته‌بندی
              زنجیره سرد و توزین دقیق. ده سال تجربه در تأمین و توزیع مواد پروتئینی سالم.
            </p>
            <div className="mt-6 space-y-2 text-[13px] text-white/70">
              <p>📍 تهران، خیابان ولیعصر، بالاتر از میدان ونک، ساختمان نسیم، طبقه ۴</p>
              <p>
                ☎ {toFa("021-91008800")} — {toFa("۰۸")} تا {toFa("۲۱")}
              </p>
              <p dir="ltr" className="text-start">
                ✉ support@lotka.ir
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {["اینماد", "ساماندهی", "پرداخت امن", "عضو اتحادیه"].map((badge) => (
                <span
                  key={badge}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-white/70"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 text-sm font-extrabold text-aqua-400">{column.title}</h3>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="text-[13px] text-white/65 transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-white/10 bg-gradient-to-l from-white/5 to-transparent p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-md">
              <h3 className="text-base font-extrabold">خبرنامه صید روز لوتکا</h3>
              <p className="mt-2 text-[13px] leading-6 text-white/60">
                هر هفته خبر صید تازه، پیشنهاد شف و دستور پخت‌های ساده را دریافت کنید.
              </p>
            </div>
            <div className="md:w-[420px]">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-white/45 md:flex-row">
          <span>© {toFa(1405)} لوتکا — تمام حقوق محفوظ است.</span>
          <span className="flex items-center gap-4">
            <span>طراحی و توسعه با ❤️ برای دریا</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
