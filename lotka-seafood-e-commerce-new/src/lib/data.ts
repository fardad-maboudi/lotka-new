import { db, isDatabaseConfigured } from "@/db";
import {
  categories,
  contactMessages,
  newsletterSubscribers,
  orderItems,
  orders,
  productVariants,
  products,
  testimonials,
  users,
  walletTransactions,
} from "@/db/schema";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import {
  PRICE_RANGES,
  WEIGHT_OPTIONS,
  calcPackagePrice,
  calcUnitPricePerKg,
  formatWeight,
  pexels,
} from "@/lib/shop";

/* =============================== SEED DATA =============================== */

const DEMO_PHONE = "09121234567";

const CATEGORY_SEED = [
  {
    slug: "fish",
    name: "ماهی تازه",
    description:
      "ماهی‌های تازه‌ی صبحگاهی از بندرهای شمال و جنوب، تمیزکاری‌شده و بسته‌بندی‌شده با یخ طبیعی. از قزل‌آلا و سالمون تا ماهی سفید و تن.",
    imageUrl: pexels(34530208),
    sortOrder: 1,
  },
  {
    slug: "shrimp",
    name: "میگو",
    description:
      "میگوی وانامی و ببری با سایز و درجه‌بندی استاندارد. تمیزکاری دستی، انجماد سریع و بسته‌بندی در وزن‌های کوچک و عمده.",
    imageUrl: pexels(33653815),
    sortOrder: 2,
  },
  {
    slug: "smoked-fish",
    name: "ماهی دودی",
    description:
      "ماهی دودی به روش سنتی با چوب بلوط و نمک دریا. ورقه‌ای و آماده‌ی مصرف برای صبحانه، ساندویچ و سالاد.",
    imageUrl: pexels(36895617),
    sortOrder: 3,
  },
  {
    slug: "chicken",
    name: "مرغ",
    description:
      "مرغ تازه‌ی سبک‌وزن از مرغداری‌های مجاز، بدون افزودنی، به‌صورت کامل، تکه‌شده، فیله و چرخ‌کرده.",
    imageUrl: pexels(5769375),
    sortOrder: 4,
  },
  {
    slug: "meat",
    name: "گوشت قرمز",
    description:
      "گوشت گوساله و گوسفندی از دام‌های سالم و تحت نظارت دامپزشکی. راسته، فیله، خورشتی و چرخ‌کرده با بسته‌بندی وکیوم.",
    imageUrl: pexels(20187072),
    sortOrder: 5,
  },
  {
    slug: "caviar",
    name: "خاویار",
    description:
      "خاویار ماهی سفید و قزل‌آلا با طعم لطیف و دانه‌ی یکدست. در قوطی‌های کوچک، با زنجیره‌ی سرد کامل و کد رهگیری.",
    imageUrl: pexels(8112399),
    sortOrder: 6,
  },
];

type VariantDef = { group: string; label: string; delta: number; weightGrams?: number; isDefault?: boolean };

function weightVariants(list: number[], nominal: number): VariantDef[] {
  return list.map((g) => ({
    group: "وزن بسته",
    label: formatWeight(g),
    delta: 0,
    weightGrams: g,
    isDefault: g === nominal,
  }));
}

const VARIANT_SETS: Record<string, (nominal: number) => VariantDef[]> = {
  fish: (n) => [
    { group: "برش", label: "کامل (تمیز شده)", delta: 0, isDefault: true },
    { group: "برش", label: "فیله", delta: 120000 },
    { group: "برش", label: "استیک", delta: 60000 },
    { group: "پوست", label: "با پوست", delta: 0, isDefault: true },
    { group: "پوست", label: "بدون پوست", delta: 30000 },
    ...weightVariants([500, 1000, 2000], n),
  ],
  "fish-fillet": (n) => [
    { group: "برش", label: "فیله", delta: 0, isDefault: true },
    { group: "برش", label: "استیک", delta: 40000 },
    { group: "پوست", label: "با پوست", delta: 0, isDefault: true },
    { group: "پوست", label: "بدون پوست", delta: 30000 },
    ...weightVariants([500, 1000, 2000], n),
  ],
  shrimp: (n) => [
    { group: "سایز", label: "۳۰/۴۰ (درشت)", delta: 100000 },
    { group: "سایز", label: "۴۰/۵۰ (متوسط)", delta: 0, isDefault: true },
    { group: "سایز", label: "۶۰/۸۰ (ریز)", delta: -80000 },
    ...weightVariants([500, 1000], n),
  ],
  smoked: (n) => [
    { group: "برش", label: "ورقه‌ای", delta: 0, isDefault: true },
    { group: "برش", label: "کامل", delta: -20000 },
    ...weightVariants([200, 500], n),
  ],
  "chicken-cut": (n) => [
    { group: "برش", label: "سینه بدون استخوان", delta: 0, isDefault: true },
    { group: "برش", label: "ران", delta: -30000 },
    { group: "برش", label: "فیله ضخیم", delta: 40000 },
    ...weightVariants([500, 1000, 2000], n),
  ],
  "chicken-whole": (n) => [
    { group: "برش", label: "کامل", delta: 0, isDefault: true },
    { group: "برش", label: "تکه‌شده (۸ تکه)", delta: 20000 },
    ...weightVariants([1000, 1500, 2000], n),
  ],
  "meat-steak": (n) => [
    { group: "برش", label: "راسته", delta: 0, isDefault: true },
    { group: "برش", label: "خورشتی", delta: -80000 },
    { group: "برش", label: "کباب", delta: 120000 },
    ...weightVariants([500, 1000], n),
  ],
  mince: (n) => [
    { group: "برش", label: "چرخ‌کرده ریز", delta: 0, isDefault: true },
    { group: "برش", label: "چرخ‌کرده درشت", delta: -20000 },
    ...weightVariants([500, 1000], n),
  ],
  "lamb-rib": (n) => [
    { group: "برش", label: "دنده کامل", delta: 0, isDefault: true },
    { group: "برش", label: "تکه‌شده", delta: -50000 },
    ...weightVariants([1000, 2000], n),
  ],
  caviar: (n) => weightVariants([30, 50, 100], n),
};

type ProductSeed = {
  slug: string;
  name: string;
  cat: string;
  type: string;
  processing: string;
  size: string;
  pricePerKg: number;
  disc: number;
  grams: number;
  variable: boolean;
  image: number;
  gallery: number[];
  desc: string;
  set: string;
  popularity: number;
  rating: number;
  reviews: number;
  flags?: Array<"featured" | "recommended" | "offer" | "daily">;
};

const PRODUCT_SEED: ProductSeed[] = [
  { slug: "trout-fillet", name: "فیله ماهی قزل‌آلای تازه", cat: "fish", type: "قزل‌آلا", processing: "فیله", size: "متوسط", pricePerKg: 1450000, disc: 0, grams: 1000, variable: true, image: 14062150, gallery: [14062150, 28172684, 33653809], desc: "فیله‌ی تازه‌ی قزل‌آلای پرورشی، بدون استخوان با گوشت نارنجی‌رنگ و چربی متعادل. مناسب برای فر، تابه و بخارپز.", set: "fish-fillet", popularity: 98, rating: 48, reviews: 214, flags: ["featured", "daily"] },
  { slug: "white-fish", name: "ماهی سفید تازه گیلان", cat: "fish", type: "ماهی سفید", processing: "تمیز شده", size: "متوسط", pricePerKg: 780000, disc: 10, grams: 1000, variable: true, image: 25383730, gallery: [25383730, 12955692, 40427585], desc: "ماهی سفید تازه‌ی صید دریای خزر، شکم‌گیری و تمیزکاری‌شده. گزینه‌ی سنتی برای سبزی‌پلو با ماهی و ماهی شکم‌پر.", set: "fish", popularity: 85, rating: 47, reviews: 168, flags: ["offer"] },
  { slug: "salmon-norway", name: "ماهی سالمون نروژی", cat: "fish", type: "قزل‌آلا", processing: "فیله", size: "بزرگ", pricePerKg: 2100000, disc: 0, grams: 500, variable: false, image: 34530208, gallery: [34530208, 33653809, 14062150], desc: "فیله‌ی سالمون آتلانتیک نروژی با بافت چرب و لطیف. مناسب سوشی و کاربردهای سرد؛ با زنجیره‌ی سرد کامل ارسال می‌شود.", set: "fish-fillet", popularity: 95, rating: 49, reviews: 302, flags: ["featured", "recommended"] },
  { slug: "tuna-yellowfin", name: "استیک ماهی تن باله زرد", cat: "fish", type: "ماهی تن", processing: "استیک", size: "بزرگ", pricePerKg: 1650000, disc: 15, grams: 1000, variable: true, image: 12955692, gallery: [12955692, 34530208, 25383730], desc: "استیک تن تازه با رنگ قرمز روشن و طعم ملایم. مناسب سِر کردن کوتاه با کنجد و یا گریل سریع.", set: "fish", popularity: 70, rating: 46, reviews: 91, flags: ["offer"] },
  { slug: "pomfret", name: "ماهی حلوا سفید", cat: "fish", type: "ماهی سفید", processing: "کامل", size: "کوچک", pricePerKg: 1250000, disc: 0, grams: 500, variable: false, image: 20121107, gallery: [20121107, 40427585, 25383730], desc: "ماهی حلوا سفید تازه با گوشت لطیف و کم‌خار. مناسب سرخ‌کردن کامل یا پخت در فویل.", set: "fish", popularity: 60, rating: 46, reviews: 58, flags: ["daily"] },
  { slug: "carp", name: "ماهی کپور پرورشی", cat: "fish", type: "ماهی سفید", processing: "تمیز شده", size: "بزرگ", pricePerKg: 520000, disc: 5, grams: 2000, variable: true, image: 40427585, gallery: [40427585, 12955692, 20121107], desc: "کپور پرورشی با گوشت محکم و مقرون‌به‌صرفه. مناسب ماهی شکم‌پر و کباب.", set: "fish", popularity: 55, rating: 44, reviews: 47, flags: ["recommended"] },
  { slug: "vannamei-shrimp", name: "میگو وانامی ۴۰/۵۰", cat: "shrimp", type: "میگو", processing: "تمیز شده", size: "متوسط", pricePerKg: 1350000, disc: 0, grams: 500, variable: false, image: 33653815, gallery: [33653815, 33211231, 21771249], desc: "میگوی وانامی تمیز و بدون رگ‌گیری با سایز ۴۰ تا ۵۰ در کیلو. مناسب سرخ‌کردن، سوپ و پاستا.", set: "shrimp", popularity: 92, rating: 48, reviews: 276, flags: ["featured", "daily"] },
  { slug: "tiger-shrimp", name: "میگو ببری درشت", cat: "shrimp", type: "میگو", processing: "با پوست", size: "بزرگ", pricePerKg: 2400000, disc: 12, grams: 500, variable: false, image: 33211050, gallery: [33211050, 33653815, 17924401], desc: "میگو ببری درشت با پوست و سر، مناسب گریل و کبابی. طعم عمیق و بافت محکم.", set: "shrimp", popularity: 80, rating: 47, reviews: 133, flags: ["offer"] },
  { slug: "small-shrimp", name: "میگو کوچک سفید", cat: "shrimp", type: "میگو", processing: "تمیز شده", size: "کوچک", pricePerKg: 980000, disc: 0, grams: 1000, variable: false, image: 21771249, gallery: [21771249, 17924401, 33211231], desc: "میگوی ریز و خوش‌طعم برای قیمه، ته‌چین و سوپ. بسته‌بندی اقتصادی با وزن یک کیلوگرم.", set: "shrimp", popularity: 50, rating: 45, reviews: 39 },
  { slug: "peeled-shrimp", name: "میگو بدون پوست و بدون سر", cat: "shrimp", type: "میگو", processing: "بدون پوست", size: "متوسط", pricePerKg: 1550000, disc: 8, grams: 500, variable: true, image: 17924401, gallery: [17924401, 33653815, 21771249], desc: "میگوی پوست‌کنده و بدون سر، آماده‌ی پخت سریع. مناسب پیش‌غذا، سالاد و تهیه‌ی پاستا.", set: "shrimp", popularity: 66, rating: 46, reviews: 74, flags: ["recommended"] },
  { slug: "smoked-trout", name: "فیله ماهی دودی قزل‌آلا", cat: "smoked-fish", type: "ماهی دودی", processing: "فیله", size: "متوسط", pricePerKg: 11750000, disc: 0, grams: 200, variable: false, image: 36895617, gallery: [36895617, 17597134, 8951040], desc: "فیله‌ی دودی قزل‌آلا به روش سرد با چوب بلوط. ورقه‌ای و آماده برای صبحانه و کنار سالاد.", set: "smoked", popularity: 90, rating: 49, reviews: 188, flags: ["featured"] },
  { slug: "smoked-mackerel", name: "ماهی دودی ماکرل", cat: "smoked-fish", type: "ماهی دودی", processing: "کامل", size: "کوچک", pricePerKg: 2300000, disc: 10, grams: 500, variable: false, image: 8951040, gallery: [8951040, 36895617, 17597131], desc: "ماکرل دودی کامل با پوست طلایی و بافت چرب. ساده، پرطرفدار و سرو آسان.", set: "smoked", popularity: 75, rating: 46, reviews: 65, flags: ["offer"] },
  { slug: "smoked-tuna", name: "تن دودی ورقه‌ای", cat: "smoked-fish", type: "ماهی دودی", processing: "فیله", size: "متوسط", pricePerKg: 9750000, disc: 0, grams: 200, variable: false, image: 17597131, gallery: [17597131, 17597134, 36895617], desc: "تن دودی ورقه‌ای با رنگ صورتی و طعم دودی ملایم. مناسب ساندویچ و پیش‌غذا.", set: "smoked", popularity: 60, rating: 45, reviews: 41, flags: ["daily"] },
  { slug: "smoked-salmon-slices", name: "سالمون دودی ورقه‌ای", cat: "smoked-fish", type: "ماهی دودی", processing: "فیله", size: "بزرگ", pricePerKg: 14000000, disc: 5, grams: 200, variable: false, image: 17597134, gallery: [17597134, 36895617, 8951040], desc: "سالمون دودی ورقه‌ای فوق‌نازک، بسته‌بندی وکیوم با تاریخ انقضای دقیق.", set: "smoked", popularity: 88, rating: 49, reviews: 157, flags: ["recommended"] },
  { slug: "chicken-breast", name: "سینه مرغ بدون استخوان", cat: "chicken", type: "مرغ", processing: "فیله", size: "متوسط", pricePerKg: 340000, disc: 0, grams: 1000, variable: true, image: 5769375, gallery: [5769375, 6107727, 5769376], desc: "سینه‌ی مرغ تازه و بدون استخوان با رطوبت طبیعی. مناسب گریل، سوخاری و سالاد.", set: "chicken-cut", popularity: 96, rating: 48, reviews: 412, flags: ["featured", "daily"] },
  { slug: "chicken-thigh", name: "ران مرغ بدون پوست", cat: "chicken", type: "مرغ", processing: "بدون پوست", size: "متوسط", pricePerKg: 280000, disc: 5, grams: 1000, variable: true, image: 5769374, gallery: [5769374, 5769376, 6107727], desc: "ران مرغ بدون پوست با گوشت آبدار و چربی کم. انتخاب مناسب خورش، قورمه و کباب.", set: "chicken-cut", popularity: 84, rating: 47, reviews: 226, flags: ["offer"] },
  { slug: "whole-chicken", name: "مرغ کامل تازه", cat: "chicken", type: "مرغ", processing: "کامل", size: "بزرگ", pricePerKg: 220000, disc: 0, grams: 1500, variable: true, image: 6107727, gallery: [6107727, 5769375, 5769374], desc: "مرغ کامل تازه‌ی سبک‌وزن (۱٫۲ تا ۱٫۸ کیلو). امکان تکه‌کردن درخواستی هنگام بسته‌بندی.", set: "chicken-whole", popularity: 72, rating: 46, reviews: 119 },
  { slug: "minced-chicken", name: "مرغ چرخ‌کرده", cat: "chicken", type: "مرغ", processing: "چرخ‌کرده", size: "کوچک", pricePerKg: 260000, disc: 0, grams: 500, variable: false, image: 5769376, gallery: [5769376, 5769375, 6107727], desc: "مرغ چرخ‌کرده از گوشت ران و سینه، بدون افزودنی. مناسب کتلت، کوکو و سس.", set: "mince", popularity: 58, rating: 45, reviews: 44 },
  { slug: "veal-round", name: "گوشت گوساله راسته", cat: "meat", type: "گوشت قرمز", processing: "استیک", size: "متوسط", pricePerKg: 1950000, disc: 0, grams: 1000, variable: true, image: 20187072, gallery: [20187072, 20187067, 20187071], desc: "گوشت گوساله‌ی راسته با بافت نرم و ظاهر یکدست. مناسب استیک، کباب و گریل.", set: "meat-steak", popularity: 89, rating: 48, reviews: 254, flags: ["featured"] },
  { slug: "minced-veal", name: "گوشت چرخ‌کرده گوساله", cat: "meat", type: "گوشت قرمز", processing: "چرخ‌کرده", size: "کوچک", pricePerKg: 1100000, disc: 0, grams: 500, variable: false, image: 5643415, gallery: [5643415, 20187071, 20187072], desc: "گوشت گوساله‌ی چرخ‌کرده‌ی تازه با چربی ۱۵ درصد. مناسب کباب‌کوبیده و همبرگر.", set: "mince", popularity: 78, rating: 47, reviews: 183 },
  { slug: "lamb-rib", name: "دنده گوسفندی", cat: "meat", type: "گوشت قرمز", processing: "کامل", size: "بزرگ", pricePerKg: 2600000, disc: 10, grams: 1000, variable: true, image: 20187067, gallery: [20187067, 5643415, 20187071], desc: "دنده‌ی گوسفندی با گوشت خوش‌طعم و استخوان محکم. مناسب دنده‌پلو و کباب.", set: "lamb-rib", popularity: 65, rating: 46, reviews: 61, flags: ["offer"] },
  { slug: "veal-fillet", name: "فیله گوساله مخصوص", cat: "meat", type: "گوشت قرمز", processing: "فیله", size: "متوسط", pricePerKg: 2900000, disc: 0, grams: 1000, variable: true, image: 20187071, gallery: [20187071, 20187072, 20187067], desc: "فیله‌ی گوساله‌ی بسیار نرم، ویژه‌ی مهمانی و مجالس. بسته‌بندی وکیوم با یخ.", set: "meat-steak", popularity: 73, rating: 49, reviews: 97, flags: ["recommended"] },
  { slug: "trout-caviar", name: "خاویار قزل‌آلا (ایکرا)", cat: "caviar", type: "خاویار", processing: "تمیز شده", size: "کوچک", pricePerKg: 20000000, disc: 0, grams: 50, variable: false, image: 8112399, gallery: [8112399, 8112435, 8112404], desc: "خاویار قزل‌آلا با دانه‌ی نارنجی و طعم ملایم. در قوطی شیشه‌ای ۵۰ گرمی با تاریخ تولید.", set: "caviar", popularity: 81, rating: 48, reviews: 76, flags: ["featured"] },
  { slug: "white-fish-caviar", name: "خاویار ماهی سفید", cat: "caviar", type: "خاویار", processing: "تمیز شده", size: "کوچک", pricePerKg: 24000000, disc: 0, grams: 50, variable: false, image: 8112406, gallery: [8112406, 8112435, 8112399], desc: "خاویار ماهی سفید با دانه‌ی خاکستری-طلایی و طعم کره‌ای. ویژه‌ی سرو سرد و دور از حرارت.", set: "caviar", popularity: 83, rating: 49, reviews: 88, flags: ["recommended", "daily"] },
];

const TESTIMONIAL_SEED = [
  { name: "نگار رحیمی", city: "تهران", text: "ماهی‌ها کاملاً تازه و تمیز بودند و بسته‌بندی با یخ کاملاً سالم رسید. تجربه‌ی خریدی فوق‌العاده داشتم.", rating: 5 },
  { name: "امیر حسینی", city: "کرج", text: "وزن دقیق بسته‌ها و کارت لیبل شفاف، و مابه‌التفاوت وزن هم در کیف پول اعمال شد. قطعاً دوباره سفارش می‌دهم.", rating: 5 },
  { name: "پریسا کریمی", city: "اصفهان", text: "میگوهای وانامی با سایز اعلام‌شده کاملاً مطابقت داشتند. ارسال به اصفهان هم سه روز طول کشید و زنجیره‌ی سرد حفظ شده بود.", rating: 5 },
  { name: "محمد صادقی", city: "مشهد", text: "خاویار قزل‌آلا عالی بود. پشتیبانی هم وقتی سوال داشتم سریع جواب داد.", rating: 4 },
  { name: "سارا نوروزی", city: "تهران", text: "سینه مرغ‌ها تمیز و بدون چربی اضافه بودند. برای رژیم غذایی خانواده‌ام لوتکا انتخاب اول من شده.", rating: 5 },
];

const DEMO_TX = [
  { amount: 500000, type: "charge", description: "شارژ هدیه‌ی ثبت‌نام", orderCode: null, daysAgo: 40 },
  { amount: 101000, type: "weight_adjustment", description: "مابه‌التفاوت وزن نهایی ماهی قزل‌آلا (۹۳۰ گرم به‌جای ۱ کیلو)", orderCode: "LTK-10418", daysAgo: 12 },
  { amount: -200000, type: "payment", description: "استفاده از کیف پول برای سفارش", orderCode: "LTK-10452", daysAgo: 1 },
];

/* =========================== IN-MEMORY FALLBACK =========================== */

type MemoryStore = {
  categories: (typeof categories.$inferSelect)[];
  products: (typeof products.$inferSelect)[];
  variants: (typeof productVariants.$inferSelect)[];
  testimonials: (typeof testimonials.$inferSelect)[];
  user: typeof users.$inferSelect;
  walletTransactions: (typeof walletTransactions.$inferSelect)[];
  orders: (typeof orders.$inferSelect)[];
  orderItems: (typeof orderItems.$inferSelect)[];
  newsletterEmails: Set<string>;
  contactMessages: { id: number; name: string; phone: string; subject: string; message: string; createdAt: Date }[];
  nextOrderId: number;
  nextOrderItemId: number;
  nextTxId: number;
  nextMessageId: number;
};

const globalForMemory = globalThis as typeof globalThis & {
  __lotkaNewMemoryStore?: MemoryStore;
};

export function getMemoryStore(): MemoryStore {
  if (globalForMemory.__lotkaNewMemoryStore) {
    return globalForMemory.__lotkaNewMemoryStore;
  }

  const now = Date.now();
  const catRows: (typeof categories.$inferSelect)[] = CATEGORY_SEED.map((c, idx) => ({
    id: idx + 1,
    slug: c.slug,
    name: c.name,
    description: c.description,
    imageUrl: c.imageUrl,
    sortOrder: c.sortOrder,
  }));
  const catId = new Map(catRows.map((c) => [c.slug, c.id]));

  const prodRows: (typeof products.$inferSelect)[] = [];
  const variantRows: (typeof productVariants.$inferSelect)[] = [];
  let variantId = 1;

  PRODUCT_SEED.forEach((p, index) => {
    const id = index + 1;
    const flags = p.flags ?? [];
    prodRows.push({
      id,
      slug: p.slug,
      name: p.name,
      categoryId: catId.get(p.cat)!,
      productType: p.type,
      processing: p.processing,
      sizeClass: p.size,
      description: p.desc,
      imageUrl: pexels(p.image),
      gallery: p.gallery.map((g) => pexels(g)),
      pricePerKg: p.pricePerKg,
      discountPercent: p.disc,
      nominalWeightGrams: p.grams,
      variableWeight: p.variable,
      barcode: `6261000${String(id).padStart(6, "0")}`,
      stock: index % 9 === 5 ? "limited" : "available",
      rating: p.rating,
      reviewCount: p.reviews,
      popularity: p.popularity,
      isFeatured: flags.includes("featured"),
      isRecommended: flags.includes("recommended"),
      isOffer: flags.includes("offer") || p.disc > 0,
      isDaily: flags.includes("daily"),
      createdAt: new Date(now - index * 2 * 86400000),
    });

    const defs = VARIANT_SETS[p.set](p.grams);
    defs.forEach((d, i) => {
      variantRows.push({
        id: variantId++,
        productId: id,
        groupName: d.group,
        label: d.label,
        pricePerKgDelta: d.delta,
        weightGrams: d.weightGrams ?? null,
        isDefault: !!d.isDefault,
        sortOrder: i,
      });
    });
  });

  const testimonialRows: (typeof testimonials.$inferSelect)[] = TESTIMONIAL_SEED.map((t, i) => ({
    id: i + 1,
    name: t.name,
    city: t.city,
    text: t.text,
    rating: t.rating,
  }));

  const balance = DEMO_TX.reduce((sum, tx) => sum + tx.amount, 0);
  const user: typeof users.$inferSelect = {
    id: 1,
    name: "علی محمدی",
    phone: DEMO_PHONE,
    email: "ali.mohammadi@example.ir",
    nationalCode: "",
    province: "تهران",
    city: "تهران",
    address: "تهران، ونک، خیابان ملاصدرا، کوچه ۴، پلاک ۱۲، واحد ۳",
    postalCode: "1968765432",
    walletBalance: balance,
  };

  const txRows: (typeof walletTransactions.$inferSelect)[] = DEMO_TX.map((tx, i) => ({
    id: i + 1,
    userId: user.id,
    amount: tx.amount,
    type: tx.type,
    description: tx.description,
    orderCode: tx.orderCode,
    createdAt: new Date(now - tx.daysAgo * 86400000),
  }));

  const trout = prodRows.find((p) => p.slug === "trout-fillet")!;
  const shrimp = prodRows.find((p) => p.slug === "vannamei-shrimp")!;
  const chicken = prodRows.find((p) => p.slug === "chicken-breast")!;

  const orderRows: (typeof orders.$inferSelect)[] = [
    {
      id: 1,
      code: "LTK-10418",
      userId: user.id,
      status: "delivered",
      subtotal: 1450000,
      shippingCost: 0,
      shippingMethod: "ارسال عادی سرد",
      walletUsed: 0,
      total: 1450000,
      finalAdjustment: -101000,
      paymentMethod: "online",
      recipientName: "علی محمدی",
      phone: DEMO_PHONE,
      province: "تهران",
      city: "تهران",
      address: "تهران، ونک، خیابان ملاصدرا، کوچه ۴، پلاک ۱۲، واحد ۳",
      postalCode: "1968765432",
      note: null,
      deliveryWindow: "۱۲ تا ۱۶ — تحویل شد",
      createdAt: new Date(now - 14 * 86400000),
    },
    {
      id: 2,
      code: "LTK-10452",
      userId: user.id,
      status: "shipping",
      subtotal: 1690000,
      shippingCost: 0,
      shippingMethod: "ارسال عادی سرد",
      walletUsed: 200000,
      total: 1490000,
      finalAdjustment: 0,
      paymentMethod: "online",
      recipientName: "علی محمدی",
      phone: DEMO_PHONE,
      province: "تهران",
      city: "تهران",
      address: "تهران، ونک، خیابان ملاصدرا، کوچه ۴، پلاک ۱۲، واحد ۳",
      postalCode: "1968765432",
      note: null,
      deliveryWindow: "امروز ۱۸ تا ۲۰",
      createdAt: new Date(now - 86400000),
    },
  ];

  const orderItemRows: (typeof orderItems.$inferSelect)[] = [
    {
      id: 1,
      orderId: 1,
      productId: trout.id,
      name: trout.name,
      variantLabel: "برش: فیله · پوست: بدون پوست · وزن بسته: ۱ کیلوگرم",
      quantity: 1,
      unitPrice: 1450000,
      estimatedGrams: 1000,
      lineTotal: 1450000,
      finalGrams: 930,
      finalLineTotal: 1349000,
    },
    {
      id: 2,
      orderId: 2,
      productId: shrimp.id,
      name: shrimp.name,
      variantLabel: "سایز: ۴۰/۵۰ (متوسط) · وزن بسته: ۵۰۰ گرم",
      quantity: 2,
      unitPrice: 675000,
      estimatedGrams: 500,
      lineTotal: 1350000,
      finalGrams: null,
      finalLineTotal: null,
    },
    {
      id: 3,
      orderId: 2,
      productId: chicken.id,
      name: chicken.name,
      variantLabel: "برش: سینه بدون استخوان · وزن بسته: ۱ کیلوگرم",
      quantity: 1,
      unitPrice: 340000,
      estimatedGrams: 1000,
      lineTotal: 340000,
      finalGrams: null,
      finalLineTotal: null,
    },
  ];

  globalForMemory.__lotkaNewMemoryStore = {
    categories: catRows,
    products: prodRows,
    variants: variantRows,
    testimonials: testimonialRows,
    user,
    walletTransactions: txRows,
    orders: orderRows,
    orderItems: orderItemRows,
    newsletterEmails: new Set(),
    contactMessages: [],
    nextOrderId: 3,
    nextOrderItemId: 4,
    nextTxId: txRows.length + 1,
    nextMessageId: 1,
  };
  return globalForMemory.__lotkaNewMemoryStore;
}

/* ============================== SEED LOGIC ============================== */

let seedPromise: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  if (!isDatabaseConfigured()) return Promise.resolve();
  if (!seedPromise) {
    seedPromise = seedDatabase().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

async function seedDatabase() {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(categories);
  if (count > 0) return;

  const insertedCategories = await db.insert(categories).values(CATEGORY_SEED).returning();
  const catId = new Map(insertedCategories.map((c) => [c.slug, c.id]));

  for (const [index, p] of PRODUCT_SEED.entries()) {
    const flags = p.flags ?? [];
    const [product] = await db
      .insert(products)
      .values({
        slug: p.slug,
        name: p.name,
        categoryId: catId.get(p.cat)!,
        productType: p.type,
        processing: p.processing,
        sizeClass: p.size,
        description: p.desc,
        imageUrl: pexels(p.image),
        gallery: p.gallery.map((id) => pexels(id)),
        pricePerKg: p.pricePerKg,
        discountPercent: p.disc,
        nominalWeightGrams: p.grams,
        variableWeight: p.variable,
        barcode: `6261000${String(index + 1).padStart(6, "0")}`,
        stock: index % 9 === 5 ? "limited" : "available",
        rating: p.rating,
        reviewCount: p.reviews,
        popularity: p.popularity,
        isFeatured: flags.includes("featured"),
        isRecommended: flags.includes("recommended"),
        isOffer: flags.includes("offer") || p.disc > 0,
        isDaily: flags.includes("daily"),
        createdAt: new Date(Date.now() - index * 2 * 86400000),
      })
      .returning();

    const defs = VARIANT_SETS[p.set](p.grams);
    await db.insert(productVariants).values(
      defs.map((d, i) => ({
        productId: product.id,
        groupName: d.group,
        label: d.label,
        pricePerKgDelta: d.delta,
        weightGrams: d.weightGrams ?? null,
        isDefault: !!d.isDefault,
        sortOrder: i,
      })),
    );
  }

  await db.insert(testimonials).values(TESTIMONIAL_SEED);

  const [user] = await db
    .insert(users)
    .values({
      name: "علی محمدی",
      phone: DEMO_PHONE,
      email: "ali.mohammadi@example.ir",
      nationalCode: "",
      province: "تهران",
      city: "تهران",
      address: "تهران، ونک، خیابان ملاصدرا، کوچه ۴، پلاک ۱۲، واحد ۳",
      postalCode: "1968765432",
      walletBalance: 0,
    })
    .returning();

  for (const tx of DEMO_TX) {
    await db.insert(walletTransactions).values({
      userId: user.id,
      amount: tx.amount,
      type: tx.type,
      description: tx.description,
      orderCode: tx.orderCode,
      createdAt: new Date(Date.now() - tx.daysAgo * 86400000),
    });
  }
  const balance = DEMO_TX.reduce((sum, tx) => sum + tx.amount, 0);
  await db.update(users).set({ walletBalance: balance }).where(eq(users.id, user.id));

  // Demo order 1: delivered, fillet weighed lighter than estimated -> wallet credit.
  const trout = await db.select().from(products).where(eq(products.slug, "trout-fillet")).limit(1);
  const shrimp = await db.select().from(products).where(eq(products.slug, "vannamei-shrimp")).limit(1);
  const chicken = await db.select().from(products).where(eq(products.slug, "chicken-breast")).limit(1);

  const [o1] = await db
    .insert(orders)
    .values({
      code: "LTK-10418",
      userId: user.id,
      status: "delivered",
      subtotal: 1450000,
      shippingCost: 0,
      shippingMethod: "ارسال عادی سرد",
      walletUsed: 0,
      total: 1450000,
      finalAdjustment: -101000,
      paymentMethod: "online",
      recipientName: "علی محمدی",
      phone: DEMO_PHONE,
      province: "تهران",
      city: "تهران",
      address: "تهران، ونک، خیابان ملاصدرا، کوچه ۴، پلاک ۱۲، واحد ۳",
      postalCode: "1968765432",
      deliveryWindow: "۱۲ تا ۱۶ — تحویل شد",
      createdAt: new Date(Date.now() - 14 * 86400000),
    })
    .returning();
  await db.insert(orderItems).values({
    orderId: o1.id,
    productId: trout[0].id,
    name: trout[0].name,
    variantLabel: "برش: فیله · پوست: بدون پوست · وزن بسته: ۱ کیلوگرم",
    quantity: 1,
    unitPrice: 1450000,
    estimatedGrams: 1000,
    lineTotal: 1450000,
    finalGrams: 930,
    finalLineTotal: 1349000,
  });

  // Demo order 2: in transit, paid partially with wallet.
  const [o2] = await db
    .insert(orders)
    .values({
      code: "LTK-10452",
      userId: user.id,
      status: "shipping",
      subtotal: 1690000,
      shippingCost: 0,
      shippingMethod: "ارسال عادی سرد",
      walletUsed: 200000,
      total: 1490000,
      finalAdjustment: 0,
      paymentMethod: "online",
      recipientName: "علی محمدی",
      phone: DEMO_PHONE,
      province: "تهران",
      city: "تهران",
      address: "تهران، ونک، خیابان ملاصدرا، کوچه ۴، پلاک ۱۲، واحد ۳",
      postalCode: "1968765432",
      deliveryWindow: "امروز ۱۸ تا ۲۰",
      createdAt: new Date(Date.now() - 86400000),
    })
    .returning();
  await db.insert(orderItems).values([
    {
      orderId: o2.id,
      productId: shrimp[0].id,
      name: shrimp[0].name,
      variantLabel: "سایز: ۴۰/۵۰ (متوسط) · وزن بسته: ۵۰۰ گرم",
      quantity: 2,
      unitPrice: 675000,
      estimatedGrams: 500,
      lineTotal: 1350000,
    },
    {
      orderId: o2.id,
      productId: chicken[0].id,
      name: chicken[0].name,
      variantLabel: "برش: سینه بدون استخوان · وزن بسته: ۱ کیلوگرم",
      quantity: 1,
      unitPrice: 340000,
      estimatedGrams: 1000,
      lineTotal: 340000,
    },
  ]);
}

/* ============================== QUERIES ============================== */

export type ProductCard = {
  id: number;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  productType: string;
  processing: string;
  sizeClass: string;
  imageUrl: string;
  pricePerKg: number;
  discountPercent: number;
  nominalWeightGrams: number;
  variableWeight: boolean;
  price: number;
  originalPrice: number;
  unitPricePerKg: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  isOffer: boolean;
  isDaily: boolean;
  isFeatured: boolean;
  isRecommended: boolean;
  stock: string;
  createdAt: string;
  barcode: string;
  defaultVariantIds: number[];
  defaultVariantLabel: string;
};

function toCard(
  p: typeof products.$inferSelect,
  c: { slug: string; name: string },
  defaults: { ids: number[]; label: string } = { ids: [], label: "" },
): ProductCard {
  return {
    defaultVariantIds: defaults.ids,
    defaultVariantLabel: defaults.label,
    id: p.id,
    slug: p.slug,
    name: p.name,
    categorySlug: c.slug,
    categoryName: c.name,
    productType: p.productType,
    processing: p.processing,
    sizeClass: p.sizeClass,
    imageUrl: p.imageUrl,
    pricePerKg: p.pricePerKg,
    discountPercent: p.discountPercent,
    nominalWeightGrams: p.nominalWeightGrams,
    variableWeight: p.variableWeight,
    price: calcPackagePrice(p.pricePerKg, 0, p.nominalWeightGrams, p.discountPercent),
    originalPrice: calcPackagePrice(p.pricePerKg, 0, p.nominalWeightGrams, 0),
    unitPricePerKg: calcUnitPricePerKg(p.pricePerKg, 0, p.discountPercent),
    rating: p.rating,
    reviewCount: p.reviewCount,
    popularity: p.popularity,
    isOffer: p.isOffer,
    isDaily: p.isDaily,
    isFeatured: p.isFeatured,
    isRecommended: p.isRecommended,
    stock: p.stock,
    createdAt: p.createdAt.toISOString(),
    barcode: p.barcode,
  };
}

export async function getCategories() {
  if (!isDatabaseConfigured()) {
    return [...getMemoryStore().categories].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  await ensureSeeded();
  return db.select().from(categories).orderBy(asc(categories.sortOrder));
}

export async function getAllProducts(): Promise<ProductCard[]> {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const catById = new Map(store.categories.map((c) => [c.id, c]));
    const byProduct = new Map<number, { ids: number[]; label: string }>();
    for (const v of store.variants) {
      if (!v.isDefault) continue;
      const entry = byProduct.get(v.productId) ?? { ids: [], label: "" };
      entry.ids.push(v.id);
      entry.label = entry.label ? `${entry.label} · ${v.label}` : v.label;
      byProduct.set(v.productId, entry);
    }
    return store.products.map((p) => {
      const c = catById.get(p.categoryId)!;
      return toCard(p, { slug: c.slug, name: c.name }, byProduct.get(p.id));
    });
  }
  await ensureSeeded();
  const rows = await db
    .select({ p: products, c: { slug: categories.slug, name: categories.name } })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id));
  const defaults = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.isDefault, true))
    .orderBy(asc(productVariants.sortOrder));
  const byProduct = new Map<number, { ids: number[]; label: string }>();
  for (const v of defaults) {
    const entry = byProduct.get(v.productId) ?? { ids: [], label: "" };
    entry.ids.push(v.id);
    entry.label = entry.label ? `${entry.label} · ${v.label}` : v.label;
    byProduct.set(v.productId, entry);
  }
  return rows.map((r) => toCard(r.p, r.c, byProduct.get(r.p.id)));
}

export type ProductFilters = {
  q?: string;
  category?: string;
  price?: string;
  type?: string;
  weight?: string;
  size?: string;
  processing?: string;
  sort?: string;
  offer?: boolean;
};

export function filterProducts(list: ProductCard[], f: ProductFilters): ProductCard[] {
  const q = (f.q ?? "").trim().toLowerCase();
  let out = list.filter((p) => {
    if (f.category && p.categorySlug !== f.category) return false;
    if (f.offer && !p.isOffer) return false;
    if (q) {
      const hay = `${p.name} ${p.productType} ${p.processing} ${p.categoryName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.price) {
      const range = PRICE_RANGES.find((r) => r.value === f.price);
      if (range && (p.price < range.min || p.price > range.max)) return false;
    }
    if (f.type && p.productType !== f.type) return false;
    if (f.processing && p.processing !== f.processing) return false;
    if (f.size && p.sizeClass !== f.size) return false;
    if (f.weight) {
      const w = WEIGHT_OPTIONS.find((o) => o.value === f.weight);
      if (w) {
        const min = "min" in w ? (w.min ?? 0) : 0;
        const max = w.max ?? Infinity;
        if (p.nominalWeightGrams < min || p.nominalWeightGrams > max) return false;
        if (f.weight === "small" && p.nominalWeightGrams > 500) return false;
      }
    }
    return true;
  });

  const sort = f.sort ?? "popular";
  out = [...out].sort((a, b) => {
    switch (sort) {
      case "newest":
        return b.createdAt.localeCompare(a.createdAt);
      case "price-asc":
        return a.unitPricePerKg - b.unitPricePerKg;
      case "price-desc":
        return b.unitPricePerKg - a.unitPricePerKg;
      case "discount":
        return b.discountPercent - a.discountPercent || b.popularity - a.popularity;
      default:
        return b.popularity - a.popularity;
    }
  });
  return out;
}

export type VariantOption = {
  id: number;
  group: string;
  label: string;
  delta: number;
  weightGrams: number | null;
  isDefault: boolean;
};

export async function getProductDetail(slug: string) {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const p = store.products.find((x) => x.slug === slug);
    if (!p) return null;
    const c = store.categories.find((x) => x.id === p.categoryId)!;
    const variants = store.variants
      .filter((v) => v.productId === p.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const all = await getAllProducts();
    const card = all.find((x) => x.id === p.id)!;
    const related = all.filter((x) => x.categorySlug === c.slug && x.id !== p.id).slice(0, 4);
    const recommended = all.filter((x) => x.isRecommended && x.id !== p.id).slice(0, 4);
    const options: VariantOption[] = variants.map((v) => ({
      id: v.id,
      group: v.groupName,
      label: v.label,
      delta: v.pricePerKgDelta,
      weightGrams: v.weightGrams,
      isDefault: v.isDefault,
    }));
    return {
      product: { ...card, description: p.description, gallery: p.gallery },
      category: c,
      options,
      related,
      recommended,
    };
  }
  await ensureSeeded();
  const rows = await db
    .select({ p: products, c: categories })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.slug, slug))
    .limit(1);
  if (!rows[0]) return null;
  const { p, c } = rows[0];
  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, p.id))
    .orderBy(asc(productVariants.sortOrder));

  const all = await getAllProducts();
  const card = all.find((x) => x.id === p.id)!;
  const related = all
    .filter((x) => x.categorySlug === c.slug && x.id !== p.id)
    .slice(0, 4);
  const recommended = all
    .filter((x) => x.isRecommended && x.id !== p.id)
    .slice(0, 4);

  const options: VariantOption[] = variants.map((v) => ({
    id: v.id,
    group: v.groupName,
    label: v.label,
    delta: v.pricePerKgDelta,
    weightGrams: v.weightGrams,
    isDefault: v.isDefault,
  }));

  return {
    product: { ...card, description: p.description, gallery: p.gallery },
    category: c,
    options,
    related,
    recommended,
  };
}

export async function getProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  const all = await getAllProducts();
  return all.filter((p) => ids.includes(p.id));
}

export async function getVariantsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  if (!isDatabaseConfigured()) {
    return getMemoryStore().variants.filter((v) => ids.includes(v.id));
  }
  return db.select().from(productVariants).where(inArray(productVariants.id, ids));
}

export async function getTestimonials() {
  if (!isDatabaseConfigured()) {
    return [...getMemoryStore().testimonials].sort((a, b) => a.id - b.id);
  }
  await ensureSeeded();
  return db.select().from(testimonials).orderBy(asc(testimonials.id));
}

export async function getDemoUser() {
  if (!isDatabaseConfigured()) {
    return getMemoryStore().user;
  }
  await ensureSeeded();
  const [user] = await db.select().from(users).where(eq(users.phone, DEMO_PHONE)).limit(1);
  return user;
}

export async function getWalletData() {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    return {
      user: store.user,
      transactions: [...store.walletTransactions].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    };
  }
  const user = await getDemoUser();
  const transactions = await db
    .select()
    .from(walletTransactions)
    .where(eq(walletTransactions.userId, user.id))
    .orderBy(desc(walletTransactions.createdAt));
  return { user, transactions };
}

export async function getUserOrders() {
  if (!isDatabaseConfigured()) {
    return [...getMemoryStore().orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  const user = await getDemoUser();
  return db
    .select()
    .from(orders)
    .where(eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt));
}

export async function getOrderByCode(code: string) {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    const order = store.orders.find((o) => o.code === code);
    if (!order) return null;
    const items = store.orderItems.filter((i) => i.orderId === order.id);
    return { order, items };
  }
  await ensureSeeded();
  const [order] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { order, items };
}

export async function saveNewsletterEmail(email: string) {
  if (!isDatabaseConfigured()) {
    getMemoryStore().newsletterEmails.add(email);
    return;
  }
  await ensureSeeded();
  await db
    .insert(newsletterSubscribers)
    .values({ email })
    .onConflictDoNothing({ target: newsletterSubscribers.email });
}

export async function saveContactMessage(input: {
  name: string;
  phone: string;
  subject: string;
  message: string;
}) {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    store.contactMessages.push({
      id: store.nextMessageId++,
      ...input,
      createdAt: new Date(),
    });
    return;
  }
  await ensureSeeded();
  await db.insert(contactMessages).values(input);
}

export async function updateUserProfile(input: {
  name: string;
  phone: string;
  email: string;
  nationalCode: string;
}) {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    store.user = {
      ...store.user,
      name: input.name,
      phone: input.phone,
      email: input.email,
      nationalCode: input.nationalCode,
    };
    return store.user;
  }
  const current = await getDemoUser();
  const [updated] = await db
    .update(users)
    .set({
      name: input.name,
      phone: input.phone,
      email: input.email,
      nationalCode: input.nationalCode,
    })
    .where(eq(users.id, current.id))
    .returning();
  return updated;
}

export async function updateUserAddress(input: {
  province: string;
  city: string;
  address: string;
  postalCode: string;
}) {
  if (!isDatabaseConfigured()) {
    const store = getMemoryStore();
    store.user = {
      ...store.user,
      province: input.province,
      city: input.city,
      address: input.address,
      postalCode: input.postalCode,
    };
    return store.user;
  }
  const current = await getDemoUser();
  const [updated] = await db
    .update(users)
    .set({
      province: input.province,
      city: input.city,
      address: input.address,
      postalCode: input.postalCode,
    })
    .where(eq(users.id, current.id))
    .returning();
  return updated;
}

