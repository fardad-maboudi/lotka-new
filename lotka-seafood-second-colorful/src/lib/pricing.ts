export type PricingInput = {
  pricePerUnit: number;
  weightGram: number;
  discountPercent: number;
};

export type PricingVariant = {
  priceDelta: number;
  weightGram: number | null;
} | null;

export type Pricing = {
  pricePerUnit: number;
  unitPrice: number;
  weightGram: number;
  gross: number;
  discount: number;
  total: number;
  savedLabel: number;
};

export function pricing(input: PricingInput, variant?: PricingVariant): Pricing {
  const pricePerUnit = input.pricePerUnit + (variant?.priceDelta ?? 0);
  const weightGram = variant?.weightGram ?? input.weightGram;
  const gross = Math.round((pricePerUnit * weightGram) / 1000);
  const discount = Math.round((gross * input.discountPercent) / 100);
  return {
    pricePerUnit,
    unitPrice: Math.round(pricePerUnit * (1 - input.discountPercent / 100)),
    weightGram,
    gross,
    discount,
    total: gross - discount,
    savedLabel: discount,
  };
}

export const FREE_SHIPPING_THRESHOLD = 1500000;
export const MIN_ORDER_TOTAL = 300000;
