"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطا در ارسال پیام");
      setStatus("done");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "خطا");
    }
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-turq-soft p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-ocean" />
        <h3 className="text-xl font-black">پیام شما دریافت شد</h3>
        <p className="text-sm text-navy/70">کارشناسان ما در کمتر از ۲۴ ساعت کاری با شما تماس می‌گیرند.</p>
        <button onClick={() => setStatus("idle")} className="btn-ghost">ارسال پیام دیگر</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <label className="grid gap-2 text-xs font-bold text-navy/70">
        نام و نام خانوادگی
        <input name="name" required className="input" />
      </label>
      <label className="grid gap-2 text-xs font-bold text-navy/70">
        شماره موبایل
        <input name="phone" required dir="ltr" placeholder="09121234567" className="input" />
      </label>
      <label className="grid gap-2 text-xs font-bold text-navy/70 sm:col-span-2">
        موضوع
        <select name="subject" className="input" defaultValue="سفارش و محصولات">
          <option>سفارش و محصولات</option>
          <option>توزین و مغایرت وزن</option>
          <option>پرداخت و کیف پول</option>
          <option>ارسال و تحویل</option>
          <option>همکاری و عمده‌فروشی</option>
        </select>
      </label>
      <label className="grid gap-2 text-xs font-bold text-navy/70 sm:col-span-2">
        پیام شما
        <textarea name="message" required rows={5} className="input" />
      </label>
      {status === "error" && <p className="text-xs font-bold text-coral sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={status === "loading"} className="btn-primary">
          <Send className="h-4 w-4" /> {status === "loading" ? "در حال ارسال..." : "ارسال پیام"}
        </button>
      </div>
    </form>
  );
}
