"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * "My list": courses a visitor has set aside. Kept in this browser only
 * (localStorage), so it works before anyone has an account and costs
 * the server nothing; it does not follow a student to another device.
 */
const KEY = "ndr-academy-list";
const listeners = new Set<() => void>();

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parse(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function useMyList() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const list = useMemo(() => parse(raw), [raw]);

  const toggle = useCallback((slug: string) => {
    const current = parse(read());
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Private mode or storage turned off: the list just doesn't stick.
    }
    listeners.forEach((notify) => notify());
  }, []);

  return { list, toggle };
}

export function ListButton({
  slug,
  title,
  iconOnly,
  className,
}: {
  slug: string;
  title: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const { list, toggle } = useMyList();
  const on = list.includes(slug);
  const Icon = on ? Check : Plus;

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={on}
      aria-label={`${title}: ${on ? "on my list" : "add to my list"}`}
      className={cn(
        "inline-flex h-[46px] items-center justify-center gap-2 border text-[15px] font-semibold text-white transition-colors motion-reduce:transition-none",
        iconOnly ? "w-[46px] rounded-full" : "rounded-sm px-4",
        on ? "border-gold-core bg-gold-core/10 text-gold-highlight" : "border-white/25 bg-white/10 hover:bg-white/20",
        className,
      )}
    >
      <Icon size={18} aria-hidden="true" />
      {!iconOnly && <span aria-hidden="true">{on ? "On my list" : "My list"}</span>}
    </button>
  );
}
