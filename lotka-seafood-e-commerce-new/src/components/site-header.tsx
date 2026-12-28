"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ShoppingBag, User, Search, Menu, X, Phone } from "lucide-react";
import { useCart } from "@/components/cart-context";
import { BRAND, toFa } from "@/lib/shop";

const NAV = [
  { href: "/", label: "خانه" },
  { href: "/categories", label: "دسته‌بندی‌ها" },
  { href: "/products", label: "همه‌ی محصولات" },
  { href: "/about", label: "درباره‌ی لوتکا" },
  { href: "/faq", label: "سوالات متداول" },
  { href: "/contact", label: "تماس با ما" },
];

export function Logo({ className = "", inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-navy to-ocean shadow-lg ring-1 ring-white/10 sm:h-10 sm:w-10">
        <svg viewBox="0 0 40 40" className="h-5 w-5 text-turq sm:h-6 sm:w-6" aria-hidden>
          <path d="M6 22c5-7 12-9 18-5l6-5v12l-6-5c-6 4-13 2-18 1z" fill="currentColor" />
          <circle cx="27" cy="19" r="1.6" fill="#0a2540" />
          <path d="M6 27c3 1.5 6 1.5 9 0s6-1.5 9 0 6 1.5 10 0" stroke="#d7f5f4" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className={`block text-lg font-black sm:text-xl ${inverted ? "text-white" : "text-navy"}`}>{BRAND.name}</span>
        <span className={`mt-1 hidden text-[10px] font-semibold tracking-wide min-[380px]:block ${inverted ? "text-turq" : "text-ocean"}`}>
          {BRAND.latin} · آبزیان تازه
        </span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [popKey, setPopKey] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (count > 0) setPopKey((k) => k + 1);
  }, [count]);

  function submitSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-navy text-[12px] text-white/80 md:block">
        <div className="container-lotka flex h-9 items-center justify-between">
          <span>🚚 ارسال رایگان سفارش‌های بالای ۱ میلیون تومان در تهران · توزین دقیق و زنجیره‌ی سرد</span>
          <a href={`tel:${BRAND.phone}`} className="inline-flex items-center gap-2 transition hover:text-turq">
            <Phone className="h-3.5 w-3.5" /> {toFa(BRAND.phone)}
          </a>
        </div>
      </div>

      <div
        className={`pt-[env(safe-area-inset-top)] transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled ? "glass border-b border-navy/5 shadow-[0_10px_40px_-25px_rgba(10,37,64,0.4)]" : "bg-foam/90 backdrop-blur"
        }`}
      >
        <div className="container-lotka flex h-16 items-center gap-2 sm:h-18 sm:gap-4">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="باز کردن منو"
            aria-expanded={menuOpen}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-navy shadow-sm transition-[transform,color] duration-150 active:scale-[0.95] hover:text-ocean lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="mx-auto hidden items-center gap-1 lg:flex">
            {NAV.slice(0, 5).map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active ? "bg-navy text-white" : "text-navy/75 hover:bg-white hover:text-navy"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <form onSubmit={submitSearch} className="hidden w-64 xl:block" role="search">
            <div className="relative">
              <Search className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی میگو، سالمون، مرغ..."
                className="input h-11 rounded-full ps-4 pe-11"
                aria-label="جستجو"
              />
            </div>
          </form>

          <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="جستجو"
              aria-expanded={searchOpen}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-navy shadow-sm transition-[transform,color] duration-150 active:scale-[0.95] hover:text-ocean xl:hidden"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/account"
              aria-label="حساب کاربری"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-navy shadow-sm transition-[transform,color] duration-150 active:scale-[0.95] hover:-translate-y-0.5 hover:text-ocean"
            >
              <User className="h-5 w-5" />
            </Link>
            <Link
              href="/cart"
              aria-label="سبد خرید"
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-white shadow-lg transition-[transform,background-color] duration-150 active:scale-[0.95] hover:-translate-y-0.5 hover:bg-ocean"
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span
                  key={popKey}
                  className="animate-cart-pop absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-white"
                >
                  {toFa(count)}
                </span>
              )}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <form onSubmit={submitSearch} className="container-lotka pb-3 xl:hidden" role="search">
            <div className="relative">
              <Search className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/40" />
              <input
                autoFocus
                type="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی محصول..."
                aria-label="جستجوی محصول"
                className="input h-12 rounded-full ps-4 pe-11 text-base sm:text-sm"
              />
            </div>
          </form>
        )}

        {menuOpen && (
          <div className="glass max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-navy/5 lg:hidden">
            <nav className="container-lotka flex flex-col gap-1 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl px-4 py-3 text-sm font-semibold text-navy transition hover:bg-turq-soft hover:text-ocean"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/account/orders" className="rounded-2xl px-4 py-3 text-sm font-semibold text-navy transition hover:bg-turq-soft hover:text-ocean">
                پیگیری سفارش
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
