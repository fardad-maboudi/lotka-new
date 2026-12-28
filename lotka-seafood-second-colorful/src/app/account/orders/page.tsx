import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, EmptyState, Pill } from "@/components/ui";
import { dateFa, toFa, toman } from "@/lib/format";
import { getCurrentUser, getUserOrders } from "@/lib/queries";
import { statusLabel } from "@/lib/shipping";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "سفارش‌های من" };

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="🔐"
          title="برای مشاهده سفارش‌ها وارد حساب شوید"
          description="با شماره موبایل خود در چند ثانیه وارد حساب لوتکا شوید."
          action={{ href: "/account", label: "ورود به حساب" }}
        />
      </div>
    );
  }

  const orders = await getUserOrders(user.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ href: "/account", label: "حساب کاربری" }, { label: "سفارش‌ها" }]} />

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">سفارش‌های من</h1>
          <p className="mt-2 text-[13px] text-navy-800/60">
            {toFa(orders.length)} سفارش — پیگیری وضعیت، توزین نهایی و تسویه کیف پول
          </p>
        </div>
        <Link
          href="/products"
          className="rounded-2xl bg-navy-800 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-ocean-600"
        >
          سفارش جدید
        </Link>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="سفارشی ثبت نشده است"
          description="اولین خرید خود را از محصولات تازه لوتکا شروع کنید."
          action={{ href: "/products", label: "مشاهده محصولات" }}
        />
      ) : (
        <div className="space-y-4">
          {orders.map(({ order, items }) => {
            const status = statusLabel(order.status);
            return (
              <Link
                key={order.id}
                href={`/orders/${order.code}`}
                className="card-lift block rounded-3xl border border-navy-800/10 bg-white p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-navy-900">{order.code}</span>
                      <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${status.tone}`}>
                        {status.label}
                      </span>
                      {order.weightDelta !== 0 ? (
                        <Pill tone={order.weightDelta > 0 ? "coral" : "aqua"}>
                          {order.weightDelta > 0 ? "کسر" : "برگشت"} کیف پول
                        </Pill>
                      ) : null}
                    </div>
                    <div className="mt-2 text-[11px] text-navy-800/55">
                      {dateFa(order.createdAt)} — {order.city} — {toFa(items.length)} قلم
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3 space-x-reverse">
                      {items.slice(0, 4).map((item) => (
                        <img
                          key={item.id}
                          src={item.image}
                          alt={item.name}
                          className="size-11 rounded-2xl border-2 border-white object-cover"
                        />
                      ))}
                    </div>
                    <div className="text-end">
                      <div className="text-[11px] text-navy-800/50">مبلغ کل</div>
                      <div className="text-sm font-extrabold text-navy-900">{toman(order.total)}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-[11px] font-bold text-ocean-600">
                  مشاهده جزئیات و پیگیری
                  <span>←</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
