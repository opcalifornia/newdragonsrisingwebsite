"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * One sideways row of the Academy: a heading and a list that scrolls by
 * thumb, trackpad, the arrow keys (between its links) or, on wide
 * screens, a pair of buttons that appear when the row has more to show.
 * Pass the cards as <li> children.
 */
export function Shelf({
  id,
  title,
  note,
  anchorId,
  art,
  focusable,
  children,
}: {
  /** Unique on the page; the heading's id is derived from it. */
  id: string;
  title: string;
  /** Sits beside the heading: a sample badge, a short hint. */
  note?: ReactNode;
  /** An id for in-page links to land on (e.g. "path"). */
  anchorId?: string;
  /** The art this row belongs to, when it belongs to one. */
  art?: string;
  /** Set when the cards aren't links, so the row itself can take keyboard focus and be scrolled. */
  focusable?: boolean;
  children: ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ back: false, forward: false });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () =>
      setEdges({
        back: el.scrollLeft > 4,
        forward: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      });
    // The observer reports once on observe, so no separate first measurement.
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, []);

  function page(direction: 1 | -1) {
    const el = list.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  }

  function onKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const links = [...(list.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])];
    const at = links.findIndex((el) => el === document.activeElement);
    const next = links[at + (e.key === "ArrowRight" ? 1 : -1)];
    if (at === -1 || !next) return;
    e.preventDefault();
    next.focus();
  }

  const arrow =
    "absolute bottom-3 top-10 z-10 hidden w-11 place-items-center bg-black/70 text-white opacity-0 transition-opacity hover:bg-black/90 focus-visible:opacity-100 group-hover/shelf:opacity-100 motion-reduce:transition-none lg:grid";

  return (
    <section
      id={anchorId}
      data-art={art}
      aria-labelledby={`${id}-heading`}
      className="group/shelf relative mt-10 scroll-mt-24"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-baseline gap-x-3 gap-y-1 px-4 sm:px-6 lg:px-8">
        <h2 id={`${id}-heading`} className="font-display text-xl tracking-wide text-white sm:text-2xl">
          {title}
        </h2>
        {note}
      </div>
      {/* `relative`: the cards' visually hidden labels are absolutely positioned, and must clip with the row. */}
      <ul
        ref={list}
        role="list"
        aria-labelledby={`${id}-heading`}
        tabIndex={focusable ? 0 : undefined}
        onKeyDown={onKeyDown}
        className="shelf-pad shelf-scroll relative flex snap-x snap-mandatory gap-3 overflow-x-auto py-3 [&>li]:shrink-0 [&>li]:snap-start"
      >
        {children}
      </ul>
      {edges.back && (
        <button type="button" onClick={() => page(-1)} aria-label={`Scroll ${title} back`} className={cn(arrow, "left-0")}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
      )}
      {edges.forward && (
        <button type="button" onClick={() => page(1)} aria-label={`Scroll ${title} forward`} className={cn(arrow, "right-0")}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
