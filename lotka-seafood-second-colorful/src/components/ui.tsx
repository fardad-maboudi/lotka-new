"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ratingLabel } from "@/lib/format";

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            observer.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "start",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  align?: "start" | "center";
}) {
  return (
    <div
      className={`mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${
        align === "center" ? "items-center text-center md:flex-col md:text-center" : ""
      }`}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-xl"}>
        {eyebrow ? (
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-seafoam-50 px-4 py-1.5 text-xs font-bold tracking-wide text-ocean-600">
            <span className="size-1.5 rounded-full bg-aqua-500" />
            {eyebrow}
          </span>
        ) : null}
        <h2 className="text-2xl font-extrabold text-navy-900 md:text-3xl">{title}</h2>
        {description ? (
          <p className="mt-3 text-sm leading-7 text-navy-800/70 md:text-[15px]">{description}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-aqua-500/40 bg-white px-5 py-2.5 text-sm font-bold text-ocean-700 transition hover:border-aqua-500 hover:bg-seafoam-50"
        >
          {action.label}
          <span className="transition group-hover:-translate-x-1">←</span>
        </Link>
      ) : null}
    </div>
  );
}

export function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const value = rating / 10;
  return (
    <span className={`inline-flex items-center gap-1 ${size === "md" ? "text-base" : "text-xs"}`}>
      <span className="text-amber-400">
        {"★★★★★".slice(0, Math.round(value))}
        <span className="text-navy-800/20">{"★★★★★".slice(Math.round(value))}</span>
      </span>
      <span className="font-bold text-navy-800/70">{ratingLabel(rating)}</span>
    </span>
  );
}

export function Pill({ children, tone = "aqua" }: { children: React.ReactNode; tone?: "aqua" | "navy" | "coral" | "amber" | "slate" }) {
  const tones: Record<string, string> = {
    aqua: "bg-seafoam-50 text-ocean-700 border-aqua-500/30",
    navy: "bg-navy-800/5 text-navy-800 border-navy-800/15",
    coral: "bg-rose-50 text-coral-600 border-rose-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    slate: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-navy-800/60">
      <Link href="/" className="hover:text-ocean-600">
        خانه
      </Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-2">
          <span className="text-navy-800/30">/</span>
          {item.href ? (
            <Link href={item.href} className="hover:text-ocean-600">
              {item.label}
            </Link>
          ) : (
            <span className="font-bold text-navy-800/80">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({
  icon = "🧺",
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-navy-800/15 bg-white px-6 py-16 text-center">
      <span className="mb-4 grid size-16 place-items-center rounded-2xl bg-seafoam-50 text-3xl">{icon}</span>
      <h3 className="text-lg font-extrabold text-navy-900">{title}</h3>
      {description ? <p className="mt-2 max-w-sm text-sm text-navy-800/60">{description}</p> : null}
      {action ? (
        <Link
          href={action.href}
          className="mt-6 rounded-full bg-navy-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-700"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
