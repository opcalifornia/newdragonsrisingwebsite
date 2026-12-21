"use client";

import { Suspense, useEffect, useRef, useState, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import type { WeaponsDrag } from "@/components/three/weapons-scene";
import { cn } from "@/lib/utils";

const WeaponsScene = dynamic(
  () => import("@/components/three/weapons-scene").then((m) => m.WeaponsScene),
  { ssr: false },
);

/** The site header is 4rem tall and sticky, so the stage pins just under it. */
const HEADER_PX = 64;

const chapter =
  "flex min-h-[calc(100svh-4rem)] items-end motion-reduce:min-h-0 lg:items-center";
const column = "mx-auto w-full max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:py-0";
const copy = "max-w-md";

/**
 * The sticks and the blade, turning as the page scrolls.
 *
 * The words and a still picture are in the server HTML. The real-time scene
 * loads only once the section is near the screen, on any device that can
 * draw it, and never when the visitor has asked for less motion or less
 * data. Until then, and for those visitors, the still picture stands in.
 *
 * TODO(client): the three objects are illustrations shaped in code. Before
 * a version of this goes on a shop product page it needs a real 3D model
 * of each actual product. See docs/NEEDS-FROM-CLIENT.md.
 */
export function WeaponsShowcase() {
  const section = useRef<HTMLElement>(null);
  const drag = useRef<WeaponsDrag>({ total: 0, active: false, lastX: 0 });
  const reduceMotion = useReducedMotion();
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = section.current;
    if (!el || reduceMotion) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;
    const probe = document.createElement("canvas");
    if (!probe.getContext("webgl2") && !probe.getContext("webgl")) return;

    // Start loading a little before it scrolls in; stop drawing once it has scrolled away.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMount(true);
      },
      { rootMargin: "60% 0px" },
    );
    const visible = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    near.observe(el);
    visible.observe(el);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  }, [reduceMotion]);

  // Sideways drags spin the set; up-and-down drags stay with the page.
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    drag.current.active = true;
    drag.current.lastX = event.clientX;
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d.active) return;
    d.total += (event.clientX - d.lastX) * 0.012;
    d.lastX = event.clientX;
  }
  function onPointerEnd() {
    drag.current.active = false;
  }

  return (
    <section
      ref={section}
      aria-labelledby="weapons-heading"
      className="relative border-y border-white/10 bg-black"
    >
      <div
        aria-hidden="true"
        className={cn(
          "sticky top-16 h-[calc(100svh-4rem)] touch-pan-y select-none overflow-hidden motion-reduce:relative motion-reduce:top-auto motion-reduce:h-[24rem]",
          ready && "cursor-grab active:cursor-grabbing",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerEnd}
      >
        <div className="absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_36%,rgb(228_18_9/0.2),transparent_70%),radial-gradient(40%_30%_at_50%_100%,rgb(193_172_77/0.08),transparent_70%)]" />
        <Image
          src="/images/3d/weapons-poster.webp"
          alt=""
          width={720}
          height={900}
          sizes="(min-width: 1024px) 420px, 60vw"
          className={cn(
            "absolute left-1/2 top-[38%] h-[41%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 motion-reduce:top-1/2 motion-reduce:h-[80%] lg:left-[70%] lg:top-[51%] lg:h-[46%]",
            ready ? "opacity-0" : "opacity-100",
          )}
        />
        {mount && (
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              ready ? "opacity-100" : "opacity-0",
            )}
          >
            <Suspense fallback={null}>
              <WeaponsScene
                track={section}
                stickyTop={HEADER_PX}
                drag={drag}
                running={onScreen}
                onReady={() => setReady(true)}
              />
            </Suspense>
          </div>
        )}
      </div>

      <div className="pointer-events-none relative -mt-[calc(100svh-4rem)] motion-reduce:mt-0">
        <div className={chapter}>
          <div className={column}>
            <div className={copy}>
              <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">In the hand</p>
              <h2 id="weapons-heading" className="mt-3 font-display text-4xl text-white sm:text-6xl">
                The tools of <span className="text-gold-foil">the art</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-text-body">
                Rattan sticks and the training blade, the tools Esgrima, Arnis and Kali are
                practised with.
              </p>
              <p
                aria-hidden={!ready}
                className={cn(
                  "mt-4 text-sm uppercase tracking-[0.2em] text-gold-highlight transition-opacity duration-700",
                  ready ? "opacity-100" : "opacity-0",
                )}
              >
                Drag sideways to turn them
              </p>
            </div>
          </div>
        </div>

        <div className={chapter}>
          <div className={column}>
            <div className={copy}>
              <h3 className="font-display text-3xl text-white sm:text-4xl">Close enough to see the grain</h3>
              <p className="mt-4 text-lg leading-relaxed text-text-body">
                Rattan, the cane behind the training stick.
              </p>
            </div>
          </div>
        </div>

        <div className={chapter}>
          <div className={column}>
            <div className={copy}>
              <h3 className="font-display text-3xl text-white sm:text-4xl">Light runs down the edge</h3>
              <p className="mt-4 text-lg leading-relaxed text-text-body">
                The training blade, turned slowly in the light.
              </p>
            </div>
          </div>
        </div>

        <div className={chapter}>
          <div className={column}>
            <div className={copy}>
              <h3 className="font-display text-3xl text-white sm:text-4xl">Pick them up</h3>
              <p className="mt-4 text-lg leading-relaxed text-text-body">
                Learn to use them in the Academy, or see the gear in the shop.
              </p>
              <div className="pointer-events-auto mt-7 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/trial"
                  className="rounded-sm bg-red-fill px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:bg-red-press"
                >
                  Start with free lessons
                </Link>
                <Link
                  href="/shop"
                  className="rounded-sm border border-gold-core/60 px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
                >
                  Visit the shop
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
