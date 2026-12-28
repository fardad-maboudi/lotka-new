"use client";

import { useState } from "react";

export type FaqItem = { id: number; category: string; question: string; answer: string };

export function FaqAccordion({ items, categories }: { items: FaqItem[]; categories: string[] }) {
  const [activeCategory, setActiveCategory] = useState<string>("همه");
  const [openId, setOpenId] = useState<number | null>(items[0]?.id ?? null);

  const filtered = activeCategory === "همه" ? items : items.filter((item) => item.category === activeCategory);

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {["همه", ...categories].map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
              activeCategory === category
                ? "bg-navy-800 text-white"
                : "border border-navy-800/12 bg-white text-navy-800/65 hover:border-aqua-400"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const open = openId === item.id;
          return (
            <div key={item.id} className="overflow-hidden rounded-3xl border border-navy-800/10 bg-white">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-seafoam-50 text-[11px] font-extrabold text-ocean-700">
                    ؟
                  </span>
                  <span className="text-[13px] font-extrabold text-navy-900">{item.question}</span>
                </span>
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full bg-navy-800/5 text-navy-800 transition ${
                    open ? "rotate-180 bg-aqua-500 text-white" : ""
                  }`}
                >
                  ⌄
                </span>
              </button>
              <div
                className={`grid transition-all duration-500 ${
                  open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 ps-15 text-[12px] leading-7 text-navy-800/70">{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
