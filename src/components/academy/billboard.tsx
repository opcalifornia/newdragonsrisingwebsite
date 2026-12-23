"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import type { CatalogCourse } from "@/lib/academy-catalog";
import { ListButton } from "./my-list";
import { cn } from "@/lib/utils";

const ROTATE_MS = 8000;

const REDUCE = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
/** False on the server and during hydration, so the pause button renders the same in both. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

export type BillboardResume = { href: string; label: string };

/**
 * The featured course at the top of the Academy. It moves on to the next
 * course every few seconds until the visitor pauses it or picks one;
 * with reduced motion it never moves by itself.
 */
export function Billboard({
  courses,
  resumeFor,
}: {
  courses: CatalogCourse[];
  /** For a course the visitor owns: where "Resume" should take them. */
  resumeFor: (course: CatalogCourse) => BillboardResume | null;
}) {
  const reduceMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [moved, setMoved] = useState(false);
  const rotating = !paused && !reduceMotion && courses.length > 1;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setMoved(true);
      setIndex((i) => (i + 1) % courses.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [rotating, courses.length]);

  const course = courses[index];
  if (!course) return null;

  // Art direction: the upright photo on phones, the wide one from tablets up.
  const common = { alt: "", sizes: "100vw" };
  const wide = getImageProps({ ...common, src: course.backdrop.src, width: 1400, height: 934 });
  const tall = getImageProps({ ...common, src: course.poster.src, width: 934, height: 1400 });
  const { srcSet: tallSrcSet, ...img } = tall.props;

  const resume = resumeFor(course);
  const primary =
    "inline-flex h-[46px] items-center justify-center gap-2 rounded-sm bg-red-fill px-4 text-[15px] font-semibold text-white transition-colors hover:bg-red-press motion-reduce:transition-none";
  const secondary =
    "inline-flex h-[46px] items-center justify-center rounded-sm border border-white/25 bg-white/10 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-white/20 motion-reduce:transition-none";
  const details = (
    <Link href={`/modules/${course.slug}`} className={secondary}>
      Details<span className="sr-only">: {course.title}</span>
    </Link>
  );

  return (
    <section aria-roledescription="carousel" aria-label="Featured courses" className="relative isolate">
      <div className="relative aspect-[4/5] max-h-[560px] w-full overflow-hidden sm:aspect-video sm:max-h-[520px] lg:absolute lg:inset-y-0 lg:left-[30%] lg:right-0 lg:-z-10 lg:aspect-auto lg:max-h-none lg:w-auto">
        <picture key={course.slug} className={cn(moved && "billboard-in")}>
          <source media="(min-width: 640px)" srcSet={wide.props.srcSet} />
          <img
            {...img}
            srcSet={tallSrcSet}
            alt=""
            loading={index === 0 && !moved ? "eager" : "lazy"}
            fetchPriority={index === 0 && !moved ? "high" : "auto"}
            className="h-full w-full object-cover object-[50%_18%] [filter:contrast(1.08)_saturate(0.82)_brightness(0.92)] sm:object-[50%_30%]"
          />
        </picture>
        <div aria-hidden="true" className="billboard-shade absolute inset-0" />
      </div>

      <div className="relative mx-auto -mt-44 max-w-7xl px-4 sm:px-6 lg:mt-0 lg:flex lg:min-h-[560px] lg:items-end lg:px-8 lg:pb-10 lg:pt-24">
        <div className="max-w-xl">
          <div key={course.slug} className={cn(moved && "billboard-in")}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-highlight">
              {course.discipline} · {course.level}
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.1rem,9.4vw,4.25rem)] font-bold leading-[1.02] text-white">
              {course.title}
            </h2>
            <p className="mt-2 font-display tracking-wide text-gold-highlight">{course.tagline}</p>
            <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-text-body">{course.description}</p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {resume ? (
                <>
                  <Link href={resume.href} className={primary}>
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    {resume.label}
                  </Link>
                  {details}
                </>
              ) : course.freeHref ? (
                <>
                  <Link href={course.freeHref} className={primary}>
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    Watch the free unit
                  </Link>
                  {details}
                </>
              ) : course.trialOffer ? (
                <>
                  <Link href="/trial" className={primary}>
                    Start with free lessons
                  </Link>
                  {details}
                </>
              ) : (
                <Link href={`/modules/${course.slug}`} className={primary}>
                  See the course · ${course.priceUsd}
                </Link>
              )}
              <ListButton slug={course.slug} title={course.title} iconOnly />
            </div>
          </div>

          {courses.length > 1 && (
            <div className="mt-5 flex items-center gap-2" role="group" aria-label="Choose a featured course">
              {courses.map((c, i) => (
                <button
                  key={c.slug}
                  type="button"
                  aria-label={c.title}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => {
                    setPaused(true);
                    setMoved(true);
                    setIndex(i);
                  }}
                  className="grid h-6 w-[34px] place-items-center"
                >
                  <span className={cn("block h-[3px] w-full rounded-sm", i === index ? "bg-gold-core" : "bg-white/25")} />
                </button>
              ))}
              {!reduceMotion && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play the featured courses" : "Pause the featured courses"}
                  className="ml-1 grid h-7 w-7 place-items-center rounded-full border border-white/25 text-white hover:border-white"
                >
                  {paused ? (
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Pause size={12} fill="currentColor" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
