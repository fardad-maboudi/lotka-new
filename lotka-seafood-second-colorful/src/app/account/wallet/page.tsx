import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, EmptyState } from "@/components/ui";
import { WalletTopUp } from "@/components/wallet-topup";
import { dateFa, timeFa, toFa, toman } from "@/lib/format";
import { getCurrentUser, getWalletTransactions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "کیف پول لوتکا" };

const TYPE_LABEL: Record<string, { label: string; tone: string }> = {
  topup: { label: "شارژ کیف پول", tone: "bg-aqua-500/15 text-aqua-600" },
  purchase: { label: "پرداخت سفارش", tone: "bg-navy-800/10 text-navy-800" },
  weight_adjustment: { label: "تسویه اختلاف وزن", tone: "bg-amber-100 text-amber-800" },
  refund: { label: "بازگشت وجه", tone: "bg-seafoam-100 text-ocean-700" },
};

export default async function WalletPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="👛"
          title="کیف پول لوتکا"
          description="برای مشاهده موجودی و تراکنش‌های کیف پول وارد حساب کاربری شوید."
          action={{ href: "/account", label: "ورود به حساب" }}
        />
      </div>
    );
  }

  const transactions = await getWalletTransactions(user.id);
  const totalIn = transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ href: "/account", label: "حساب کاربری" }, { label: "کیف پول" }]} />

      <h1 className="mb-2 text-2xl font-extrabold text-navy-900">کیف پول لوتکا</h1>
      <p className="mb-8 max-w-2xl text-[13px] leading-7 text-navy-800/60">
        کیف پول لوتکا حساب تسویه شماست. چون وزن محصولات تازه متغیر است، پس از توزین نهایی، مابه‌التفاوت مبلغ
        به‌صورت خودکار این‌جا ثبت می‌شود؛ اگر وزن کمتر باشد اعتبار می‌گیرید و اگر بیشتر باشد مبلغ کسر می‌شود.
      </p>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-[2rem] bg-gradient-to-l from-navy-900 to-ocean-700 p-6 text-white md:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[11px] font-bold text-white/60">موجودی فعلی</div>
              <div className="mt-2 text-3xl font-extrabold">{toman(user.walletBalance)}</div>
              <div className="mt-3 text-[11px] text-white/60">
                قابل استفاده در پرداخت سفارش‌ها و تسویه اختلاف وزن
              </div>
            </div>
            <span className="text-3xl">👛</span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 text-[11px]">
            <div>
              <div className="text-white/55">مجموع ورودی</div>
              <div className="mt-1 font-extrabold text-aqua-400">{toman(totalIn)}</div>
            </div>
            <div>
              <div className="text-white/55">مجموع خروجی</div>
              <div className="mt-1 font-extrabold text-white/90">{toman(totalOut)}</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <WalletTopUp />
          <Link
            href="/account/orders"
            className="flex items-center justify-center gap-2 rounded-3xl border border-navy-800/12 bg-white px-5 py-4 text-xs font-bold text-navy-800/70 transition hover:border-aqua-400 hover:text-ocean-700"
          >
            مشاهده سفارش‌ها و تسویه وزن
          </Link>
        </div>
      </div>

      <section className="rounded-3xl border border-navy-800/10 bg-white p-6">
        <h2 className="mb-5 text-sm font-extrabold text-navy-900">تراکنش‌های کیف پول</h2>

        {transactions.length === 0 ? (
          <EmptyState icon="📄" title="تراکنشی ثبت نشده است" description="با ثبت اولین سفارش، تراکنش‌ها این‌جا نمایش داده می‌شوند." />
        ) : (
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[640px] text-[12px]">
              <thead>
                <tr className="border-b border-navy-800/10 text-navy-800/50">
                  <th className="py-3 text-start font-bold">نوع تراکنش</th>
                  <th className="py-3 text-start font-bold">عنوان</th>
                  <th className="py-3 text-start font-bold">تاریخ</th>
                  <th className="py-3 text-end font-bold">مبلغ</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const meta = TYPE_LABEL[tx.type] ?? { label: tx.type, tone: "bg-slate-100 text-slate-600" };
                  return (
                    <tr key={tx.id} className="border-b border-navy-800/6 last:border-0">
                      <td className="py-4">
                        <span className={`rounded-lg px-3 py-1 text-[11px] font-extrabold ${meta.tone}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="font-bold text-navy-900">{tx.title}</div>
                        {tx.description ? (
                          <div className="mt-1 text-[11px] leading-5 text-navy-800/55">{tx.description}</div>
                        ) : null}
                      </td>
                      <td className="py-4 text-navy-800/60">
                        {dateFa(tx.createdAt)}
                        <span className="ms-2 text-[11px] text-navy-800/40">{timeFa(tx.createdAt)}</span>
                      </td>
                      <td className={`py-4 text-end font-extrabold ${tx.amount > 0 ? "text-aqua-600" : "text-coral-600"}`}>
                        {tx.amount > 0 ? "+" : "−"} {toman(Math.abs(tx.amount))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6 rounded-2xl bg-seafoam-50 p-5 text-[11px] leading-7 text-ocean-700">
          <strong className="text-xs">قانون تسویه وزن لوتکا:</strong> اختلاف وزن تا {toFa(5)} درصد طبیعی تلقی
          می‌شود. اگر وزن نهایی کمتر از تخمین باشد، مابه‌التفاوت به کیف پول شما برمی‌گردد و در سفارش بعدی
          قابل استفاده است. اگر بیشتر باشد، از موجودی کیف پول کسر می‌شود؛ در صورت نبود موجودی، مبلغ در
          سفارش بعدی به‌صورت خودکار تسویه می‌گردد.
        </div>
      </section>
    </div>
  );
}
