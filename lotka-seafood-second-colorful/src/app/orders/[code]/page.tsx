import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FinalizeOrderButton } from "@/components/order-actions";
import { Breadcrumbs, Pill } from "@/components/ui";
import { dateFa, money, timeFa, toFa, toman, weight } from "@/lib/format";
import { getOrderByCode } from "@/lib/queries";
import { ORDER_STEPS, SHIPPING_METHODS, statusLabel } from "@/lib/shipping";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return { title: `سفارش ${code}` };
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const data = await getOrderByCode(code);
  if (!data) notFound();

  const { order, items } = data;
  const status = statusLabel(order.status);
  const method = SHIPPING_METHODS.find((m) => m.value === order.shippingMethod);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ href: "/account/orders", label: "سفارش‌های من" }, { label: `سفارش ${order.code}` }]} />

      {query.placed === "1" ? (
        <div className="animate-rise mb-6 rounded-3xl border border-aqua-500/40 bg-seafoam-50 p-6 text-center">
          <span className="grid size-14 mx-auto place-items-center rounded-2xl bg-white text-3xl">🎉</span>
          <h1 className="mt-4 text-lg font-extrabold text-ocean-700">سفارش شما با موفقیت ثبت شد!</h1>
          <p className="mt-2 text-[13px] leading-7 text-navy-800/65">
            کد پیگیری سفارش <span className="font-extrabold text-navy-900">{order.code}</span> است. کارشناسان لوتکا
            پیش از آماده‌سازی با شما تماس می‌گیرند و وزن نهایی پس از پلمب ثبت می‌شود.
          </p>
        </div>
      ) : null}

      <div className="mb-6 flex flex-col gap-4 rounded-[2rem] border border-navy-800/10 bg-white p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-extrabold text-navy-900">سفارش {order.code}</h1>
            <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${status.tone}`}>{status.label}</span>
          </div>
          <p className="mt-2 text-[12px] text-navy-800/55">
            ثبت شده در {dateFa(order.createdAt)} — ساعت {timeFa(order.createdAt)}
          </p>
        </div>
        <div className="text-end">
          <div className="text-[11px] text-navy-800/50">مبلغ نهایی</div>
          <div className="text-lg font-extrabold text-navy-900">{toman(order.total)}</div>
        </div>
      </div>

      {/* TIMELINE */}
      <section className="mb-6 rounded-3xl border border-navy-800/10 bg-white p-6">
        <h2 className="mb-6 text-sm font-extrabold text-navy-900">وضعیت سفارش</h2>
        {order.status === "cancelled" ? (
          <p className="rounded-2xl bg-rose-50 px-4 py-3 text-[12px] text-coral-600">این سفارش لغو شده است.</p>
        ) : (
          <ol className="grid gap-3 sm:grid-cols-4">
            {ORDER_STEPS.map((step, index) => {
              const stepNumber = index + 1;
              const done = status.step >= stepNumber;
              return (
                <li
                  key={step}
                  className={`rounded-2xl border p-4 transition ${
                    done ? "border-aqua-500/50 bg-seafoam-50" : "border-navy-800/10 bg-slate-50"
                  }`}
                >
                  <span
                    className={`grid size-7 place-items-center rounded-xl text-[11px] font-extrabold ${
                      done ? "bg-aqua-500 text-white" : "bg-white text-navy-800/40"
                    }`}
                  >
                    {toFa(stepNumber)}
                  </span>
                  <div className={`mt-2 text-xs font-extrabold ${done ? "text-ocean-700" : "text-navy-800/45"}`}>
                    {step}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
            <h2 className="mb-5 text-sm font-extrabold text-navy-900">اقلام سفارش</h2>
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex flex-col gap-3 border-b border-navy-800/8 pb-4 last:border-0 sm:flex-row">
                  <img src={item.image} alt={item.name} className="size-20 shrink-0 rounded-2xl object-cover" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-navy-900">{item.name}</span>
                      <span className="text-[11px] font-bold text-navy-800/50">× {toFa(item.quantity)}</span>
                    </div>
                    {item.variantLabel ? (
                      <div className="mt-1 text-[11px] font-bold text-navy-800/55">{item.variantLabel}</div>
                    ) : null}
                    <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] font-bold sm:grid-cols-4">
                      <span className="rounded-lg bg-seafoam-50 px-2 py-1 text-ocean-700">
                        تخمینی: {weight(item.estimatedWeightGram)}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-1 ${
                          item.finalWeightGram ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-navy-800/50"
                        }`}
                      >
                        نهایی: {item.finalWeightGram ? weight(item.finalWeightGram) : "در انتظار پلمب"}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-navy-800/60">
                        {money(item.unitPrice)} / کیلوگرم
                      </span>
                      <span className="rounded-lg bg-navy-800/5 px-2 py-1 text-navy-900">{toman(item.lineTotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
            <h2 className="mb-4 text-sm font-extrabold text-navy-900">تسویه وزن و کیف پول</h2>
            {order.weightDelta === 0 ? (
              <p className="text-[12px] leading-7 text-navy-800/65">
                اختلاف وزن این سفارش هنوز محاسبه نشده است. پس از توزین نهایی، مابه‌التفاوت این‌جا نمایش داده
                می‌شود.
              </p>
            ) : (
              <div
                className={`rounded-2xl px-5 py-4 text-[12px] leading-7 ${
                  order.weightDelta > 0 ? "bg-rose-50 text-coral-600" : "bg-seafoam-50 text-ocean-700"
                }`}
              >
                {order.weightDelta > 0
                  ? `وزن نهایی ${toman(order.weightDelta)} بیشتر از تخمین بود و از کیف پول شما کسر شد.`
                  : `وزن نهایی کمتر از تخمین بود و ${toman(Math.abs(order.weightDelta))} به کیف پول شما برگشت.`}
              </div>
            )}
            <div className="mt-5">
              <FinalizeOrderButton code={order.code} disabled={order.status === "delivered"} />
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-6">
          <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
            <h2 className="mb-5 text-sm font-extrabold text-navy-900">صورتحساب</h2>
            <dl className="space-y-3 text-[13px]">
              <div className="flex items-center justify-between">
                <dt className="text-navy-800/60">جمع کالاها</dt>
                <dd className="font-bold text-navy-900">{toman(order.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-navy-800/60">تخفیف</dt>
                <dd className="font-bold text-coral-600">− {toman(order.discountTotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-navy-800/60">هزینه ارسال</dt>
                <dd className="font-bold text-navy-900">
                  {order.shippingCost === 0 ? "رایگان" : toman(order.shippingCost)}
                </dd>
              </div>
              {order.walletUsed > 0 ? (
                <div className="flex items-center justify-between">
                  <dt className="text-navy-800/60">پرداخت از کیف پول</dt>
                  <dd className="font-bold text-aqua-600">− {toman(order.walletUsed)}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-navy-800/8 pt-3">
                <dt className="text-xs font-extrabold text-navy-800">مبلغ کل</dt>
                <dd className="text-lg font-extrabold text-navy-900">{toman(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
            <h2 className="mb-4 text-sm font-extrabold text-navy-900">اطلاعات ارسال</h2>
            <div className="space-y-2 text-[12px] leading-7 text-navy-800/70">
              <p className="font-bold text-navy-900">{order.receiver}</p>
              <p dir="ltr" className="text-start">
                {order.phone}
              </p>
              <p>
                {order.city} — {order.addressLine}
              </p>
              {order.postalCode ? <p>کد پستی: {toFa(order.postalCode)}</p> : null}
              <div className="pt-2">
                <Pill tone="aqua">{method?.title ?? "ارسال استاندارد"}</Pill>
              </div>
              {order.note ? (
                <p className="rounded-2xl bg-slate-50 px-3 py-2 text-[11px] text-navy-800/60">یادداشت: {order.note}</p>
              ) : null}
            </div>
          </section>

          <Link
            href="/account/orders"
            className="flex items-center justify-center gap-2 rounded-2xl border border-navy-800/12 bg-white px-5 py-3.5 text-xs font-bold text-navy-800/70 transition hover:border-aqua-400 hover:text-ocean-700"
          >
            بازگشت به سفارش‌های من
          </Link>
        </aside>
      </div>
    </div>
  );
}
