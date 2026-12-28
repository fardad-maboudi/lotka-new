const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFa(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function groupDigits(value: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

export function money(value: number): string {
  return toFa(groupDigits(Math.round(value)));
}

export function toman(value: number): string {
  return `${money(value)} تومان`;
}

export function weight(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    const label = Number.isInteger(kg) ? String(kg) : kg.toFixed(2).replace(/\.?0+$/, "");
    return `${toFa(label)} کیلوگرم`;
  }
  return `${toFa(grams)} گرم`;
}

export function ratingLabel(rating: number): string {
  return toFa((rating / 10).toFixed(1)).replace(".", "٫");
}

export function dateFa(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return toFa(date.toISOString().slice(0, 10));
  }
}

export function timeFa(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "";
  }
}

export function hoursLabel(hours: number): string {
  if (hours < 24) return `${toFa(hours)} ساعت`;
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  if (rest === 0) return `${toFa(days)} روز`;
  return `${toFa(days)} روز و ${toFa(rest)} ساعت`;
}
