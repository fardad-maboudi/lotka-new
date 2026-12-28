"use client";

import { useState, useTransition } from "react";
import { contactMessageAction } from "@/app/actions";

export function ContactForm() {
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await contactMessageAction(data);
      setOk(result.ok);
      setMessage(result.message);
      if (result.ok) form.reset();
    });
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-navy-800/10 bg-white p-6">
      <h2 className="mb-5 text-sm font-extrabold text-navy-900">فرم تماس با پشتیبانی</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[11px] font-bold text-navy-800/60">نام و نام خانوادگی</span>
          <input
            name="name"
            required
            className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-sm outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-500/15"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[11px] font-bold text-navy-800/60">شماره تماس</span>
          <input
            name="phone"
            dir="ltr"
            required
            placeholder="09xxxxxxxxx"
            className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-start text-sm outline-none focus:border-aqua-500"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-2 block text-[11px] font-bold text-navy-800/60">موضوع</span>
          <select
            name="subject"
            className="w-full rounded-2xl border border-navy-800/12 bg-white px-4 py-3 text-sm outline-none focus:border-aqua-500"
          >
            {["پیگیری سفارش", "کیفیت محصول", "تسویه وزن و کیف پول", "همکاری و عمده‌فروشی", "سایر موارد"].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-2 block text-[11px] font-bold text-navy-800/60">متن پیام</span>
          <textarea
            name="message"
            rows={5}
            required
            className="w-full rounded-2xl border border-navy-800/12 px-4 py-3 text-sm outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-500/15"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-800 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-ocean-600 disabled:opacity-60"
      >
        {pending ? "در حال ارسال…" : "ارسال پیام"}
      </button>

      {message ? (
        <p className={`mt-4 rounded-2xl px-4 py-3 text-[12px] ${ok ? "bg-seafoam-50 text-ocean-700" : "bg-rose-50 text-coral-600"}`}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
