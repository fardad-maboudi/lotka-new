"use client";

import { useState } from "react";
import { Award, Fish, Snowflake } from "lucide-react";
import { formatPrice } from "@/lib/shop";

export type HeroSlide = {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  price?: number;
};

export function HeroShowcase({ slides }: { slides: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = slides[activeIndex] ?? slides[0];
  const nextIndex = (activeIndex + 1) % slides.length;
  const nextSlide = slides[nextIndex];

  if (!active) return null;

  return (
    <div className="relative mx-auto max-w-lg animate-fade-up">
      {/* Glow & subtle offset backdrop (like reference) */}
      <div className="absolute -inset-6 rounded-[3rem] bg-turq/20 blur-3xl" />
      <div
        className="pointer-events-none absolute -end-4 -top-4 h-[92%] w-[88%] rounded-[2.5rem] bg-white/10 ring-1 ring-white/10"
        aria-hidden
      />

      {/* Main featured image card */}
      <div className="relative aspect-[4/4.4] overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-white/20 sm:aspect-[4/4.3] sm:rounded-[2.5rem]">
        {slides.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.alt}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              idx === activeIndex ? "scale-100 opacity-100" : "pointer-events-none scale-105 opacity-0"
            }`}
          />
        ))}

        {/* Bottom gradient for readable pill buttons */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-navy/85 via-navy/35 to-transparent"
          aria-hidden
        />

        {/* Active slide caption badge */}
        <div className="absolute inset-x-3 bottom-14 flex items-center gap-2.5 rounded-2xl bg-white/90 px-3 py-2.5 text-navy shadow-soft backdrop-blur-xl sm:inset-x-5 sm:bottom-[4.5rem] sm:gap-3 sm:px-4 sm:py-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy text-turq sm:h-10 sm:w-10">
            <Fish className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] text-navy/60 sm:text-[11px]">{active.subtitle}</div>
            <div className="truncate text-xs font-black sm:text-sm">{active.title}</div>
          </div>
          {typeof active.price === "number" && active.price > 0 && (
            <div className="shrink-0 text-[11px] font-black sm:text-sm">{formatPrice(active.price)}</div>
          )}
        </div>

        {/* Category / slide switcher pill buttons along bottom */}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-1.5 sm:inset-x-5 sm:bottom-5 sm:gap-2">
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[34px] whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-black transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] cursor-pointer sm:px-4 sm:text-xs ${
                  isActive
                    ? "bg-gold text-navy shadow-soft"
                    : "bg-white/90 text-navy/85 backdrop-blur hover:bg-white hover:text-navy"
                }`}
              >
                {slide.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top-start floating cold-chain badge */}
      <div className="animate-float-slow absolute -start-4 top-7 hidden rounded-2xl bg-white px-4 py-3 text-navy shadow-lift sm:block">
        <div className="flex items-center gap-2 text-xs font-bold">
          <Snowflake className="h-4 w-4 text-ocean" /> زنجیره‌ی سرد ۰ تا ۴°C
        </div>
      </div>

      {/* Top-end floating trust badge */}
      <div
        className="animate-float-slow absolute -end-3 top-14 hidden rounded-2xl bg-gold px-4 py-2.5 text-navy shadow-lift sm:block"
        style={{ animationDelay: "1.5s" }}
      >
        <div className="flex items-center gap-2 text-xs font-black">
          <Award className="h-4 w-4" /> ۱۰ سال اعتماد
        </div>
      </div>

      {/* Bottom-end overlapping thumbnail preview (clicks to next slide) */}
      {nextSlide && (
        <button
          type="button"
          onClick={() => setActiveIndex(nextIndex)}
          title={`نمایش ${nextSlide.label}`}
          className="group absolute -bottom-7 -end-4 hidden h-28 w-36 overflow-hidden rounded-2xl border-4 border-white shadow-lift transition duration-300 hover:scale-105 cursor-pointer sm:block"
        >
          <img
            src={nextSlide.image}
            alt={nextSlide.alt}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          />
          <span className="absolute inset-x-0 bottom-0 bg-navy/70 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
            بعدی: {nextSlide.label}
          </span>
        </button>
      )}
    </div>
  );
}
