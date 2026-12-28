"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export function NewsletterForm({ variant = "dark" }: { variant?: "dark" | "light" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطا");
      setStatus("done");
      setMessage("با تشکر! تخفیف ویژه‌ی خوش‌آمد به ایمیل شما ارسال می‌شود.");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "خطایی رخ داد.");
    }
  }

  const dark = variant === "dark";
  return (
    <form onSubmit={onSubmit} className="w-full">
      <div
        className={`flex flex-col gap-2.5 rounded-3xl p-2 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:p-1.5 ${
          dark ? "bg-white/10 ring-1 ring-white/15 backdrop-blur" : "bg-white shadow-soft ring-1 ring-navy/5"
        }`}
      >
        <input
          type="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          enterKeyHint="send"
          required
          aria-label="نشانی ایمیل"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ایمیل خود را وارد کنید"
          className={`min-w-0 flex-1 rounded-2xl bg-transparent px-4 py-3 text-base outline-none sm:rounded-full sm:px-5 sm:text-sm ${
            dark ? "text-white placeholder:text-white/55" : "text-navy placeholder:text-navy/45"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn-accent w-full !px-6 !py-3.5 disabled:opacity-60 sm:w-auto sm:!py-3"
        >
          {status === "loading" ? "در حال ثبت..." : "عضویت"}
          <ArrowLeft className="h-4 w-4" />
        </button>
      </div>
      {message && (
        <p
          className={`mt-3 inline-flex items-center gap-2 text-xs font-semibold ${
            status === "error" ? "text-coral" : dark ? "text-turq" : "text-ocean"
          }`}
        >
          {status === "done" && <CheckCircle2 className="h-4 w-4" />}
          {message}
        </p>
      )}
    </form>
  );
}
