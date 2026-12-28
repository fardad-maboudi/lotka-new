"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import type { ProductCard as ProductCardData } from "@/lib/data";

export function ProductSlider({ products }: { products: ProductCardData[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const current = Math.abs(el.scrollLeft);
    setCanPrev(current > 4);
    setCanNext(maxScroll > 4 && current < maxScroll - 4);
    setProgress(maxScroll > 0 ? Math.min(1, current / maxScroll) : 0);
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", syncScrollState, { passive: true });
    window.addEventListener("resize", syncScrollState, { passive: true });
    return () => {
      el.removeEventListener("scroll", syncScrollState);
      window.removeEventListener("resize", syncScrollState);
    };
  }, [syncScrollState, products.length]);

  function scrollByDirection(direction: "prev" | "next") {
    const el = trackRef.current;
    if (!el) return;
    const isRtl = getComputedStyle(el).direction === "rtl";
    const card = el.querySelector<HTMLElement>("[data-slide]");
    const step = card ? card.offsetWidth + 20 : Math.round(el.clientWidth * 0.75);
    const delta = direction === "next" ? (isRtl ? -step : step) : isRtl ? step : -step;
    el.scrollBy({ left: delta, behavior: "smooth" });
  }

  return (
    <div className="relative">
      {/* Desktop arrow controls */}
      <button
        type="button"
        onClick={() => scrollByDirection("prev")}
        disabled={!canPrev}
        aria-label="محصول قبلی"
        className="absolute -start-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-turq/40 bg-turq-soft/95 text-ocean shadow-[0_10px_26px_-8px_rgba(10,37,64,0.35)] backdrop-blur transition-[transform,background-color,color,border-color,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.94] hover:border-navy hover:bg-navy hover:text-turq disabled:pointer-events-none disabled:opacity-0 lg:-start-5 lg:grid"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => scrollByDirection("next")}
        disabled={!canNext}
        aria-label="محصول بعدی"
        className="absolute -end-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-turq/40 bg-turq-soft/95 text-ocean shadow-[0_10px_26px_-8px_rgba(10,37,64,0.35)] backdrop-blur transition-[transform,background-color,color,border-color,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.94] hover:border-navy hover:bg-navy hover:text-turq disabled:pointer-events-none disabled:opacity-0 lg:-end-5 lg:grid"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Scroll-snap track */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-0.5 pb-4 pt-1 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product, i) => (
          <div
            key={product.id}
            data-slide
            className="w-[74vw] max-w-[272px] shrink-0 snap-start sm:w-[calc(50%-0.625rem)] sm:max-w-none lg:w-[calc(25%-0.9375rem)]"
          >
            <ProductCard product={product} index={i} />
          </div>
        ))}
      </div>

      {/* Bottom controls & progress bar */}
      <div className="mt-2 flex items-center justify-between gap-4">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-navy/8">
          <div
            className="h-full rounded-full bg-gradient-to-l from-turq to-ocean transition-transform duration-150 ease-out"
            style={{
              width: "35%",
              transform: `translateX(-${progress * 185}%)`,
            }}
          />
        </div>
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => scrollByDirection("prev")}
            disabled={!canPrev}
            aria-label="محصول قبلی"
            className="grid h-9 w-9 place-items-center rounded-full border border-turq/35 bg-turq-soft/85 text-ocean shadow-sm transition-[transform,opacity] duration-150 active:scale-[0.94] disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection("next")}
            disabled={!canNext}
            aria-label="محصول بعدی"
            className="grid h-9 w-9 place-items-center rounded-full border border-turq/35 bg-turq-soft/85 text-ocean shadow-sm transition-[transform,opacity] duration-150 active:scale-[0.94] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
