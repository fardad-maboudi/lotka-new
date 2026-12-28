import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn/index.css";
import "./globals.css";
import { CartProvider } from "@/components/cart-context";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BRAND } from "@/lib/shop";

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | فروشگاه تازه‌ی ماهی، میگو و گوشت`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "لوتکا؛ فروشگاه آنلاین ماهی تازه، میگو، ماهی دودی، مرغ، گوشت قرمز و خاویار با زنجیره‌ی سرد، توزین دقیق و ارسال مطمئن.",
};

export const viewport: Viewport = {
  themeColor: "#0a2540",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className="scroll-smooth">
      <body className="flex min-h-screen flex-col bg-foam font-sans text-navy">
        <CartProvider>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
