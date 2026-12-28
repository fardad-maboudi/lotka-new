import Link from "next/link";
import { ArrowLeft, Wallet, Package, Truck } from "lucide-react";
import { getDemoUser, getUserOrders } from "@/lib/data";
import { STATUS_LABEL, formatDate, formatPrice, toFa } from "@/lib/shop";
import { Badge } from "@/components/ui";
import { ProfileSettingsForm } from "@/components/account-settings";

export const dynamic = "force-dynamic";

export const metadata = { title: "داشبورد" };

export default async function AccountDashboard() {
  const [user, orders] = await Promise.all([getDemoUser(), getUserOrders()]);
  const active = orders.find((o) => o.status !== "delivered");

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="hero-bg grain relative overflow-hidden rounded-[2rem] p-7 text-white md:col-span-1">
          <Wallet className="h-8 w-8 text-gold" />
          <div className="mt-6 text-xs text-white/65">موجودی کیف پول</div>
          <div className="mt-1 text-2xl font-black">{formatPrice(user.walletBalance)}</div>
          <Link href="/account/wallet" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-turq hover:underline">
            جزئیات کیف پول <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="card p-7 transition hover:-translate-y-1 hover:shadow-soft">
          <Package className="h-8 w-8 text-ocean" />
          <div className="mt-6 text-xs text-navy/55">کل سفارش‌ها</div>
          <div className="mt-1 text-2xl font-black">{toFa(orders.length)}</div>
        </div>
        <div className="card p-7 transition hover:-translate-y-1 hover:shadow-soft">
          <Truck className="h-8 w-8 text-ocean" />
          <div className="mt-6 text-xs text-navy/55">سفارش در جریان</div>
          <div className="mt-1 text-2xl font-black">{active ? active.code : "—"}</div>
          {active && <div className="mt-1 text-xs text-ocean">{STATUS_LABEL[active.status]}</div>}
        </div>
      </div>

      <ProfileSettingsForm
        user={{
          name: user.name,
          phone: user.phone,
          email: user.email,
          nationalCode: user.nationalCode,
        }}
      />

      <div className="card p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-black">آخرین سفارش‌ها</h2>
          <Link href="/account/orders" className="text-xs font-bold text-ocean hover:underline">همه‌ی سفارش‌ها</Link>
        </div>
        <div className="space-y-3">
          {orders.slice(0, 3).map((o) => (
            <Link
              key={o.id}
              href={`/account/orders/${o.code}`}
              className="flex flex-col gap-3 rounded-2xl border border-navy/5 bg-foam p-5 transition hover:-translate-y-0.5 hover:border-turq hover:bg-white sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="font-black">{o.code}</div>
                <div className="text-xs text-navy/55">{formatDate(o.createdAt)}</div>
              </div>
              <div className="flex items-center gap-4">
                <Badge tone={o.status === "delivered" ? "turq" : "navy"}>{STATUS_LABEL[o.status]}</Badge>
                <span className="font-black">{formatPrice(o.total)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
