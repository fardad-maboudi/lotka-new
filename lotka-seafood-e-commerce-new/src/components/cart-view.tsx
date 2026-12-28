"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2, Truck, ShoppingBasket } from "lucide-react";
import { useCart } from "@/components/cart-context";
import { EmptyState } from "@/components/ui";
import { FREE_SHIPPING_HINT_THRESHOLD, formatNumber, formatPrice, formatWeight, toFa } from "@/lib/shop";

export function CartView() {
  const { items, subtotal, setQuantity, removeItem, ready } = useCart();

  if (!ready) {
    return <div className="card h-72 animate-pulse bg-white/70" />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="سبد خرید شما خالی است"
        description="با مرور دسته‌بندی‌ها، ماهی و میگوی تازه‌ی امروز را انتخاب کنید."
        action={
          <Link href="/products" className="btn-primary">
            <ShoppingBasket className="h-4 w-4" /> مشاهده‌ی محصولات
          </Link>
        }
      />
    );
  }

  const remaining = Math.max(0, FREE_SHIPPING_HINT_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_HINT_THRESHOLD) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="space-y-4 lg:col-span-8">
        <div className="card flex items-center gap-4 p-5">
          <Truck className="h-9 w-9 shrink-0 rounded-2xl bg-turq-soft p-2 text-ocean" />
          <div className="flex-1">
            <p className="text-sm font-bold">
              {remaining > 0
                ? `تا ${formatPrice(remaining)} دیگر تا ارسال رایگان به تهران فاصله دارید`
                : "تبریک! ارسال رایگان به تهران برای سفارش شما فعال شد 🎉"}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-navy/10">
              <div
                className="h-full rounded-full bg-gradient-to-l from-turq to-ocean transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {items.map((item, i) => (
          <article
            key={item.key}
            className="card flex flex-col gap-5 p-4 transition hover:shadow-soft sm:flex-row sm:items-center sm:p-5"
            style={{ animation: `fade-up 0.6s ${i * 80}ms both` }}
          >
            <Link href={`/products/${item.slug}`} className="relative h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-turq-soft sm:w-32">
              <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover transition duration-700 hover:scale-110" />
            </Link>

            <div className="flex flex-1 flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/products/${item.slug}`} className="font-black leading-snug transition hover:text-ocean">
                  {item.name}
                </Link>
                <button
                  onClick={() => removeItem(item.key)}
                  aria-label="حذف از سبد"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-navy/40 transition hover:bg-coral/10 hover:text-coral"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs leading-6 text-navy/60">{item.variantLabel}</p>
              <p className="text-xs text-navy/50">
                {formatWeight(item.grams)} هر بسته · {formatPrice(item.unitPrice)}
              </p>

              <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex h-11 items-center gap-3 rounded-full bg-foam px-1.5 ring-1 ring-navy/10">
                  <button
                    aria-label="کاهش"
                    onClick={() => setQuantity(item.key, item.quantity - 1)}
                    className="grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm transition hover:text-ocean active:scale-90"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-6 text-center font-black">{toFa(item.quantity)}</span>
                  <button
                    aria-label="افزایش"
                    onClick={() => setQuantity(item.key, item.quantity + 1)}
                    className="grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm transition hover:text-ocean active:scale-90"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="text-base font-black">{formatPrice(item.unitPrice * item.quantity)}</div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <aside className="lg:col-span-4">
        <div className="card sticky top-28 space-y-5 p-6">
          <h2 className="text-lg font-black">خلاصه‌ی سفارش</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between text-navy/70">
              <dt>جمع اقلام ({toFa(items.reduce((s, i) => s + i.quantity, 0))})</dt>
              <dd className="font-bold text-navy">{formatNumber(subtotal)} تومان</dd>
            </div>
            <div className="flex justify-between text-navy/70">
              <dt>هزینه‌ی ارسال</dt>
              <dd className="text-xs text-navy/60">در مرحله‌ی تسویه محاسبه می‌شود</dd>
            </div>
          </dl>
          <div className="flex items-end justify-between border-t border-navy/10 pt-4">
            <span className="font-bold">مبلغ قابل پرداخت (اولیه)</span>
            <span className="text-xl font-black">{formatPrice(subtotal)}</span>
          </div>
          <p className="rounded-2xl bg-sand p-3 text-[11px] leading-6 text-navy/75">
            مبلغ نهایی بر اساس وزن واقعی بسته‌ها پس از توزین تعیین می‌شود. اگر وزن کمتر یا بیشتر باشد، تفاوت به کیف پول شما اعمال می‌شود.
          </p>
          <Link href="/checkout" className="btn-primary w-full">
            ادامه‌ی خرید و تسویه <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link href="/products" className="block text-center text-xs font-bold text-ocean hover:underline">
            ادامه‌ی خرید از فروشگاه
          </Link>
        </div>
      </aside>
    </div>
  );
}
