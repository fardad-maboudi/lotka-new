"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, CreditCard, Loader2, Lock, MapPin, Snowflake, Truck, Wallet } from "lucide-react";
import { useCart } from "@/components/cart-context";
import {
  FREE_SHIPPING_NOTE,
  PAYMENT_METHODS,
  PROVINCES,
  SERVED_PROVINCES,
  formatNumber,
  formatPrice,
  formatWeight,
  getShippingOptions,
  toFa,
  type ShippingOption,
} from "@/lib/shop";

const WINDOWS = ["امروز ۱۶ تا ۲۰", "فردا ۹ تا ۱۲", "فردا ۱۲ تا ۱۶", "فردا ۱۶ تا ۲۰"];

type Form = {
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  note: string;
};

const inputClass = "input";

export function CheckoutForm({ walletBalance, defaults }: { walletBalance: number; defaults: Partial<Form> }) {
  const router = useRouter();
  const { items, subtotal, clear, ready } = useCart();
  const [form, setForm] = useState<Form>({
    recipientName: defaults.recipientName ?? "",
    phone: defaults.phone ?? "",
    province: defaults.province ?? "تهران",
    city: defaults.city ?? "تهران",
    address: defaults.address ?? "",
    postalCode: defaults.postalCode ?? "",
    note: defaults.note ?? "",
  });
  const [shippingId, setShippingId] = useState<ShippingOption["id"]>("standard");
  const [windowValue, setWindowValue] = useState(WINDOWS[1]);
  const [payment, setPayment] = useState<string>("online");
  const [useWallet, setUseWallet] = useState(walletBalance > 0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options = useMemo(() => getShippingOptions(form.province, subtotal), [form.province, subtotal]);
  const selected = options.find((o) => o.id === shippingId);
  const shippingCost = selected?.available ? selected.cost : 0;
  const payable = subtotal + shippingCost;
  const walletUsed = useWallet ? Math.min(walletBalance, payable) : 0;
  const toPay = payable - walletUsed;
  const served = Boolean(SERVED_PROVINCES[form.province]);
  const totalWeight = items.reduce((s, i) => s + i.grams * i.quantity, 0);

  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function pickProvince(p: string) {
    update("province", p);
    const next = getShippingOptions(p, subtotal);
    if (!next.find((o) => o.id === shippingId)?.available) {
      const fallback = next.find((o) => o.available);
      if (fallback) setShippingId(fallback.id);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("سبد خرید شما خالی است.");
      return;
    }
    if (!selected?.available) {
      setError("روش ارسال انتخاب‌شده برای این آدرس فعال نیست.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, variantIds: i.variantIds, quantity: i.quantity })),
          ...form,
          shippingMethod: shippingId,
          deliveryWindow: shippingId === "scheduled" ? windowValue : undefined,
          paymentMethod: payment,
          useWallet,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "خطا در ثبت سفارش");
      clear();
      router.push(`/account/orders/${data.code}?placed=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت سفارش");
      setSubmitting(false);
    }
  }

  if (ready && items.length === 0) {
    return (
      <div className="card mx-auto max-w-lg p-10 text-center">
        <h2 className="text-xl font-black">سبد خرید شما خالی است</h2>
        <p className="mt-2 text-sm text-navy/60">برای ثبت سفارش ابتدا محصولی به سبد اضافه کنید.</p>
        <Link href="/products" className="btn-primary mt-6">مشاهده‌ی محصولات</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <section className="card p-6 sm:p-8">
          <h2 className="mb-6 flex items-center gap-3 text-lg font-black">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-sm text-white">۱</span>
            اطلاعات گیرنده و آدرس
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-xs font-bold text-navy/70">
              نام و نام خانوادگی گیرنده
              <input required className={inputClass} value={form.recipientName} onChange={(e) => update("recipientName", e.target.value)} />
            </label>
            <label className="grid gap-2 text-xs font-bold text-navy/70">
              شماره موبایل
              <input required inputMode="numeric" dir="ltr" placeholder="09121234567" className={inputClass} value={form.phone} onChange={(e) => update("phone", e.target.value)} />
            </label>
            <label className="grid gap-2 text-xs font-bold text-navy/70">
              استان
              <select className={inputClass} value={form.province} onChange={(e) => pickProvince(e.target.value)}>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}{SERVED_PROVINCES[p] ? "" : " (خارج از پوشش)"}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-xs font-bold text-navy/70">
              شهر
              <input required className={inputClass} value={form.city} onChange={(e) => update("city", e.target.value)} />
            </label>
            <label className="grid gap-2 text-xs font-bold text-navy/70 sm:col-span-2">
              نشانی کامل
              <textarea required rows={3} className={inputClass} value={form.address} onChange={(e) => update("address", e.target.value)} />
            </label>
            <label className="grid gap-2 text-xs font-bold text-navy/70">
              کد پستی (۱۰ رقم)
              <input required inputMode="numeric" dir="ltr" maxLength={10} className={inputClass} value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} />
            </label>
            <label className="grid gap-2 text-xs font-bold text-navy/70">
              توضیحات برای پیک (اختیاری)
              <input className={inputClass} value={form.note} onChange={(e) => update("note", e.target.value)} />
            </label>
          </div>
          {!served && (
            <p className="mt-5 flex gap-2 rounded-2xl bg-coral/10 p-4 text-xs leading-6 text-coral">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              متأسفانه هنوز ارسال به «{form.province}» را پوشش نمی‌دهیم. لطفاً استان دیگری انتخاب کنید یا با پشتیبانی تماس بگیرید.
            </p>
          )}
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="mb-2 flex items-center gap-3 text-lg font-black">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-sm text-white">۲</span>
            روش ارسال
          </h2>
          <p className="mb-6 text-xs leading-6 text-navy/55">{FREE_SHIPPING_NOTE}</p>
          <div className="grid gap-3">
            {options.map((opt) => {
              const active = shippingId === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-start gap-4 rounded-3xl border p-4 transition duration-300 ${
                    !opt.available
                      ? "cursor-not-allowed border-navy/5 bg-navy/[0.03] opacity-60"
                      : active
                        ? "border-navy bg-white shadow-soft ring-4 ring-turq/15"
                        : "border-navy/10 bg-white hover:-translate-y-0.5 hover:border-turq"
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    className="sr-only"
                    disabled={!opt.available}
                    checked={active}
                    onChange={() => setShippingId(opt.id)}
                  />
                  <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${active ? "border-navy" : "border-navy/25"}`}>
                    {active && <span className="h-2.5 w-2.5 rounded-full bg-navy" />}
                  </span>
                  <span className="flex-1">
                    <span className="flex flex-wrap items-center gap-2 font-black">
                      {opt.label}
                      {opt.freeShipping && (
                        <span className="rounded-full bg-turq-soft px-2 py-0.5 text-[11px] text-ocean">ارسال رایگان</span>
                      )}
                    </span>
                    <span className="mt-1 block text-xs leading-6 text-navy/60">{opt.description}</span>
                    <span className="mt-1 block text-xs text-navy/50">زمان تحویل: {opt.eta}</span>
                    {!opt.available && opt.reason && (
                      <span className="mt-1 block text-xs font-bold text-coral">{opt.reason}</span>
                    )}
                  </span>
                  <span className="shrink-0 text-sm font-black">
                    {!opt.available ? "—" : opt.cost === 0 ? "رایگان" : `${formatNumber(opt.cost)} ت`}
                  </span>
                </label>
              );
            })}
          </div>

          {shippingId === "scheduled" && selected?.available && (
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {WINDOWS.map((w) => (
                <button
                  type="button"
                  key={w}
                  onClick={() => setWindowValue(w)}
                  className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                    windowValue === w ? "border-navy bg-navy text-white" : "border-navy/10 bg-white hover:border-turq"
                  }`}
                >
                  <Truck className="me-2 inline h-4 w-4" /> {w}
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-foam p-4 text-xs leading-6 text-navy/70">
            <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
            هر سفارش در بسته‌بندی یخ‌دار و کارتن عایق ارسال می‌شود. وزن نهایی بسته‌ها پس از توزین ثبت و کیف پول شما بر اساس آن تسویه می‌شود.
          </div>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="mb-6 flex items-center gap-3 text-lg font-black">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-sm text-white">۳</span>
            پرداخت
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {PAYMENT_METHODS.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center gap-3 rounded-3xl border p-4 transition ${
                  payment === m.id ? "border-navy bg-white shadow-soft ring-4 ring-turq/15" : "border-navy/10 bg-white hover:border-turq"
                }`}
              >
                <input type="radio" className="sr-only" name="payment" checked={payment === m.id} onChange={() => setPayment(m.id)} />
                <CreditCard className="h-5 w-5 text-ocean" />
                <span>
                  <span className="block text-sm font-black">{m.label}</span>
                  <span className="block text-xs text-navy/55">{m.description}</span>
                </span>
              </label>
            ))}
          </div>

          <label className="mt-6 flex cursor-pointer items-center justify-between gap-4 rounded-3xl bg-sand p-5">
            <span className="flex items-center gap-3">
              <Wallet className="h-6 w-6 text-navy" />
              <span>
                <span className="block text-sm font-black">استفاده از کیف پول</span>
                <span className="block text-xs text-navy/65">موجودی: {formatPrice(walletBalance)}</span>
              </span>
            </span>
            <input
              type="checkbox"
              className="h-5 w-5 accent-navy"
              checked={useWallet}
              disabled={walletBalance <= 0}
              onChange={(e) => setUseWallet(e.target.checked)}
            />
          </label>
        </section>
      </div>

      <aside className="lg:col-span-5">
        <div className="card sticky top-28 space-y-5 p-6 sm:p-8">
          <h2 className="text-lg font-black">خلاصه‌ی سفارش</h2>
          <ul className="max-h-72 space-y-3 overflow-auto pe-1">
            {items.map((i) => (
              <li key={i.key} className="flex gap-3">
                <img src={i.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{i.name}</p>
                  <p className="truncate text-[11px] text-navy/55">{i.variantLabel}</p>
                  <p className="text-xs text-navy/60">{toFa(i.quantity)} بسته · {formatWeight(i.grams * i.quantity)}</p>
                </div>
                <span className="shrink-0 text-sm font-bold">{formatNumber(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
          </ul>

          <dl className="space-y-3 border-t border-navy/10 pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-navy/65">جمع کل کالاها</dt><dd className="font-bold">{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-navy/65">هزینه‌ی ارسال</dt><dd className="font-bold">{shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}</dd></div>
            {walletUsed > 0 && (
              <div className="flex justify-between text-ocean"><dt>پرداخت از کیف پول</dt><dd className="font-bold">− {formatPrice(walletUsed)}</dd></div>
            )}
          </dl>
          <div className="flex items-end justify-between border-t border-navy/10 pt-4">
            <span className="font-black">مبلغ قابل پرداخت</span>
            <span className="text-2xl font-black">{formatPrice(toPay)}</span>
          </div>
          <p className="text-[11px] text-navy/50">وزن کل تقریبی: {formatWeight(totalWeight)} · مالیات بر ارزش افزوده شامل قیمت است.</p>

          {error && (
            <p className="flex gap-2 rounded-2xl bg-coral/10 p-3 text-xs font-semibold text-coral">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
            </p>
          )}

          <button type="submit" disabled={submitting || !served || !selected?.available} className="btn-primary w-full !py-4 text-base">
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />}
            {submitting ? "در حال ثبت سفارش..." : `ثبت سفارش و پرداخت · ${formatPrice(toPay)}`}
          </button>
          <p className="flex items-center justify-center gap-2 text-[11px] text-navy/50">
            <CheckCircle2 className="h-3.5 w-3.5 text-ocean" /> پرداخت امن و حفاظت‌شده با SSL
          </p>
          <MapPin className="hidden" />
        </div>
      </aside>
    </form>
  );
}
