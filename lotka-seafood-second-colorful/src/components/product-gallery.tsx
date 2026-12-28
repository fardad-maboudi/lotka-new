"use client";

import { useState } from "react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [""];

  return (
    <div>
      <div className="group relative overflow-hidden rounded-[2rem] border border-navy-800/10 bg-white">
        <img
          src={list[active]}
          alt={name}
          className="aspect-[4/3] size-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/25 to-transparent" />
        <span className="absolute bottom-4 start-4 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-navy-900 backdrop-blur">
          {active + 1} / {list.length} — عکس واقعی محصول
        </span>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-3">
        {list.map((image, index) => (
          <button
            key={image + index}
            type="button"
            onClick={() => setActive(index)}
            className={`relative overflow-hidden rounded-2xl border-2 transition ${
              active === index ? "border-aqua-500" : "border-transparent opacity-70 hover:opacity-100"
            }`}
          >
            <img src={image} alt={`${name} ${index + 1}`} className="aspect-square size-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
