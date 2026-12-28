import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  categoryId: integer("category_id").notNull(),
  productType: varchar("product_type", { length: 80 }).notNull(),
  processing: varchar("processing", { length: 80 }).notNull(),
  sizeClass: varchar("size_class", { length: 40 }).notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  pricePerKg: integer("price_per_kg").notNull(),
  discountPercent: integer("discount_percent").notNull().default(0),
  nominalWeightGrams: integer("nominal_weight_grams").notNull(),
  variableWeight: boolean("variable_weight").notNull().default(false),
  barcode: varchar("barcode", { length: 20 }).notNull(),
  stock: varchar("stock", { length: 20 }).notNull().default("available"),
  rating: integer("rating").notNull().default(45),
  reviewCount: integer("review_count").notNull().default(0),
  popularity: integer("popularity").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  isRecommended: boolean("is_recommended").notNull().default(false),
  isOffer: boolean("is_offer").notNull().default(false),
  isDaily: boolean("is_daily").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const productVariants = pgTable("product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  groupName: varchar("group_name", { length: 60 }).notNull(),
  label: varchar("label", { length: 120 }).notNull(),
  pricePerKgDelta: integer("price_per_kg_delta").notNull().default(0),
  weightGrams: integer("weight_grams"),
  isDefault: boolean("is_default").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull().unique(),
  email: varchar("email", { length: 200 }).notNull().default(""),
  nationalCode: varchar("national_code", { length: 10 }).notNull().default(""),
  province: varchar("province", { length: 80 }).notNull().default("تهران"),
  city: varchar("city", { length: 80 }).notNull().default("تهران"),
  address: text("address").notNull().default(""),
  postalCode: varchar("postal_code", { length: 16 }).notNull().default(""),
  walletBalance: integer("wallet_balance").notNull().default(0),
});

export const walletTransactions = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: integer("amount").notNull(),
  type: varchar("type", { length: 40 }).notNull(),
  description: text("description").notNull(),
  orderCode: varchar("order_code", { length: 40 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 40 }).notNull(),
  subtotal: integer("subtotal").notNull(),
  shippingCost: integer("shipping_cost").notNull(),
  shippingMethod: varchar("shipping_method", { length: 80 }).notNull(),
  walletUsed: integer("wallet_used").notNull().default(0),
  total: integer("total").notNull(),
  finalAdjustment: integer("final_adjustment").notNull().default(0),
  paymentMethod: varchar("payment_method", { length: 40 }).notNull(),
  recipientName: varchar("recipient_name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  province: varchar("province", { length: 80 }).notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  address: text("address").notNull(),
  postalCode: varchar("postal_code", { length: 16 }).notNull(),
  note: text("note"),
  deliveryWindow: varchar("delivery_window", { length: 80 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  productId: integer("product_id").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  variantLabel: text("variant_label").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
  estimatedGrams: integer("estimated_grams").notNull(),
  lineTotal: integer("line_total").notNull(),
  finalGrams: integer("final_grams"),
  finalLineTotal: integer("final_line_total"),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  text: text("text").notNull(),
  rating: integer("rating").notNull().default(5),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
