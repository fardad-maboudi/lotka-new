import Link from "next/link";
import type { Metadata } from "next";
import { CartLines } from "@/components/cart-lines";
import { Breadcrumbs, EmptyState } from "@/components/ui";
import { money, toFa, toman, weight } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, MIN_ORDER_TOTAL } from "@/lib/pricing";
import { freeShippingProgress } from "@/lib/shipping";
import { getCart } from "@/lib/queries";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "سبد خرید" };

export default async function CartPage() {
  const sessionId = await getSessionId();
  const cart = await getCart(sessionId);
  const progress = freeShippingProgress(cart.subtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs items={[{ label: "سبد خرید" }]} />
      <h1 className="mb-8 text-2xl font-extrabold text-navy-900">سبد خرید شما</h1>

      {cart.lines.length === 0 ? (
        <EmptyState
          icon="🧺"
          title="سبد خرید خالی است"
          description="از دسته‌بندی‌های لوتکا محصول انتخاب کنید و به سبد اضافه کنید."
          action={{ href: "/products", label: "شروع خرید" }}
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="mb-4 rounded-3xl border border-navy-800/10 bg-white p-4">
              <div className="mb-2 flex items-center justify-between text-[11px] font-bold">
                <span className="text-navy-800/60">
                  {progress.remaining === 0
                    ? "🎉 ارسال استاندارد شما رایگان شد"
                    : `تا ارسال رایگان ${money(progress.remaining)} تومان مانده`}
                </span>
                <span className="text-ocean-700">{toFa(progress.percent)}٪</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-aqua-500 to-ocean-600 transition-all duration-700"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>

            <CartLines
              lines={cart.lines.map((line) => ({
                itemId: line.itemId,
                slug: line.product.slug,
                name: line.product.name,
                image: line.image,
                variantLabel: line.variant ? `${line.variant.group}: ${line.variant.label}` : "",
                quantity: line.quantity,
                weightGram: line.pricing.weightGram,
                unitPrice: line.pricing.unitPrice,
                gross: line.pricing.gross,
                lineTotal: line.lineTotal,
                discount: line.pricing.discount,
                isVariableWeight: line.product.isVariableWeight,
                stock: line.product.stock,
                barcode: line.product.barcode,
              }))}
            />
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-32">
            <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
              <h2 className="mb-5 text-sm font-extrabold text-navy-900">خلاصه سفارش</h2>

              <dl className="space-y-3 text-[13px]">
                <div className="flex items-center justify-between">
                  <dt className="text-navy-800/60">تعداد اقلام</dt>
                  <dd className="font-bold text-navy-900">{toFa(cart.itemsCount)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-navy-800/60">وزن تقریبی</dt>
                  <dd className="font-bold text-navy-900">{weight(cart.weightGram)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-navy-800/60">جمع کالاها</dt>
                  <dd className="font-bold text-navy-900">{toman(cart.subtotal + cart.discountTotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-navy-800/60">تخفیف</dt>
                  <dd className="font-bold text-coral-600">− {toman(cart.discountTotal)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-navy-800/8 pt-3">
                  <dt className="text-xs font-extrabold text-navy-800">مبلغ قابل پرداخت</dt>
                  <dd className="text-lg font-extrabold text-navy-900">{toman(cart.subtotal)}</dd>
                </div>
              </dl>

              <p className="mt-4 rounded-2xl bg-sand-50 px-4 py-3 text-[11px] leading-6 text-amber-800">
                هزینه ارسال پس از انتخاب شهر و روش ارسال در مرحله بعد محاسبه می‌شود.
              </p>

              {cart.subtotal < MIN_ORDER_TOTAL ? (
                <p className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-[11px] leading-6 text-coral-600">
                  حداقل مبلغ سفارش {toman(MIN_ORDER_TOTAL)} است؛ {toman(MIN_ORDER_TOTAL - cart.subtotal)} تا باقی
                  مانده.
                </p>
              ) : null}

              <Link
                href="/checkout"
                className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-navy-800 px-6 py-4 text-sm font-extrabold text-white transition hover:bg-ocean-600"
              >
                ادامه و تسویه حساب ←
              </Link>
              <Link
                href="/products"
                className="mt-3 block text-center text-xs font-bold text-navy-800/55 hover:text-ocean-600"
              >
                افزودن محصول دیگر
              </Link>
            </div>

            <div className="rounded-3xl border border-navy-800/10 bg-white p-5">
              <h3 className="text-xs font-extrabold text-navy-900">⚖️ درباره وزن متغیر</h3>
              <p className="mt-2 text-[11px] leading-6 text-navy-800/60">
                وزن محصولات تازه تخمینی است. پس از پلمب، وزن دقیق روی برچسب درج می‌شود و مابه‌التفاوت به‌صورت
                خودکار در کیف پول لوتکا تسویه می‌شود.
              </p>
              <p className="mt-3 text-[11px] font-bold text-ocean-700">
                آستانه ارسال رایگان: {money(FREE_SHIPPING_THRESHOLD)} تومان
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
