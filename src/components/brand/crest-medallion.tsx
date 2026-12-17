"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { usePointerParallax } from "@/hooks/use-pointer-parallax";
import { cn } from "@/lib/utils";

const CoinScene = dynamic(() => import("@/components/three/coin-scene").then((m) => m.CoinScene), {
  ssr: false,
});

/**
 * The crest as a struck medallion.
 *
 * Two renderings of the same object. The CSS one is in the server HTML,
 * needs no script to appear, and is what phones keep: the real artwork on
 * a black enamel face, a gold rim with stacked layers for thickness, a
 * light sweeping across it. On a desktop with a fine pointer, a real-time
 * lit version (bump-mapped relief, true reflections in the gold) loads
 * once the page is idle and takes over in place.
 */
export function CrestMedallion({
  className,
  realtime = false,
  priority = false,
}: {
  className?: string;
  /** Allow the WebGL upgrade. Use for one hero per page at most. */
  realtime?: boolean;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const pointer = usePointerParallax(ref);
  const [mount3d, setMount3d] = useState(false);
  const [ready3d, setReady3d] = useState(false);

  useEffect(() => {
    if (!realtime || reduceMotion) return;
    const capable =
      window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
      !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!capable) return;

    let idleId: number | undefined;
    let timeoutId: number | undefined;
    // After `load`, then idle: the WebGL bundle must never compete with first paint.
    function schedule() {
      const ric = window.requestIdleCallback as typeof window.requestIdleCallback | undefined;
      if (ric) idleId = ric(() => setMount3d(true), { timeout: 2500 });
      else timeoutId = window.setTimeout(() => setMount3d(true), 600);
    }
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [realtime, reduceMotion]);

  const tilt = reduceMotion
    ? undefined
    : { transform: `rotateX(${pointer.y * -10}deg) rotateY(${pointer.x * 14}deg)` };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("relative aspect-square select-none", className)}
      style={{ perspective: "1100px" }}
    >
      {/* Light thrown on the wall behind it. */}
      <div
        className="absolute inset-[-18%] rounded-full motion-safe:animate-[halo-pulse_7s_ease-in-out_infinite]"
        style={{
          background:
            "radial-gradient(closest-side, rgb(228 18 9 / 0.42), rgb(228 18 9 / 0.12) 55%, transparent 72%)",
        }}
      />

      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700",
          ready3d ? "opacity-0" : "opacity-100",
        )}
        style={{ transformStyle: "preserve-3d", transition: "transform 0.2s ease-out", ...tilt }}
      >
        <div
          className="absolute inset-0 motion-safe:animate-[medallion-idle_11s_ease-in-out_infinite]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Thickness: the rim repeated back along Z. */}
          {[10, 8, 6, 4, 2, 0].map((z) => (
            <span
              key={z}
              className="absolute inset-[-2.4%] rounded-full"
              style={{
                transform: `translateZ(${-z}px)`,
                background:
                  "conic-gradient(from 205deg, #85712d, #ecd98f 12%, #c1ac4d 24%, #6d5c22 38%, #ecd98f 52%, #c1ac4d 66%, #6d5c22 80%, #ecd98f 92%, #85712d)",
                boxShadow: z === 10 ? "0 40px 80px -20px rgb(0 0 0 / 0.9)" : undefined,
              }}
            />
          ))}
          <Image
            src="/brand/coin-face-640.webp"
            alt=""
            fill
            sizes="(min-width: 1024px) 520px, 70vw"
            priority={priority}
            className="rounded-full object-cover"
            style={{ transform: "translateZ(1px)" }}
          />
          {/* A light crossing the face. */}
          <span
            className="absolute inset-0 overflow-hidden rounded-full"
            style={{ transform: "translateZ(2px)" }}
          >
            <span
              className="absolute inset-y-[-20%] left-0 w-[38%] motion-safe:animate-[sheen-sweep_8s_ease-in-out_infinite]"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgb(255 244 200 / 0.28) 45%, rgb(255 255 255 / 0.5) 50%, rgb(255 244 200 / 0.28) 55%, transparent)",
                transform: "translateX(-130%) rotate(18deg)",
                mixBlendMode: "screen",
              }}
            />
          </span>
        </div>
      </div>

      {mount3d && (
        <div
          className={cn(
            "absolute inset-[-12%] transition-opacity duration-700",
            ready3d ? "opacity-100" : "opacity-0",
          )}
        >
          <Suspense fallback={null}>
            <CoinScene pointer={pointer} onReady={() => setReady3d(true)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
