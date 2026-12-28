"use client";

import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { Badge } from "@/components/ui";
import { toFa } from "@/lib/shop";

export function ProductGallery({
  images,
  name,
  discount,
}: {
  images: string[];
  name: string;
  discount: number;
}) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-28">
      <div
        className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-[2rem] bg-turq-soft shadow-soft sm:aspect-square"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
      >
        {images.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={`${name} - تصویر ${toFa(i + 1)}`}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
            style={
              i === active && zoom
                ? { transform: "scale(1.8)", transformOrigin: `${pos.x}% ${pos.y}%` }
                : { transform: "scale(1)" }
            }
          />
        ))}
        {discount > 0 && (
          <div className="absolute start-4 top-4">
            <Badge tone="coral" className="!text-xs !px-3 !py-1.5">٪{toFa(discount)} تخفیف</Badge>
          </div>
        )}
        <span className="pointer-events-none absolute end-4 bottom-4 inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-bold text-navy backdrop-blur">
          <ZoomIn className="h-3.5 w-3.5" /> بزرگ‌نمایی با حرکت ماوس
        </span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {images.map((src, i) => (
          <button
            key={`${src}-thumb-${i}`}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`نمایش تصویر ${toFa(i + 1)}`}
            className={`relative aspect-square overflow-hidden rounded-2xl transition duration-300 ${
              i === active ? "ring-2 ring-navy ring-offset-2 ring-offset-foam" : "opacity-60 hover:opacity-100"
            }`}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
