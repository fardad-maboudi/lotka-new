import Link from "next/link";
import type { ReactNode } from "react";
import { LayoutDashboard, MapPin, Package, Wallet, LogOut } from "lucide-react";
import { getDemoUser } from "@/lib/data";
import { PageHero } from "@/components/ui";
import { toFa } from "@/lib/shop";

export const dynamic = "force-dynamic";

const TABS = [
  { href: "/account", label: "داشبورد", icon: LayoutDashboard },
  { href: "/account/orders", label: "سفارش‌ها و پیگیری", icon: Package },
  { href: "/account/address", label: "آدرس تحویل", icon: MapPin },
  { href: "/account/wallet", label: "کیف پول و بازپرداخت", icon: Wallet },
];

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await getDemoUser();
  return (
    <main>
      <PageHero
        eyebrow="حساب کاربری"
        title={`سلام، ${user.name.split(" ")[0]} 👋`}
        description="سفارش‌ها، وضعیت ارسال، کیف پول و اطلاعات حساب خود را از همین‌جا مدیریت کنید."
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "حساب کاربری" }]}
      />
      <div className="container-lotka -mt-6 grid gap-8 pb-24 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="card sticky top-28 p-4">
            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-foam p-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-navy font-black text-turq">{user.name.charAt(0)}</span>
              <div className="min-w-0">
                <div className="truncate font-black">{user.name}</div>
                <div className="text-xs text-navy/55" dir="ltr">{toFa(user.phone)}</div>
              </div>
            </div>
            <div className="space-y-1">
              {TABS.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-navy/75 transition hover:bg-turq-soft hover:text-ocean"
                >
                  <t.icon className="h-4 w-4" /> {t.label}
                </Link>
              ))}
              <Link href="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-coral transition hover:bg-coral/10">
                <LogOut className="h-4 w-4" /> خروج از حساب
              </Link>
            </div>
          </nav>
        </aside>
        <section className="lg:col-span-9">{children}</section>
      </div>
    </main>
  );
}
