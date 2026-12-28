"use client";

import { useState, useTransition } from "react";
import { subscribeNewsletterAction } from "@/app/actions";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const data = new FormData();
    data.set("email", email);
    startTransition(async () => {
      const result = await subscribeNewsletterAction(data);
      setOk(result.ok);
      setMessage(result.message);
      if (result.ok) setEmail("");
    });
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@email.com"
          className="flex-1 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-aqua-400 focus:ring-4 focus:ring-aqua-500/20"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-2xl bg-aqua-500 px-6 py-3 text-sm font-extrabold text-navy-900 transition hover:bg-aqua-400 disabled:opacity-60"
        >
          {pending ? "در حال ثبت…" : "عضویت در خبرنامه"}
        </button>
      </div>
      {message ? (
        <p className={`mt-3 text-xs font-bold ${ok ? "text-aqua-400" : "text-coral-500"}`}>{message}</p>
      ) : null}
    </form>
  );
}
