import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Scale, Wallet, Snowflake, MapPin, Clock, ArrowRight } from "lucide-react";
import { getOrderByCode } from "@/lib/data";
import {
  ORDER_STEPS,
  STATUS_LABEL,
  formatDateTime,
  formatNumber,
  formatPrice,
  formatWeight,
  toFa,
} from "@/lib/shop";
import { Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return { title: `پیگیری سفارش ${code}` };
}

export default async function OrderTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const { code } = await params;
  const { placed } = await searchParams;
  const data = await getOrderByCode(code);
  if (!data) notFound();

  const { order, items } = data;
  const currentIndex = Math.max(0, ORDER_STEPS.findIndex((s) => s.key === order.status));
  const weighed = items.some((i) => i.finalGrams !== null);
  const diffTotal = items.reduce((sum, i) => sum + ((i.finalLineTotal ?? i.lineTotal) - i.lineTotal), 0);
  const paid = order.total;

  return (
    <div className="space-y-6">
      <Link href="/account/orders" className="inline-flex items-center gap-2 text-xs font-bold text-ocean hover:underline">
        <ArrowRight className="h-3.5 w-3.5" /> بازگشت به سفارش‌ها
      </Link>

      {placed && (
        <div className="animate-fade-up flex items-center gap-4 rounded-3xl bg-navy p-6 text-white shadow-lift">
          <CheckCircle2 className="h-10 w-10 shrink-0 text-turq" />
          <div>
            <div className="font-black">سفارش شما با موفقیت ثبت شد 🎉</div>
            <div className="text-sm text-white/70">کد پیگیری: {order.code}. نتیجه‌ی توزین نهایی را در همین صفحه خواهید دید.</div>
          </div>
        </div>
      )}

      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs text-navy/55">کد سفارش</div>
            <h2 className="text-2xl font-black">{order.code}</h2>
            <div className="mt-1 text-xs text-navy/55">ثبت‌شده در {formatDateTime(order.createdAt)}</div>
          </div>
          <Badge tone={order.status === "delivered" ? "turq" : "navy"} className="!px-4 !py-2 !text-xs">
            {STATUS_LABEL[order.status]}
          </Badge>
        </div>

        <ol className="mt-10 grid gap-6 sm:grid-cols-5">
          {ORDER_STEPS.map((s, i) => {
            const done = i <= currentIndex;
            const isCurrent = i === currentIndex;
            return (
              <li key={s.key} className="relative flex items-center gap-3 sm:flex-col sm:text-center">
                {i < ORDER_STEPS.length - 1 && (
                  <span className={`absolute top-5 hidden h-0.5 w-full sm:block ${i < currentIndex ? "bg-turq" : "bg-navy/10"} start-1/2`} />
                )}
                <span
                  className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-black transition ${
                    done ? "bg-navy text-white" : "bg-foam text-navy/35 ring-1 ring-navy/10"
                  } ${isCurrent ? "animate-pulse-ring" : ""}`}
                >
                  {done ? toFa(i + 1) : toFa(i + 1)}
                </span>
                <span className={`text-xs font-bold ${done ? "text-navy" : "text-navy/40"}`}>{s.label}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 grid gap-4 rounded-3xl bg-foam p-6 text-sm sm:grid-cols-3">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
            <div>
              <div className="font-bold">{order.recipientName}</div>
              <div className="text-xs leading-6 text-navy/65">{order.province}، {order.city}، {order.address}</div>
            </div>
          </div>
          <div className="flex gap-3">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
            <div>
              <div className="font-bold">{order.shippingMethod}</div>
              <div className="text-xs text-navy/65">{order.deliveryWindow ?? "طبق زمان‌بندی پیک"}</div>
            </div>
          </div>
          <div className="flex gap-3">
            <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
            <div>
              <div className="font-bold">زنجیره‌ی سرد</div>
              <div className="text-xs text-navy/65">بسته‌بندی یخ‌دار و کارتن عایق</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-navy/5 p-6">
          <h3 className="font-black">اقلام سفارش و توزین</h3>
          {weighed && (
            <span className="inline-flex items-center gap-2 rounded-full bg-turq-soft px-3 py-1 text-xs font-bold text-ocean">
              <Scale className="h-3.5 w-3.5" /> توزین نهایی انجام شد
            </span>
          )}
        </div>
        <div className="divide-y divide-navy/5">
          {items.map((item) => {
            const finalGrams = item.finalGrams;
            const diff = item.finalLineTotal !== null ? item.finalLineTotal - item.lineTotal : 0;
            return (
              <div key={item.id} className="grid gap-4 p-6 sm:grid-cols-12 sm:items-center">
                <div className="sm:col-span-5">
                  <div className="font-black">{item.name}</div>
                  <div className="mt-1 text-xs leading-6 text-navy/55">{item.variantLabel}</div>
                  <div className="text-xs text-navy/50">تعداد: {toFa(item.quantity)}</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs sm:col-span-4">
                  <div className="rounded-2xl bg-foam p-3">
                    <div className="text-navy/50">وزن اعلام‌شده</div>
                    <div className="mt-1 font-black">{formatWeight(item.estimatedGrams * item.quantity)}</div>
                  </div>
                  <div className={`rounded-2xl p-3 ${finalGrams !== null ? "bg-turq-soft" : "bg-foam"}`}>
                    <div className="text-navy/50">وزن نهایی توزین</div>
                    <div className="mt-1 font-black">{finalGrams !== null ? formatWeight(finalGrams * item.quantity) : "در انتظار توزین"}</div>
                  </div>
                </div>
                <div className="text-end sm:col-span-3">
                  <div className="font-black">{formatPrice(item.finalLineTotal ?? item.lineTotal)}</div>
                  {diff !== 0 && (
                    <div className={`mt-1 text-xs font-bold ${diff < 0 ? "text-ocean" : "text-coral"}`}>
                      {diff < 0 ? "کاهش" : "افزایش"} {formatNumber(Math.abs(diff))} تومان
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <h3 className="mb-4 font-black">تسویه‌ی مبلغ</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-navy/60">جمع کالاها (وزن اولیه)</dt><dd className="font-bold">{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-navy/60">هزینه‌ی ارسال</dt><dd className="font-bold">{order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)}</dd></div>
            {order.walletUsed > 0 && (
              <div className="flex justify-between text-ocean"><dt>پرداخت از کیف پول</dt><dd className="font-bold">− {formatPrice(order.walletUsed)}</dd></div>
            )}
            {weighed && (
              <div className={`flex justify-between ${diffTotal < 0 ? "text-ocean" : "text-coral"}`}>
                <dt>مابه‌التفاوت وزن نهایی</dt>
                <dd className="font-bold">{diffTotal === 0 ? "بدون تغییر" : `${diffTotal < 0 ? "− " : "+ "}${formatPrice(Math.abs(diffTotal))}`}</dd>
              </div>
            )}
          </dl>
          <div className="mt-4 flex justify-between border-t border-navy/10 pt-4 text-base">
            <span className="font-black">مبلغ پرداختی</span>
            <span className="font-black">{formatPrice(paid)}</span>
          </div>
          <p className="mt-3 text-xs text-navy/50">روش پرداخت: {order.paymentMethod === "online" ? "پرداخت آنلاین" : "پرداخت در محل"}</p>
        </div>

        <div className="rounded-[2rem] bg-navy p-6 text-white lg:col-span-5">
          <Wallet className="h-7 w-7 text-gold" />
          <h3 className="mt-4 font-black">تفاوت وزن و کیف پول</h3>
          <p className="mt-3 text-sm leading-7 text-white/70">
            {!weighed
              ? "پس از توزین نهایی بسته‌ها، اگر وزن واقعی با وزن اعلام‌شده تفاوت داشته باشد، مابه‌التفاوت به کیف پول شما اعمال می‌شود."
              : diffTotal < 0
                ? `به‌دلیل کمتر بودن وزن واقعی، مبلغ ${formatPrice(Math.abs(diffTotal))} به کیف پول شما اضافه شد.`
                : diffTotal > 0
                  ? `به‌دلیل بیشتر بودن وزن واقعی، مبلغ ${formatPrice(diffTotal)} از کیف پول شما کسر شد.`
                  : "وزن واقعی با وزن اعلام‌شده برابر است و تغییری در مبلغ ایجاد نشد."}
          </p>
          <Link href="/account/wallet" className="btn-accent mt-6 !py-2.5 text-xs">مشاهده‌ی کیف پول</Link>
        </div>
      </div>
    </div>
  );
}
