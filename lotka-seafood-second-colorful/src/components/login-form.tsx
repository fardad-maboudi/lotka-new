"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loginAction, logoutAction } from "@/app/actions";

export function LoginForm() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await loginAction(data);
      if (result.ok) {
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-2 block text-[11px] font-bold text-navy-800/60">شماره موبایل</span>
        <input
          name="phone"
          dir="ltr"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
          placeholder="09xxxxxxxxx"
          className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-start text-sm outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-500/15"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-[11px] font-bold text-navy-800/60">نام و نام خانوادگی</span>
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام شما"
          className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-sm outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-500/15"
        />
      </label>

      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-[12px] text-coral-600">{error}</p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-800 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-ocean-600 disabled:opacity-60"
      >
        {pending ? "در حال ورود…" : "ورود به حساب لوتکا"}
      </button>

      <p className="rounded-2xl bg-seafoam-50 px-4 py-3 text-[11px] leading-6 text-ocean-700">
        ورود با شماره موبایل و بدون رمز عبور انجام می‌شود. برای حساب نمایشی می‌توانید از شماره{" "}
        <span dir="ltr">09120000000</span> استفاده کنید.
      </p>
    </form>
  );
}

export function LogoutButton() {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(async () => void (await logoutAction()))}
      className="rounded-2xl border border-navy-800/12 px-5 py-2.5 text-xs font-bold text-navy-800/70 transition hover:border-coral-500 hover:text-coral-600"
    >
      {pending ? "…" : "خروج از حساب"}
    </button>
  );
}
