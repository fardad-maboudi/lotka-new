import type { ReactNode } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { toFa } from "@/lib/shop";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "right",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "right" | "center";
}) {
  return (
    <div
      className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${
        align === "center" ? "text-center sm:flex-col sm:items-center" : ""
      }`}
    >
      <div className={`max-w-2xl ${align === "center" ? "mx-auto" : ""}`}>
        {eyebrow && <span className="eyebrow mb-3 sm:mb-4">{eyebrow}</span>}
        <h2 className="text-xl font-black leading-snug text-navy sm:text-3xl lg:text-4xl">{title}</h2>
        {description && <p className="mt-2.5 text-sm leading-7 text-navy/65 sm:mt-3 sm:text-base">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const rating = value / 10;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy/70" aria-label={`امتیاز ${toFa(rating.toFixed(1))} از ۵`}>
      <span className="inline-flex text-gold">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} width={size} height={size} className={i <= Math.round(rating) ? "fill-current" : "opacity-25"} />
        ))}
      </span>
      {toFa(rating.toFixed(1))}
    </span>
  );
}

export function Badge({
  children,
  tone = "navy",
  className = "",
}: {
  children: ReactNode;
  tone?: "navy" | "coral" | "gold" | "turq" | "white";
  className?: string;
}) {
  const tones = {
    navy: "bg-navy text-white",
    coral: "bg-coral text-white",
    gold: "bg-gold text-navy",
    turq: "bg-turq-soft text-ocean",
    white: "bg-white/90 text-navy backdrop-blur",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold leading-none ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="مسیر" className="flex flex-wrap items-center gap-2 text-xs text-navy/55">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="inline-flex items-center gap-2">
          {item.href ? (
            <Link href={item.href} className="link-underline transition hover:text-ocean">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-navy">{item.label}</span>
          )}
          {i < items.length - 1 && <span aria-hidden>/</span>}
        </span>
      ))}
    </nav>
  );
}

export function PageHero({
  title,
  description,
  eyebrow,
  breadcrumbs,
  image,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  breadcrumbs?: { label: string; href?: string }[];
  image?: string;
}) {
  return (
    <section className="hero-bg grain relative overflow-hidden text-white">
      {image && (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity" />
      )}
      <div className="container-lotka relative py-8 sm:py-10 lg:py-12">
        {breadcrumbs && (
          <div className="mb-3 sm:mb-4 [&_*]:text-white/70 [&_span.font-semibold]:text-white">
            <Breadcrumbs items={breadcrumbs} />
          </div>
        )}
        {eyebrow && (
          <span className="mb-2.5 inline-flex rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold text-turq-soft backdrop-blur sm:mb-3 sm:px-4 sm:text-xs">
            {eyebrow}
          </span>
        )}
        <h1 className="animate-fade-up text-2xl font-black sm:text-4xl lg:text-5xl">{title}</h1>
        {description && (
          <p className="animate-fade-up mt-2.5 max-w-2xl text-sm leading-7 text-white/75 sm:mt-3 sm:text-base sm:leading-8" style={{ animationDelay: "120ms" }}>
            {description}
          </p>
        )}
      </div>
      <svg className="block h-5 w-full text-foam sm:h-8 lg:h-10" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0,30 C240,70 480,0 720,30 C960,60 1200,10 1440,40 L1440,60 L0,60 Z" />
      </svg>
    </section>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center gap-4 p-10 text-center">
      <div className="grid h-20 w-20 place-items-center rounded-full bg-turq-soft text-4xl">🐟</div>
      <h3 className="text-xl font-black">{title}</h3>
      <p className="text-sm leading-7 text-navy/60">{description}</p>
      {action}
    </div>
  );
}
