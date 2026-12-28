"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { topUpWalletAction } from "@/app/actions";
import { money, toFa } from "@/lib/format";

const PRESETS = [100000, 250000, 500000, 1000000];

export function WalletTopUp() {
  const [amount, setAmount] = useState(250000);
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    data.set("amount", String(amount));
    startTransition(async () => {
      const result = await topUpWalletAction(data);
      setOk(result.ok);
      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-navy-800/10 bg-white p-6">
      <h2 className="text-sm font-extrabold text-navy-900">شارژ کیف پول</h2>
      <p className="mt-2 text-[11px] leading-6 text-navy-800/55">
        موجودی کیف پول برای تسویه خودکار اختلاف وزن و پرداخت سفارش‌ها استفاده می‌شود.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setAmount(preset)}
            className={`rounded-2xl border px-4 py-2 text-xs font-bold transition ${
              amount === preset
                ? "border-aqua-500 bg-seafoam-50 text-ocean-700"
                : "border-navy-800/12 text-navy-800/65 hover:border-aqua-400"
            }`}
          >
            {money(preset)} تومان
          </button>
        ))}
      </div>

      <label className="mt-5 block">
        <span className="mb-2 block text-[11px] font-bold text-navy-800/60">مبلغ دلخواه (تومان)</span>
        <input
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value.replace(/\D/g, "").slice(0, 9)))}
          dir="ltr"
          className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-start text-sm outline-none focus:border-aqua-500"
        />
      </label>

      <button
        type="submit"
        disabled={pending || amount < 50000}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-800 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-ocean-600 disabled:opacity-50"
      >
        {pending ? "در حال پرداخت…" : `پرداخت و شارژ ${toFa(new Intl.NumberFormat("en-US").format(amount))} تومان`}
      </button>

      {message ? (
        <p className={`mt-3 text-[11px] font-bold ${ok ? "text-aqua-600" : "text-coral-600"}`}>{message}</p>
      ) : null}
    </form>
  );
}
