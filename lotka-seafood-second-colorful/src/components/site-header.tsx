"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { money, toFa } from "@/lib/format";
import { useCart } from "./cart-provider";

type NavCategory = { slug: string; name: string; emoji: string };

const quickLinks = [
  { href: "/categories", label: "دسته‌بندی‌ها" },
  { href: "/products", label: "همه محصولات" },
  { href: "/about", label: "درباره لوتکا" },
  { href: "/faq", label: "سوالات متداول" },
  { href: "/shipping-policy", label: "شیوه ارسال" },
  { href: "/contact", label: "تماس با ما" },
];

export function LotkaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="relative grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-navy-800 to-ocean-600 shadow-lg shadow-navy-900/20">
        <svg viewBox="0 0 32 32" className="size-6" fill="none" aria-hidden>
          <path
            d="M3 17c4.5-6.5 11-9.5 18-8.5 3.4.5 6 2.6 8 5.5-2 2.9-4.6 5-8 5.5-7 1-13.5-2-18-8.5Z"
            fill="#2dd4bf"
          />
          <path d="M13 8.5 15.5 3l3 4.2-5.5 1.3Z" fill="#2dd4bf" />
          <circle cx="7.5" cy="15" r="1.6" fill="#062a45" />
          <path d="M3 22c5 3 11 3.6 16.5 1.2" stroke="#2dd4bf" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M7 26c4 2 8.5 2.4 12.5.9" stroke="#14b8a6" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block text-xl font-extrabold tracking-tight text-navy-900">لوتکا</span>
        {!compact ? (
          <span className="mt-1 block text-[10px] font-bold tracking-[0.2em] text-ocean-600">LOTKA SEAFOOD</span>
        ) : null}
      </span>
    </Link>
  );
}

export function SiteHeader({
  categories,
  userName,
}: {
  categories: NavCategory[];
  userName: string | null;
}) {
  const { itemsCount } = useCart();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/products");
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="wave-strip bg-gradient-to-l from-navy-900 via-navy-800 to-ocean-700 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px] font-bold md:text-xs">
          <span className="flex items-center gap-2">
            🧊 ارسال رایگان سفارش‌های بالای {money(1500000)} تومان در تهران و کرج
          </span>
          <span className="flex items-center gap-4">
            <a href="tel:02191008800" className="hover:text-aqua-400">
              ☎ {toFa("021-91008800")}
            </a>
            <span className="hidden sm:inline">۷ روز هفته، {toFa("۸")} صبح تا {toFa("۲۱")}</span>
          </span>
        </div>
      </div>

      <div
        className={`border-b transition-all duration-300 ${
          scrolled ? "glass border-navy-800/10 shadow-[0_10px_30px_-24px_rgba(6,42,69,0.6)]" : "border-transparent bg-white"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-xl border border-navy-800/12 text-navy-800 lg:hidden"
            aria-label="منو"
          >
            <span className="flex flex-col gap-1">
              <span className="block h-0.5 w-5 rounded bg-current" />
              <span className="block h-0.5 w-3.5 rounded bg-current" />
              <span className="block h-0.5 w-5 rounded bg-current" />
            </span>
          </button>

          <LotkaLogo />

          <form onSubmit={submitSearch} className="relative mx-auto hidden flex-1 max-w-xl lg:block">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در ماهی، میگو، خاویار، گوشت…"
              className="w-full rounded-2xl border border-navy-800/12 bg-seafoam-50/60 py-3 pe-4 ps-12 text-sm outline-none transition focus:border-aqua-500 focus:bg-white focus:ring-4 focus:ring-aqua-500/15"
            />
            <span className="pointer-events-none absolute inset-y-0 start-4 grid place-items-center text-navy-800/40">
              🔍
            </span>
          </form>

          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <Link
              href="/account"
              className="hidden items-center gap-2 rounded-2xl border border-navy-800/12 px-4 py-2.5 text-xs font-bold text-navy-800 transition hover:border-aqua-500 hover:text-ocean-700 sm:flex"
            >
              <span>👤</span>
              <span className="max-w-24 truncate">{userName ?? "ورود / حساب من"}</span>
            </Link>
            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-2xl bg-navy-800 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-ocean-600"
            >
              <span>🧺</span>
              <span className="hidden sm:inline">سبد خرید</span>
              <span className="grid min-w-6 place-items-center rounded-full bg-aqua-500 px-1.5 text-[11px] font-extrabold">
                {toFa(itemsCount)}
              </span>
            </Link>
          </div>
        </div>

        <nav className="hidden border-t border-navy-800/8 bg-white/70 lg:block">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-1.5">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                className="group flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-bold text-navy-800/80 transition hover:bg-seafoam-50 hover:text-ocean-700"
              >
                <span className="text-base">{category.emoji}</span>
                {category.name}
              </Link>
            ))}
            <span className="mx-2 h-5 w-px bg-navy-800/10" />
            <Link href="/products?discount=1" className="rounded-xl px-3 py-2 text-[13px] font-extrabold text-coral-600 transition hover:bg-rose-50">
              🔥 تخفیف‌های ویژه
            </Link>
            <Link href="/products?sort=newest" className="rounded-xl px-3 py-2 text-[13px] font-bold text-navy-800/80 transition hover:bg-seafoam-50 hover:text-ocean-700">
              تازه‌ها
            </Link>
            <span className="ms-auto flex items-center gap-3 text-[11px] font-bold text-navy-800/60">
              <span className="flex items-center gap-1">🚚 ارسال همان روز تهران</span>
              <span className="flex items-center gap-1">❄️ زنجیره سرد کامل</span>
            </span>
          </div>
        </nav>
      </div>

      {open ? (
        <div className="animate-rise border-b border-navy-800/10 bg-white px-4 pb-6 pt-4 shadow-xl lg:hidden">
          <form onSubmit={submitSearch} className="relative mb-4">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در محصولات…"
              className="w-full rounded-2xl border border-navy-800/12 bg-seafoam-50/60 py-3 pe-4 ps-11 text-sm outline-none focus:border-aqua-500"
            />
            <span className="pointer-events-none absolute inset-y-0 start-4 grid place-items-center text-navy-800/40">🔍</span>
          </form>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-2xl border border-navy-800/10 bg-seafoam-50/60 px-4 py-3 text-sm font-bold text-navy-800"
              >
                <span>{category.emoji}</span>
                {category.name}
              </Link>
            ))}
          </div>
          <div className="mt-3 grid gap-1">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-bold text-navy-800/75 hover:bg-seafoam-50"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-2xl bg-navy-800 px-4 py-3 text-center text-sm font-extrabold text-white"
            >
              👤 {userName ?? "ورود به حساب کاربری"}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
