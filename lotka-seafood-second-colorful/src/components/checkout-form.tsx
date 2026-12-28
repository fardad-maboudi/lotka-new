"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { placeOrderAction } from "@/app/actions";
import { money, toFa, toman, weight } from "@/lib/format";
import { MIN_ORDER_TOTAL } from "@/lib/pricing";
import { SHIPPING_METHODS, methodEta, shippingCost, type ZoneLike } from "@/lib/shipping";

export type CheckoutZone = ZoneLike;

export function CheckoutForm({
  zones,
  subtotal,
  discountTotal,
  itemsCount,
  weightGram,
  walletBalance,
  loggedIn,
  defaults,
}: {
  zones: CheckoutZone[];
  subtotal: number;
  discountTotal: number;
  itemsCount: number;
  weightGram: number;
  walletBalance: number;
  loggedIn: boolean;
  defaults: { receiver: string; phone: string; city: string; addressLine: string; postalCode: string };
}) {
  const [receiver, setReceiver] = useState(defaults.receiver);
  const [phone, setPhone] = useState(defaults.phone);
  const [city, setCity] = useState(defaults.city || "تهران");
  const [addressLine, setAddressLine] = useState(defaults.addressLine);
  const [postalCode, setPostalCode] = useState(defaults.postalCode);
  const [note, setNote] = useState("");
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [useWallet, setUseWallet] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const zone = useMemo(() => zones.find((z) => z.city === city) ?? null, [zones, city]);
  const cost = zone ? shippingCost(zone, shippingMethod, subtotal) : -1;
  const total = subtotal + Math.max(0, cost);
  const walletApplied = paymentMethod === "wallet" ? total : useWallet ? Math.min(walletBalance, total) : 0;
  const payable = Math.max(0, total - walletApplied);
  const cityUnavailable = zone ? !zone.isAvailable : true;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cityUnavailable) {
      setError("ارسال به شهر انتخابی در حال حاضر ممکن نیست.");
      return;
    }
    if (cost < 0) {
      setError("روش ارسال انتخابی در این شهر فعال نیست.");
      return;
    }
    setError("");
    const data = new FormData(event.currentTarget);
    data.set("city", city);
    data.set("shippingMethod", shippingMethod);
    data.set("paymentMethod", paymentMethod);
    if (useWallet && paymentMethod === "online") data.set("useWallet", "on");
    startTransition(async () => {
      const result = await placeOrderAction(data);
      if (result && !result.ok) setError(result.message);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-6">
        <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-xl bg-seafoam-50 text-xs font-extrabold text-ocean-700">
              ۱
            </span>
            <h2 className="text-sm font-extrabold text-navy-900">اطلاعات گیرنده و آدرس</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold text-navy-800/60">نام و نام خانوادگی گیرنده</span>
              <input
                name="receiver"
                value={receiver}
                onChange={(e) => setReceiver(e.target.value)}
                placeholder="مثلاً سارا محمدی"
                className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-sm outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-500/15"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold text-navy-800/60">شماره موبایل</span>
              <input
                name="phone"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xxxxxxxxx"
                className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-start text-sm outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-500/15"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-2 block text-[11px] font-bold text-navy-800/60">شهر</span>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setShippingMethod("standard");
                }}
                className="w-full rounded-2xl border border-navy-800/12 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-aqua-500"
              >
                {zones.map((item) => (
                  <option key={item.city} value={item.city} disabled={!item.isAvailable}>
                    {item.city} {item.isAvailable ? "" : "— ارسال تازه فعال نیست"}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-2 block text-[11px] font-bold text-navy-800/60">نشانی کامل</span>
              <textarea
                name="addressLine"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                rows={3}
                placeholder="خیابان، کوچه، پلاک، واحد"
                className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-sm outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-500/15"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-[11px] font-bold text-navy-800/60">کد پستی (اختیاری)</span>
              <input
                name="postalCode"
                dir="ltr"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ""))}
                className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-start text-sm outline-none focus:border-aqua-500"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold text-navy-800/60">یادداشت سفارش (اختیاری)</span>
              <input
                name="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثلاً برش فیله نازک باشد"
                className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-sm outline-none focus:border-aqua-500"
              />
            </label>
          </div>

          {cityUnavailable ? (
            <p className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-[12px] leading-6 text-coral-600">
              ⚠️ {zone?.note || "ارسال به این شهر فعال نیست."} اگر محصول منجمد یا دودی می‌خواهید، با پشتیبانی تماس
              بگیرید.
            </p>
          ) : zone?.note ? (
            <p className="mt-5 rounded-2xl bg-seafoam-50 px-4 py-3 text-[12px] leading-6 text-ocean-700">
              ℹ️ {zone.note}
            </p>
          ) : null}
        </section>

        <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-xl bg-seafoam-50 text-xs font-extrabold text-ocean-700">
              ۲
            </span>
            <h2 className="text-sm font-extrabold text-navy-900">روش ارسال</h2>
          </div>

          <div className="space-y-3">
            {SHIPPING_METHODS.map((method) => {
              const methodCost = zone ? shippingCost(zone, method.value, subtotal) : -1;
              const disabled = methodCost < 0;
              const active = shippingMethod === method.value;
              return (
                <label
                  key={method.value}
                  className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${
                    active ? "border-aqua-500 bg-seafoam-50/60" : "border-navy-800/12 hover:border-aqua-400"
                  } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  <input
                    type="radio"
                    name="shippingOption"
                    checked={active}
                    disabled={disabled}
                    onChange={() => setShippingMethod(method.value)}
                    className="mt-1 size-4 accent-aqua-600"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-navy-900">{method.title}</span>
                      <span className="text-sm font-extrabold text-ocean-700">
                        {disabled ? "غیرفعال" : methodCost === 0 ? "رایگان" : toman(methodCost)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-6 text-navy-800/60">{method.description}</p>
                    {!disabled && zone ? (
                      <p className="mt-1 text-[11px] font-bold text-aqua-600">
                        زمان تحویل: {methodEta(zone, method.value)}
                      </p>
                    ) : null}
                  </div>
                </label>
              );
            })}
          </div>

          {zone && zone.isAvailable ? (
            <p className="mt-4 rounded-2xl bg-seafoam-50 px-4 py-3 text-[11px] leading-6 text-ocean-700">
              ارسال استاندارد برای سفارش‌های بالای {toman(zone.freeThreshold)} در {zone.city} رایگان است.
            </p>
          ) : null}
        </section>

        <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-xl bg-seafoam-50 text-xs font-extrabold text-ocean-700">
              ۳
            </span>
            <h2 className="text-sm font-extrabold text-navy-900">روش پرداخت</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { value: "online", title: "پرداخت آنلاین", icon: "💳" },
              { value: "wallet", title: "کیف پول لوتکا", icon: "👛" },
              { value: "cod", title: "پرداخت در محل", icon: "🧾" },
            ].map((option) => {
              const active = paymentMethod === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPaymentMethod(option.value)}
                  className={`rounded-2xl border p-4 text-start transition ${
                    active ? "border-aqua-500 bg-seafoam-50/60" : "border-navy-800/12 hover:border-aqua-400"
                  }`}
                >
                  <span className="text-xl">{option.icon}</span>
                  <div className="mt-2 text-xs font-extrabold text-navy-900">{option.title}</div>
                  <div className="mt-1 text-[10px] text-navy-800/55">
                    {option.value === "cod" ? "فقط تهران و کرج" : "امن و فوری"}
                  </div>
                </button>
              );
            })}
          </div>

          {paymentMethod === "wallet" ? (
            <div className="mt-4 rounded-2xl bg-seafoam-50 px-4 py-3 text-[12px] leading-6 text-ocean-700">
              موجودی کیف پول شما {toman(walletBalance)} است. {walletBalance < total ? "برای این سفارش کافی نیست." : "کافی است."}
            </div>
          ) : null}

          {loggedIn && walletBalance > 0 && paymentMethod === "online" ? (
            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-2xl border border-navy-800/12 px-4 py-3">
              <span className="text-[12px] font-bold text-navy-800/75">
                استفاده از موجودی کیف پول ({toman(walletBalance)})
              </span>
              <input
                type="checkbox"
                checked={useWallet}
                onChange={(e) => setUseWallet(e.target.checked)}
                className="size-4 accent-aqua-600"
              />
            </label>
          ) : null}

          {!loggedIn ? (
            <p className="mt-4 text-[11px] leading-6 text-navy-800/55">
              برای استفاده از کیف پول،{" "}
              <Link href="/account" className="font-bold text-ocean-600 hover:underline">
                وارد حساب کاربری
              </Link>{" "}
              شوید.
            </p>
          ) : null}
        </section>
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-32">
        <div className="rounded-3xl border border-navy-800/10 bg-white p-6">
          <h2 className="mb-5 text-sm font-extrabold text-navy-900">صورتحساب نهایی</h2>

          <dl className="space-y-3 text-[13px]">
            <div className="flex items-center justify-between">
              <dt className="text-navy-800/60">تعداد اقلام</dt>
              <dd className="font-bold text-navy-900">{toFa(itemsCount)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-navy-800/60">وزن تقریبی</dt>
              <dd className="font-bold text-navy-900">{weight(weightGram)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-navy-800/60">جمع کالاها</dt>
              <dd className="font-bold text-navy-900">{toman(subtotal + discountTotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-navy-800/60">تخفیف</dt>
              <dd className="font-bold text-coral-600">− {toman(discountTotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-navy-800/60">هزینه ارسال</dt>
              <dd className="font-bold text-navy-900">
                {cityUnavailable ? "—" : cost < 0 ? "—" : cost === 0 ? "رایگان" : toman(cost)}
              </dd>
            </div>
            {walletApplied > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-navy-800/60">کیف پول</dt>
                <dd className="font-bold text-aqua-600">− {toman(walletApplied)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-navy-800/8 pt-3">
              <dt className="text-xs font-extrabold text-navy-800">مبلغ نهایی</dt>
              <dd className="text-lg font-extrabold text-navy-900">{toman(total)}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-2xl bg-sand-50 px-4 py-3 text-[11px] leading-6 text-amber-800">
            ⚖️ مبلغ نهایی بر پایه وزن تخمینی است. اختلاف توزین نهایی (حداکثر ۵٪) در کیف پول شما تسویه می‌شود.
          </p>

          {error ? (
            <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-[12px] leading-6 text-coral-600">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={pending || subtotal < MIN_ORDER_TOTAL}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-800 px-6 py-4 text-sm font-extrabold text-white transition hover:bg-ocean-600 disabled:opacity-50"
          >
            {pending ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                در حال ثبت سفارش…
              </>
            ) : (
              `پرداخت و ثبت سفارش${payable > 0 ? ` (${money(payable)} تومان)` : ""}`
            )}
          </button>

          <p className="mt-3 text-center text-[10px] leading-5 text-navy-800/45">
            با ثبت سفارش، شرایط ارسال و سیاست توزین لوتکا را می‌پذیرید.
          </p>
        </div>
      </aside>
    </form>
  );
}
