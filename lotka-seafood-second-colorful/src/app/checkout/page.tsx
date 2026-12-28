import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";
import { Breadcrumbs, EmptyState } from "@/components/ui";
import { getCart, getCurrentUser, getZones } from "@/lib/queries";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "تسویه حساب" };

export default async function CheckoutPage() {
  const sessionId = await getSessionId();
  const [cart, zones, user] = await Promise.all([getCart(sessionId), getZones(), getCurrentUser()]);

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="🧾"
          title="سبد خرید شما خالی است"
          description="برای تسویه حساب ابتدا چند محصول به سبد اضافه کنید."
          action={{ href: "/products", label: "رفتن به فروشگاه" }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs items={[{ href: "/cart", label: "سبد خرید" }, { label: "تسویه حساب" }]} />

      <div className="mb-8 flex flex-col gap-3 rounded-[2rem] bg-gradient-to-l from-navy-900 to-ocean-700 p-6 text-white md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-extrabold md:text-2xl">تسویه حساب و پرداخت</h1>
          <p className="mt-2 text-[13px] text-white/70">
            آدرس، روش ارسال و پرداخت را انتخاب کنید. سفارش شما با کد پیگیری ثبت می‌شود.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-bold">
          <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5">🔒 پرداخت امن</span>
          <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5">❄️ بسته‌بندی زنجیره سرد</span>
        </div>
      </div>

      {!user ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-aqua-500/30 bg-seafoam-50 px-5 py-4">
          <p className="text-[12px] leading-6 text-ocean-700">
            برای استفاده از کیف پول، پیگیری سفارش و سابقه خرید، وارد حساب کاربری شوید.
          </p>
          <Link
            href="/account"
            className="rounded-2xl bg-navy-800 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-ocean-600"
          >
            ورود / ثبت‌نام
          </Link>
        </div>
      ) : null}

      <CheckoutForm
        zones={zones.map((zone) => ({
          city: zone.city,
          zone: zone.zone,
          standardCost: zone.standardCost,
          expressCost: zone.expressCost,
          expressAvailable: zone.expressAvailable,
          sameDayAvailable: zone.sameDayAvailable,
          freeThreshold: zone.freeThreshold,
          minHours: zone.minHours,
          maxHours: zone.maxHours,
          isAvailable: zone.isAvailable,
          note: zone.note,
        }))}
        subtotal={cart.subtotal}
        discountTotal={cart.discountTotal}
        itemsCount={cart.itemsCount}
        weightGram={cart.weightGram}
        walletBalance={user?.walletBalance ?? 0}
        loggedIn={Boolean(user)}
        defaults={{
          receiver: user?.name ?? "",
          phone: user?.phone ?? "",
          city: "تهران",
          addressLine: "",
          postalCode: "",
        }}
      />
    </div>
  );
}
