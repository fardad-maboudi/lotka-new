import { createOrder, type CheckoutInput } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: CheckoutInput;
  try {
    body = (await request.json()) as CheckoutInput;
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  try {
    const result = await createOrder(body);
    if (!result.ok) return Response.json(result, { status: 400 });
    return Response.json(result, { status: 201 });
  } catch (error) {
    console.error("createOrder failed", error);
    return Response.json({ ok: false, error: "خطا در ثبت سفارش. دوباره تلاش کنید." }, { status: 500 });
  }
}
