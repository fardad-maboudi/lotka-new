import { saveContactMessage } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    name?: string;
    phone?: string;
    subject?: string;
    message?: string;
  } | null;

  const name = body?.name?.trim() ?? "";
  const phone = body?.phone?.trim() ?? "";
  const subject = body?.subject?.trim() ?? "";
  const message = body?.message?.trim() ?? "";

  if (name.length < 2) return Response.json({ ok: false, error: "نام خود را وارد کنید." }, { status: 400 });
  if (!/^09\d{9}$/.test(phone)) return Response.json({ ok: false, error: "شماره موبایل معتبر نیست." }, { status: 400 });
  if (message.length < 5) return Response.json({ ok: false, error: "متن پیام را کامل بنویسید." }, { status: 400 });

  await saveContactMessage({ name, phone, subject: subject || "عمومی", message });
  return Response.json({ ok: true });
}
