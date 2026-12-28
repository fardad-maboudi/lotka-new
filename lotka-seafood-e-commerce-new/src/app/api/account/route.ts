import { updateUserAddress, updateUserProfile } from "@/lib/data";
import { PROVINCES } from "@/lib/shop";

export const dynamic = "force-dynamic";

const PHONE_RE = /^09\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTAL_RE = /^\d{10}$/;
const NATIONAL_RE = /^\d{10}$/;

function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .trim();
}

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const section = body.section;

  if (section === "profile") {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = normalizeDigits(typeof body.phone === "string" ? body.phone : "");
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const nationalCode = normalizeDigits(
      typeof body.nationalCode === "string" ? body.nationalCode : "",
    );

    if (name.length < 3) {
      return Response.json({ ok: false, error: "نام و نام خانوادگی باید حداقل ۳ حرف باشد." }, { status: 400 });
    }
    if (!PHONE_RE.test(phone)) {
      return Response.json({ ok: false, error: "شماره موبایل معتبر نیست (مثال: 09121234567)." }, { status: 400 });
    }
    if (email && !EMAIL_RE.test(email)) {
      return Response.json({ ok: false, error: "نشانی ایمیل معتبر نیست." }, { status: 400 });
    }
    if (nationalCode && !NATIONAL_RE.test(nationalCode)) {
      return Response.json({ ok: false, error: "کد ملی باید ۱۰ رقم باشد." }, { status: 400 });
    }

    const user = await updateUserProfile({ name, phone, email, nationalCode });
    return Response.json({ ok: true, user });
  }

  if (section === "address") {
    const province = typeof body.province === "string" ? body.province.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const postalCode = normalizeDigits(typeof body.postalCode === "string" ? body.postalCode : "");

    if (!PROVINCES.includes(province)) {
      return Response.json({ ok: false, error: "استان انتخابی معتبر نیست." }, { status: 400 });
    }
    if (city.length < 2) {
      return Response.json({ ok: false, error: "نام شهر را وارد کنید." }, { status: 400 });
    }
    if (address.length < 10) {
      return Response.json({ ok: false, error: "آدرس کامل را وارد کنید." }, { status: 400 });
    }
    if (!POSTAL_RE.test(postalCode)) {
      return Response.json({ ok: false, error: "کد پستی باید ۱۰ رقم باشد." }, { status: 400 });
    }

    const user = await updateUserAddress({ province, city, address, postalCode });
    return Response.json({ ok: true, user });
  }

  return Response.json({ ok: false, error: "بخش نامعتبر است." }, { status: 400 });
}
