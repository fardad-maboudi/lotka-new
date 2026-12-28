import { saveNewsletterEmail } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  const email = body?.email?.trim().toLowerCase() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "ایمیل معتبر نیست." }, { status: 400 });
  }
  await saveNewsletterEmail(email);
  return Response.json({ ok: true });
}
