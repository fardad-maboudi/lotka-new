import { ArrowDownLeft, ArrowUpRight, Scale, RotateCcw, Gift, Wallet } from "lucide-react";
import { getWalletData } from "@/lib/data";
import { formatDateTime, formatNumber, formatPrice, toFa } from "@/lib/shop";
import { EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "کیف پول" };

const TYPE_META: Record<string, { label: string; icon: typeof Gift }> = {
  charge: { label: "شارژ هدیه", icon: Gift },
  weight_adjustment: { label: "مابه‌التفاوت وزن", icon: Scale },
  refund: { label: "بازپرداخت", icon: RotateCcw },
  payment: { label: "پرداخت سفارش", icon: Wallet },
};

export default async function WalletPage() {
  const { user, transactions } = await getWalletData();
  const credits = transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const debits = transactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="hero-bg grain relative overflow-hidden rounded-[2.25rem] p-8 text-white lg:col-span-7">
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-turq-soft">
              <Wallet className="h-3.5 w-3.5" /> کیف پول لوتکا
            </span>
            <div className="mt-8 text-sm text-white/65">موجودی قابل استفاده</div>
            <div className="mt-2 text-4xl font-black sm:text-5xl">{formatPrice(user.walletBalance)}</div>
            <div className="mt-6 flex flex-wrap gap-6 text-xs text-white/70">
              <span className="inline-flex items-center gap-2"><ArrowDownLeft className="h-4 w-4 text-turq" /> مجموع واریزی: {formatNumber(credits)} ت</span>
              <span className="inline-flex items-center gap-2"><ArrowUpRight className="h-4 w-4 text-gold" /> مجموع برداشت: {formatNumber(debits)} ت</span>
            </div>
          </div>
        </div>
        <div className="card space-y-4 p-7 lg:col-span-5">
          <h2 className="font-black">کیف پول چطور کار می‌کند؟</h2>
          <ul className="space-y-3 text-sm leading-7 text-navy/70">
            <li>• اگر وزن واقعی بسته از وزن اعلام‌شده کمتر باشد، تفاوت قیمت به کیف پول واریز می‌شود.</li>
            <li>• اگر وزن واقعی بیشتر باشد، مابه‌التفاوت از کیف پول کسر می‌شود.</li>
            <li>• در هر سفارش می‌توانید تا کل موجودی کیف پول را هزینه کنید.</li>
            <li>• بازپرداخت مرجوعی‌ها و تخفیف‌های اختصاصی به این کیف واریز می‌شود.</li>
          </ul>
        </div>
      </div>

      <div className="card p-6 sm:p-8">
        <h2 className="mb-6 text-lg font-black">تاریخچه‌ی تراکنش‌ها</h2>
        {transactions.length === 0 ? (
          <EmptyState title="تراکنشی ثبت نشده" description="پس از توزین سفارش‌ها یا استفاده از کیف پول، تراکنش‌ها اینجا نمایش داده می‌شوند." />
        ) : (
          <ul className="divide-y divide-navy/5">
            {transactions.map((t) => {
              const meta = TYPE_META[t.type] ?? { label: "تراکنش", icon: Wallet };
              const positive = t.amount > 0;
              return (
                <li key={t.id} className="flex items-center gap-4 py-4 transition hover:bg-foam/60 sm:px-3">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${positive ? "bg-turq-soft text-ocean" : "bg-sand text-navy"}`}>
                    <meta.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{meta.label}</div>
                    <div className="truncate text-xs text-navy/55">{t.description}</div>
                    <div className="mt-1 text-[11px] text-navy/40">
                      {formatDateTime(t.createdAt)}
                      {t.orderCode && <> · {t.orderCode}</>}
                    </div>
                  </div>
                  <div className={`text-sm font-black ${positive ? "text-ocean" : "text-navy"}`} dir="ltr">
                    {positive ? "+" : "−"} {toFa(formatNumber(Math.abs(t.amount)))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
