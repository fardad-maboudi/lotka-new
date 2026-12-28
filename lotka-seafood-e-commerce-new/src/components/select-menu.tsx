"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
  hint?: string;
};

type SelectMenuProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel: string;
  variant?: "field" | "pill";
  align?: "start" | "end";
  leadingIcon?: ReactNode;
  highlightActive?: boolean;
  disabled?: boolean;
  className?: string;
};

export function SelectMenu({
  value,
  onChange,
  options,
  placeholder = "انتخاب کنید",
  ariaLabel,
  variant = "field",
  align = "start",
  leadingIcon,
  highlightActive = false,
  disabled = false,
  className = "",
}: SelectMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const isFiltered = highlightActive && Boolean(value);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    item?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function openMenu() {
    if (disabled) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function selectOption(option: SelectOption) {
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      setActiveIndex((prev) => {
        if (e.key === "ArrowDown") return (prev + 1) % options.length;
        return (prev - 1 + options.length) % options.length;
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else {
        const opt = options[activeIndex];
        if (opt) selectOption(opt);
      }
    } else if (e.key === "Home" && open) {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End" && open) {
      e.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (e.key === "Tab" && open) {
      setOpen(false);
    }
  }

  const triggerClasses =
    variant === "pill"
      ? `inline-flex h-11 min-w-[168px] items-center justify-between gap-2.5 rounded-full border px-4 text-xs font-bold transition-[transform,border-color,background-color,box-shadow,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? "border-turq bg-white text-navy shadow-[0_8px_24px_-12px_rgba(14,110,126,0.45)] ring-4 ring-turq/15"
            : "border-navy/12 bg-white text-navy hover:border-ocean/40 hover:bg-foam/60"
        }`
      : `flex h-11 w-full items-center justify-between gap-2 rounded-2xl border px-3.5 text-sm font-semibold transition-[transform,border-color,background-color,box-shadow,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? "border-turq bg-white text-navy shadow-[0_8px_24px_-12px_rgba(14,110,126,0.35)] ring-4 ring-turq/15"
            : isFiltered
              ? "border-turq/60 bg-turq-soft/45 text-ocean hover:border-turq"
              : "border-navy/10 bg-white text-navy hover:border-navy/25"
        }`;

  const menuAlignClass = align === "end" ? "end-0" : "start-0";

  return (
    <div ref={rootRef} className={`relative ${variant === "field" ? "w-full" : "inline-block"} ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={triggerClasses}
      >
        <span className="flex min-w-0 items-center gap-2">
          {leadingIcon && (
            <span className={`shrink-0 ${open || isFiltered ? "text-ocean" : "text-navy/50"}`}>{leadingIcon}</span>
          )}
          <span className={`truncate ${selected ? "" : "text-navy/50"}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            open ? "rotate-180 text-ocean" : isFiltered ? "text-ocean" : "text-navy/45"
          }`}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-[calc(100%+0.5rem)] z-40 max-h-72 min-w-full overflow-y-auto overscroll-contain rounded-2xl border border-navy/10 bg-white/98 p-1.5 shadow-[0_24px_56px_-18px_rgba(10,37,64,0.32)] backdrop-blur-xl ${menuAlignClass} origin-top animate-dropdown-in ${
            variant === "pill" ? "w-max min-w-[200px]" : ""
          }`}
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isHighlighted = idx === activeIndex;
            return (
              <li
                key={option.value || "__empty__"}
                data-index={idx}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectOption(option)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-100 select-none ${
                  isSelected
                    ? "bg-turq-soft text-ocean font-bold"
                    : isHighlighted
                      ? "bg-foam text-navy font-semibold"
                      : "text-navy/80 font-medium"
                }`}
              >
                <span className="min-w-0 truncate">
                  {option.label}
                  {option.hint && (
                    <span className="ms-2 text-[11px] font-normal text-navy/45">{option.hint}</span>
                  )}
                </span>
                {isSelected && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-ocean" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
