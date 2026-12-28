import type { Category, Product, ProductVariant } from "@/db/schema";
import { pricing } from "./pricing";

export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  shortDesc: string;
  images: string[];
  rating: number;
  reviewCount: number;
  discountPercent: number;
  pricePerUnit: number;
  weightGram: number;
  unitPrice: number;
  total: number;
  gross: number;
  tags: string[];
  unit: string;
  soldCount: number;
  stock: number;
  isNew: boolean;
  isDailyCatch: boolean;
  isVariableWeight: boolean;
  categoryName: string;
  categorySlug: string;
  defaultVariantId: number | null;
  defaultVariantLabel: string;
  barcode: string;
};

export function toCardData(
  product: Product,
  category?: Category | null,
  variant?: ProductVariant | null,
): ProductCardData {
  const p = pricing(product, variant ?? null);
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    shortDesc: product.shortDesc,
    images: product.images,
    rating: product.rating,
    reviewCount: product.reviewCount,
    discountPercent: product.discountPercent,
    pricePerUnit: product.pricePerUnit,
    weightGram: product.weightGram,
    unitPrice: p.unitPrice,
    total: p.total,
    gross: p.gross,
    tags: product.tags,
    unit: product.unit,
    soldCount: product.soldCount,
    stock: product.stock,
    isNew: product.isNew,
    isDailyCatch: product.isDailyCatch,
    isVariableWeight: product.isVariableWeight,
    categoryName: category?.name ?? "",
    categorySlug: category?.slug ?? "",
    defaultVariantId: variant?.id ?? null,
    defaultVariantLabel: variant ? `${variant.group}: ${variant.label}` : "",
    barcode: product.barcode,
  };
}
