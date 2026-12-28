// Shared, pure business logic (safe to import on server and client).

export const BRAND = {
  name: "لوتکا",
  latin: "Lotka",
  slogan: "تازگی دریا، روی میز شما",
  phone: "۰۲۱-۸۸۰۰۱۲۳۴",
  email: "info@lotka.ir",
  address: "تهران، خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲۰۰",
  founded: 1395,
};

export function pexels(id: number, w = 1000, h = 800) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;
}

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFa(value: number | string): string {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function formatNumber(n: number): string {
  return toFa(Math.round(n).toLocaleString("en-US"));
}

export function formatPrice(n: number): string {
  return `${formatNumber(n)} تومان`;
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    return `${toFa(Number.isInteger(kg) ? kg : kg.toFixed(1))} کیلوگرم`;
  }
  return `${formatNumber(grams)} گرم`;
}

export function formatDate(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function formatDateTime(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/* ------------------------------ Pricing ------------------------------ */

/**
 * Price of one package.
 * pricePerKg: base toman price per kilogram
 * deltaPerKg: sum of variant adjustments (toman per kg)
 * grams: the weight of the package (nominal or chosen weight)
 * discountPercent: applied to the whole line
 * Result is rounded to 1,000 toman.
 */
export function calcPackagePrice(
  pricePerKg: number,
  deltaPerKg: number,
  grams: number,
  discountPercent = 0,
): number {
  const gross = ((pricePerKg + deltaPerKg) * grams) / 1000;
  const discounted = gross * (1 - discountPercent / 100);
  return Math.round(discounted / 1000) * 1000;
}

export function calcUnitPricePerKg(pricePerKg: number, deltaPerKg: number, discountPercent = 0) {
  return Math.round(((pricePerKg + deltaPerKg) * (1 - discountPercent / 100)) / 1000) * 1000;
}

/* ------------------------------ Shipping ----------------------------- */

export type ZoneKey = "tehran" | "near" | "far";

export const SERVED_PROVINCES: Record<string, { zone: ZoneKey; cost: number; freeFrom: number; days: string }> = {
  تهران: { zone: "tehran", cost: 45000, freeFrom: 1000000, days: "۱ تا ۲ روز کاری" },
  البرز: { zone: "near", cost: 60000, freeFrom: 1500000, days: "۲ تا ۳ روز کاری" },
  قم: { zone: "near", cost: 65000, freeFrom: 1500000, days: "۲ تا ۳ روز کاری" },
  گیلان: { zone: "far", cost: 95000, freeFrom: 3000000, days: "۳ تا ۴ روز کاری" },
  مازندران: { zone: "far", cost: 95000, freeFrom: 3000000, days: "۳ تا ۴ روز کاری" },
  اصفهان: { zone: "far", cost: 110000, freeFrom: 3000000, days: "۳ تا ۵ روز کاری" },
  "خراسان رضوی": { zone: "far", cost: 130000, freeFrom: 3500000, days: "۴ تا ۶ روز کاری" },
  فارس: { zone: "far", cost: 130000, freeFrom: 3500000, days: "۴ تا ۶ روز کاری" },
};

export const PROVINCES = [
  "تهران", "البرز", "قم", "گیلان", "مازندران", "اصفهان", "خراسان رضوی", "فارس",
  "آذربایجان شرقی", "آذربایجان غربی", "اردبیل", "بوشهر", "چهارمحال و بختیاری", "خراسان جنوبی",
  "خراسان شمالی", "خوزستان", "زنجان", "سمنان", "سیستان و بلوچستان", "کردستان", "کرمان",
  "کرمانشاه", "کهگیلویه و بویراحمد", "لرستان", "مرکزی", "همدان", "هرمزگان", "ایلام", "یزد",
  "قزوین", "کیش",
];

export type ShippingOption = {
  id: "express" | "standard" | "scheduled";
  label: string;
  description: string;
  cost: number;
  eta: string;
  available: boolean;
  reason?: string;
  freeShipping?: boolean;
};

export function getShippingOptions(province: string, subtotal: number): ShippingOption[] {
  const zone = SERVED_PROVINCES[province];
  if (!zone) {
    return [
      {
        id: "standard",
        label: "ارسال عادی",
        description: "ارسال به این استان امکان‌پذیر نیست",
        cost: 0,
        eta: "-",
        available: false,
        reason: "متأسفانه هنوز ارسال به این استان را پوشش نمی‌دهیم.",
      },
    ];
  }
  const isFree = subtotal >= zone.freeFrom;
  const standardCost = isFree ? 0 : zone.cost;
  return [
    {
      id: "express",
      label: "پیک همان‌روز",
      description: "تحویل امروز بین ۱۶ تا ۲۰ (ثبت سفارش تا ساعت ۱۲)",
      cost: 90000,
      eta: "امروز",
      available: zone.zone === "tehran",
      reason: zone.zone === "tehran" ? undefined : "فقط برای تهران در دسترس است.",
    },
    {
      id: "standard",
      label: "ارسال عادی سرد",
      description: "بسته‌بندی یخ‌دار با حفظ زنجیره سرد",
      cost: standardCost,
      eta: zone.days,
      available: true,
      freeShipping: isFree,
    },
    {
      id: "scheduled",
      label: "ارسال زمان‌بندی‌شده",
      description: "انتخاب بازه‌ی تحویل دلخواه (فقط تهران و البرز)",
      cost: zone.zone === "far" ? 0 : standardCost + 25000,
      eta: "طبق بازه انتخابی",
      available: zone.zone !== "far",
      reason: zone.zone === "far" ? "برای این استان فعال نیست." : undefined,
      freeShipping: isFree && zone.zone !== "far" ? false : undefined,
    },
  ];
}

export const FREE_SHIPPING_NOTE =
  "ارسال رایگان: تهران از ۱ میلیون تومان، البرز و قم از ۱٫۵ میلیون تومان، سایر استان‌ها از ۳ تا ۳٫۵ میلیون تومان.";

/* ------------------------------ Status ------------------------------ */

export const ORDER_STEPS = [
  { key: "pending", label: "ثبت سفارش" },
  { key: "preparing", label: "در حال آماده‌سازی" },
  { key: "packed", label: "توزین و بسته‌بندی" },
  { key: "shipping", label: "در مسیر ارسال" },
  { key: "delivered", label: "تحویل شده" },
] as const;

export const STATUS_LABEL: Record<string, string> = Object.fromEntries(
  ORDER_STEPS.map((s) => [s.key, s.label]),
);

export const PAYMENT_METHODS = [
  { id: "online", label: "پرداخت آنلاین", description: "درگاه امن بانکی" },
  { id: "cod", label: "پرداخت در محل", description: "کارت‌خوان یا نقد هنگام تحویل" },
] as const;

export const PROCESSING_OPTIONS = [
  "تمیز شده",
  "با پوست",
  "بدون پوست",
  "فیله",
  "استیک",
  "کامل",
  "چرخ‌کرده",
];

export const PRODUCT_TYPE_OPTIONS = [
  "ماهی سفید",
  "قزل‌آلا",
  "ماهی تن",
  "ماهی دودی",
  "میگو",
  "مرغ",
  "گوشت قرمز",
  "خاویار",
];

export const WEIGHT_OPTIONS = [
  { value: "small", label: "تا ۵۰۰ گرم", max: 500 },
  { value: "medium", label: "۵۰۰ گرم تا ۱ کیلو", min: 500, max: 1000 },
  { value: "large", label: "بیشتر از ۱ کیلو", min: 1000 },
];

export const PRICE_RANGES = [
  { value: "0-500000", label: "تا ۵۰۰ هزار تومان", min: 0, max: 500000 },
  { value: "500000-1000000", label: "۵۰۰ هزار تا ۱ میلیون", min: 500000, max: 1000000 },
  { value: "1000000-2000000", label: "۱ تا ۲ میلیون", min: 1000000, max: 2000000 },
  { value: "2000000-99999999", label: "بیشتر از ۲ میلیون", min: 2000000, max: 99999999 },
];

export const SIZE_OPTIONS = ["کوچک", "متوسط", "بزرگ", "ویژه"];

export const SORT_OPTIONS = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "discount", label: "بیشترین تخفیف" },
];

/* ------------------------------ Cart ------------------------------ */

export type CartItem = {
  key: string; // productId + variant ids
  productId: number;
  slug: string;
  name: string;
  imageUrl: string;
  variantIds: number[];
  variantLabel: string;
  quantity: number;
  unitPrice: number; // snapshot for display only; server re-prices on checkout
  grams: number;
};

export const FREE_SHIPPING_HINT_THRESHOLD = 1000000;
