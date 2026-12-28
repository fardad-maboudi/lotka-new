import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm, LogoutButton } from "@/components/login-form";
import { EmptyState, Pill } from "@/components/ui";
import { dateFa, toFa, toman } from "@/lib/format";
import { getCurrentUser, getUserOrders } from "@/lib/queries";
import { statusLabel } from "@/lib/shipping";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "حساب کاربری" };

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="rounded-[2rem] bg-gradient-to-l from-navy-900 to-ocean-700 p-8 text-white">
            <span className="text-3xl">👤</span>
            <h1 className="mt-4 text-2xl font-extrabold">ورود به حساب لوتکا</h1>
            <p className="mt-3 text-[13px] leading-7 text-white/70">
              با حساب کاربری لوتکا می‌توانید سفارش‌ها را پیگیری کنید، موجودی کیف پول و تسویه وزن را ببینید و
              آدرس‌های خود را ذخیره کنید.
            </p>
            <ul className="mt-6 space-y-3 text-[12px] text-white/75">
              {[
                "پیگیری لحظه‌ای وضعیت سفارش",
                "کیف پول و تسویه خودکار اختلاف وزن",
                "سابقه خرید و سفارش‌های تکراری",
                "اطلاع از صید روز و پیشنهادها",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="grid size-5 place-items-center rounded-full bg-aqua-500/25 text-[10px]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[2rem] border border-navy-800/10 bg-white p-8">
            <h2 className="mb-6 text-sm font-extrabold text-navy-900">ورود با شماره موبایل</h2>
            <LoginForm />
          </div>
        </div>
      </div>
    );
  }

  const orders = await getUserOrders(user.id);
  const totalSpent = orders.reduce((sum, entry) => sum + entry.order.total, 0);
  const delivered = orders.filter((entry) => entry.order.status === "delivered").length;

  const cards = [
    { title: "موجودی کیف پول", value: toman(user.walletBalance), icon: "👛", href: "/account/wallet" },
    { title: "تعداد سفارش‌ها", value: `${toFa(orders.length)} سفارش`, icon: "🧾", href: "/account/orders" },
    { title: "مجموع خرید", value: toman(totalSpent), icon: "💳", href: "/account/orders" },
    { title: "تحویل موفق", value: `${toFa(delivered)} سفارش`, icon: "✅", href: "/account/orders" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-navy-800/10 bg-white p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-navy-800 to-ocean-600 text-xl text-white">
            {user.name.slice(0, 2)}
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-navy-900">{user.name}</h1>
            <p dir="ltr" className="mt-1 text-[12px] text-navy-800/55">
              {user.phone}
            </p>
            <p className="mt-1 text-[11px] text-navy-800/45">
              عضو لوتکا از {dateFa(user.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/account/wallet"
            className="rounded-2xl bg-navy-800 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-ocean-600"
          >
            کیف پول من
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="card-lift rounded-3xl border border-navy-800/10 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-2xl bg-seafoam-50 text-lg">{card.icon}</span>
              <span className="text-navy-800/25">←</span>
            </div>
            <div className="mt-4 text-[11px] font-bold text-navy-800/55">{card.title}</div>
            <div className="mt-1 text-base font-extrabold text-navy-900">{card.value}</div>
          </Link>
        ))}
      </div>

      <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy-900">آخرین سفارش‌ها</h2>
          <Link href="/account/orders" className="text-xs font-bold text-ocean-600 hover:underline">
            مشاهده همه ←
          </Link>
        </div>

        {orders.length === 0 ? (
          <EmptyState
            icon="🧺"
            title="هنوز سفارشی ثبت نکرده‌اید"
            description="اولین سفارش خود را ثبت کنید و تازگی لوتکا را تجربه کنید."
            action={{ href: "/products", label: "شروع خرید" }}
          />
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 4).map(({ order, items }) => {
              const status = statusLabel(order.status);
              return (
                <Link
                  key={order.id}
                  href={`/orders/${order.code}`}
                  className="card-lift flex flex-col gap-3 rounded-2xl border border-navy-800/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-navy-900">{order.code}</span>
                      <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${status.tone}`}>
                        {status.label}
                      </span>
                    </div>
                    <div className="mt-1.5 text-[11px] text-navy-800/55">
                      {dateFa(order.createdAt)} — {toFa(items.length)} قلم — {order.city}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Pill tone="slate">{toman(order.total)}</Pill>
                    <span className="text-navy-800/30">←</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          { title: "کیف پول و تسویه وزن", text: "مشاهده موجودی، شارژ و تراکنش‌های تسویه وزن", href: "/account/wallet", icon: "👛" },
          { title: "سوالات متداول", text: "پاسخ پرسش‌های رایج درباره ارسال و توزین", href: "/faq", icon: "❓" },
          { title: "شیوه ارسال", text: "شرایط ارسال، شهرها و بسته‌بندی", href: "/shipping-policy", icon: "🚚" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="card-lift rounded-3xl border border-navy-800/10 bg-white p-5"
          >
            <span className="text-2xl">{item.icon}</span>
            <div className="mt-3 text-sm font-extrabold text-navy-900">{item.title}</div>
            <p className="mt-1.5 text-[11px] leading-6 text-navy-800/55">{item.text}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
