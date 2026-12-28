"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { finalizeOrderAction } from "@/app/actions";
import { useCart } from "./cart-provider";

export function FinalizeOrderButton({ code, disabled }: { code: string; disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const { notify } = useCart();
  const router = useRouter();

  function run() {
    const data = new FormData();
    data.set("code", code);
    startTransition(async () => {
      const result = await finalizeOrderAction(data);
      notify(result.message, result.ok);
      setMessage(result.message);
      router.refresh();
    });
  }

  if (disabled) {
    return (
      <p className="rounded-2xl bg-seafoam-50 px-4 py-3 text-[11px] leading-6 text-ocean-700">
        این سفارش نهایی شده است؛ اختلاف وزن آن در کیف پول تسویه شده.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-800 px-6 py-3.5 text-xs font-extrabold text-white transition hover:bg-ocean-600 disabled:opacity-60"
      >
        {pending ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            در حال توزین…
          </>
        ) : (
          "⚖️ ثبت توزین نهایی و تحویل سفارش"
        )}
      </button>
      <p className="text-[11px] leading-6 text-navy-800/55">
        در فرآیند واقعی، کارشناس انبار پس از پلمب، وزن دقیق هر بسته را ثبت می‌کند و اختلاف مبلغ به‌صورت خودکار
        در کیف پول شما تسویه می‌شود. با کلیک روی دکمه، همین فرآیند را برای این سفارش شبیه‌سازی کنید.
      </p>
      {message ? <p className="text-[11px] font-bold text-aqua-600">{message}</p> : null}
    </div>
  );
}
