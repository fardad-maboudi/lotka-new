import { NextResponse } from "next/server";
import { getCart } from "@/lib/queries";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const sessionId = await getSessionId();
  const cart = await getCart(sessionId);
  return NextResponse.json({
    itemsCount: cart.itemsCount,
    subtotal: cart.subtotal,
    discountTotal: cart.discountTotal,
    weightGram: cart.weightGram,
    lines: cart.lines.map((line) => ({
      itemId: line.itemId,
      name: line.product.name,
      quantity: line.quantity,
      lineTotal: line.lineTotal,
      image: line.image,
    })),
  });
}
