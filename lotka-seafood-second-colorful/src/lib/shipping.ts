import type { ShippingZone } from "@/db/schema";
import { hoursLabel, toFa } from "./format";
import { FREE_SHIPPING_THRESHOLD } from "./pricing";

export const SHIPPING_METHODS = [
  {
    value: "standard",
    title: "ارسال استاندارد لوتکا",
    description: "بسته‌بندی ایزوترم + یخ خشک، تحویل در بازه زمانی انتخابی",
  },
  {
    value: "express",
    title: "ارسال اکسپرس (پرسرعت)",
    description: "اولویت آماده‌سازی و ارسال فوری با پیک اختصاصی",
  },
  {
    value: "same-day",
    title: "ارسال همان روز",
    description: "فقط تهران و کرج، برای سفارش‌های ثبت‌شده تا ساعت ۱۲",
  },
] as const;

export type ShippingMethodValue = (typeof SHIPPING_METHODS)[number]["value"];

export type ZoneLike = Pick<
  ShippingZone,
  | "city"
  | "zone"
  | "standardCost"
  | "expressCost"
  | "expressAvailable"
  | "sameDayAvailable"
  | "freeThreshold"
  | "minHours"
  | "maxHours"
  | "isAvailable"
  | "note"
>;

export function isShippingMethod(value: string): value is ShippingMethodValue {
  return SHIPPING_METHODS.some((m) => m.value === value);
}

export function shippingCost(
  zone: Pick<
    ShippingZone,
    "standardCost" | "expressCost" | "sameDayAvailable" | "expressAvailable" | "freeThreshold" | "isAvailable"
  >,
  method: string,
  subtotal: number,
): number {
  if (!zone.isAvailable) return -1;
  const threshold = zone.freeThreshold || FREE_SHIPPING_THRESHOLD;
  if (method === "standard") return subtotal >= threshold ? 0 : zone.standardCost;
  if (method === "express") {
    if (!zone.expressAvailable) return -1;
    return zone.expressCost;
  }
  if (method === "same-day") {
    if (!zone.sameDayAvailable) return -1;
    return zone.expressCost + 50000;
  }
  return -1;
}

export function zoneEta(zone: Pick<ShippingZone, "minHours" | "maxHours">): string {
  if (zone.minHours === 0 && zone.maxHours === 0) return "—";
  return `${hoursLabel(zone.minHours)} تا ${hoursLabel(zone.maxHours)}`;
}

export function methodEta(zone: Pick<ShippingZone, "minHours" | "maxHours">, method: string): string {
  if (method === "express") {
    const min = Math.max(1, Math.round(zone.minHours / 3));
    const max = Math.max(min + 1, Math.round(zone.maxHours / 3));
    return `${hoursLabel(min)} تا ${hoursLabel(max)}`;
  }
  if (method === "same-day") return "همان روز (قبل از ساعت ۲۱)";
  return zoneEta(zone);
}

export function freeShippingProgress(subtotal: number): { percent: number; remaining: number } {
  const target = FREE_SHIPPING_THRESHOLD;
  const percent = Math.min(100, Math.round((subtotal / target) * 100));
  return { percent, remaining: Math.max(0, target - subtotal) };
}

export function orderCode(): string {
  return `LTK-${Math.floor(10000 + Math.random() * 89999)}`;
}

export const PAYMENT_METHODS = [
  { value: "online", title: "پرداخت آنلاین", description: "کارت‌های عضو شاپرک، درگاه امن" },
  { value: "wallet", title: "پرداخت با کیف پول", description: "استفاده از موجودی کیف پول لوتکا" },
  { value: "cod", title: "پرداخت در محل", description: "فقط تهران و کرج، پرداخت کارت‌خوان سیار" },
] as const;

export function statusLabel(status: string): { label: string; tone: string; step: number } {
  switch (status) {
    case "processing":
      return { label: "در حال پردازش", tone: "bg-amber-100 text-amber-800", step: 1 };
    case "weighed":
      return { label: "توزین و بسته‌بندی نهایی", tone: "bg-sky-100 text-sky-800", step: 2 };
    case "shipped":
      return { label: "ارسال شد", tone: "bg-indigo-100 text-indigo-800", step: 3 };
    case "delivered":
      return { label: "تحویل داده شد", tone: "bg-emerald-100 text-emerald-800", step: 4 };
    case "cancelled":
      return { label: "لغو شده", tone: "bg-rose-100 text-rose-700", step: 0 };
    default:
      return { label: toFa(status), tone: "bg-slate-100 text-slate-700", step: 0 };
  }
}

export const ORDER_STEPS = ["ثبت سفارش", "پردازش و توزین", "ارسال", "تحویل"];
