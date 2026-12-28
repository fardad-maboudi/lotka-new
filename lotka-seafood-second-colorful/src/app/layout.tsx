import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCart, getCatalog, getCurrentUser } from "@/lib/queries";
import { getSessionId } from "@/lib/session";

export const metadata: Metadata = {
  title: {
    default: "لوتکا | فروشگاه آنلاین ماهی، میگو و پروتئین تازه",
    template: "%s | لوتکا",
  },
  description:
    "لوتکا فروشگاه آنلاین seafood و پروتئین تازه: ماهی، میگو، ماهی دودی، مرغ، گوشت قرمز و خاویار با بسته‌بندی زنجیره سرد، توزین دقیق و ارسال سریع.",
  keywords: ["لوتکا", "ماهی تازه", "میگو", "خاویار", "گوشت", "مرغ", "خرید آنلاین ماهی"],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [catalog, sessionId, user] = await Promise.all([getCatalog(), getSessionId(), getCurrentUser()]);
  const cart = await getCart(sessionId);

  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f7fafc] text-ink antialiased">
        <CartProvider initialCount={cart.itemsCount} initialSubtotal={cart.subtotal}>
          <SiteHeader
            categories={catalog.categories.map((c) => ({ slug: c.slug, name: c.name, emoji: c.emoji }))}
            userName={user?.name ?? null}
          />
          <main>{children}</main>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
