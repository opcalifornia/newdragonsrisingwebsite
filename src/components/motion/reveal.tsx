"use client";

import { useEffect, useRef } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Section entrance: a clip-path wipe, like a blade strike.
 *
 * The content is fully visible in the server HTML and stays that way
 * unless this script runs AND finds the element below the fold — only
 * then is it hidden and wiped in as it scrolls into view. So whatever is
 * on screen at load is never hidden (it can be the page's largest paint
 * without waiting on JavaScript), and with scripts off or slow, nothing
 * is ever missing.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    controls.set({ clipPath: "inset(0 100% 0 0)" });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      controls
        .start({
          clipPath: "inset(0 0% 0 0)",
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
        })
        // Drop the clip once open so hover effects inside can overflow.
        .then(() => controls.set({ clipPath: "none" }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [controls, delay, reduceMotion]);

  return (
    <motion.div ref={ref} className={className} animate={controls}>
      {children}
    </motion.div>
  );
}
