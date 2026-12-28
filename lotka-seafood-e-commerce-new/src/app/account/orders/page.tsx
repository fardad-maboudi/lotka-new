import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { getUserOrders } from "@/lib/data";
import { STATUS_LABEL, formatDate, formatPrice, toFa } from "@/lib/shop";
import { Badge, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "سفارش‌ها" };

export default async function OrdersPage() {
  const orders = await getUserOrders();

  if (orders.length === 0) {
    return (
      <EmptyState
        title="هنوز سفارشی ثبت نکرده‌اید"
        description="اولین سفارش تازه‌ی خود را ثبت کنید."
        action={<Link href="/products" className="btn-primary">خرید از فروشگاه</Link>}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black">سفارش‌های من</h2>
        <span className="text-xs text-navy/55">{toFa(orders.length)} سفارش</span>
      </div>
      {orders.map((o, i) => (
        <Link
          key={o.id}
          href={`/account/orders/${o.code}`}
          className="card group flex flex-col gap-5 p-6 transition duration-500 hover:-translate-y-1 hover:shadow-lift sm:flex-row sm:items-center"
          style={{ animation: `fade-up 0.6s ${i * 90}ms both` }}
        >
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-turq-soft text-ocean transition group-hover:bg-navy group-hover:text-turq">
            <Package className="h-6 w-6" />
          </span>
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-black">{o.code}</span>
              <Badge tone={o.status === "delivered" ? "turq" : "navy"}>{STATUS_LABEL[o.status]}</Badge>
            </div>
            <div className="text-xs text-navy/55">{formatDate(o.createdAt)} · {o.shippingMethod} · {o.city}</div>
          </div>
          <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
            <span className="text-lg font-black">{formatPrice(o.total + o.walletUsed)}</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-ocean">
              پیگیری سفارش <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
