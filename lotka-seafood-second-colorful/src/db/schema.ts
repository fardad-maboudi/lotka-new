import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  emoji: text("emoji").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(true),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  categoryId: integer("category_id").notNull(),
  shortDesc: text("short_desc").notNull(),
  description: text("description").notNull(),
  origin: text("origin").notNull(),
  processing: text("processing").notNull(),
  storage: text("storage").notNull().default("یخچال ۰ تا ۴ درجه"),
  unit: text("unit").notNull().default("کیلوگرم"),
  pricePerUnit: integer("price_per_unit").notNull(),
  weightGram: integer("weight_gram").notNull(),
  isVariableWeight: boolean("is_variable_weight").notNull().default(true),
  discountPercent: integer("discount_percent").notNull().default(0),
  images: jsonb("images").$type<string[]>().notNull(),
  tags: jsonb("tags").$type<string[]>().notNull(),
  rating: integer("rating").notNull().default(48),
  reviewCount: integer("review_count").notNull().default(0),
  soldCount: integer("sold_count").notNull().default(0),
  stock: integer("stock").notNull().default(50),
  barcode: text("barcode").notNull(),
  isFeatured: boolean("is_featured").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  isDailyCatch: boolean("is_daily_catch").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const productVariants = pgTable("product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  group: text("group").notNull(),
  label: text("label").notNull(),
  priceDelta: integer("price_delta").notNull().default(0),
  weightGram: integer("weight_gram"),
  note: text("note").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  email: text("email").notNull().default(""),
  walletBalance: integer("wallet_balance").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  receiver: text("receiver").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  line: text("line").notNull(),
  postalCode: text("postal_code").notNull().default(""),
  isDefault: boolean("is_default").notNull().default(false),
});

export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  productId: integer("product_id").notNull(),
  variantId: integer("variant_id"),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  userId: integer("user_id"),
  status: text("status").notNull().default("processing"),
  receiver: text("receiver").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  addressLine: text("address_line").notNull(),
  postalCode: text("postal_code").notNull().default(""),
  note: text("note").notNull().default(""),
  shippingMethod: text("shipping_method").notNull(),
  shippingCost: integer("shipping_cost").notNull().default(0),
  subtotal: integer("subtotal").notNull().default(0),
  discountTotal: integer("discount_total").notNull().default(0),
  walletUsed: integer("wallet_used").notNull().default(0),
  weightDelta: integer("weight_delta").notNull().default(0),
  total: integer("total").notNull().default(0),
  paymentMethod: text("payment_method").notNull().default("online"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  deliveredAt: timestamp("delivered_at"),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  productId: integer("product_id").notNull(),
  name: text("name").notNull(),
  variantLabel: text("variant_label").notNull().default(""),
  image: text("image").notNull().default(""),
  quantity: integer("quantity").notNull().default(1),
  pricePerUnit: integer("price_per_unit").notNull(),
  estimatedWeightGram: integer("estimated_weight_gram").notNull(),
  finalWeightGram: integer("final_weight_gram"),
  unitPrice: integer("unit_price").notNull(),
  lineTotal: integer("line_total").notNull(),
});

export const walletTransactions = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: integer("amount").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  orderId: integer("order_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const shippingZones = pgTable("shipping_zones", {
  id: serial("id").primaryKey(),
  city: text("city").notNull().unique(),
  zone: text("zone").notNull(),
  standardCost: integer("standard_cost").notNull(),
  expressCost: integer("express_cost").notNull(),
  expressAvailable: boolean("express_available").notNull().default(false),
  sameDayAvailable: boolean("same_day_available").notNull().default(false),
  freeThreshold: integer("free_threshold").notNull().default(1500000),
  minHours: integer("min_hours").notNull().default(12),
  maxHours: integer("max_hours").notNull().default(36),
  isAvailable: boolean("is_available").notNull().default(true),
  note: text("note").notNull().default(""),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  rating: integer("rating").notNull().default(5),
  text: text("text").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type ProductVariant = typeof productVariants.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type ShippingZone = typeof shippingZones.$inferSelect;
