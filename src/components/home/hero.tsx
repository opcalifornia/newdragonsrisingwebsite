import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { CrestMedallion } from "@/components/brand/crest-medallion";
import { arts, namesUnder } from "@/lib/data/arts";
import { heroFilm } from "@/lib/site-config";

// Fixed positions so the server and the browser draw the same embers.
const EMBERS = [
  { left: "6%", delay: "0s", dur: "11s", drift: "40px", size: 3 },
  { left: "14%", delay: "3.2s", dur: "14s", drift: "-30px", size: 2 },
  { left: "23%", delay: "6.1s", dur: "12s", drift: "60px", size: 2 },
  { left: "31%", delay: "1.4s", dur: "16s", drift: "-20px", size: 3 },
  { left: "44%", delay: "8.3s", dur: "13s", drift: "30px", size: 2 },
  { left: "52%", delay: "4.6s", dur: "15s", drift: "-50px", size: 2 },
  { left: "61%", delay: "2.2s", dur: "12s", drift: "24px", size: 3 },
  { left: "70%", delay: "7.4s", dur: "17s", drift: "-36px", size: 2 },
  { left: "79%", delay: "0.8s", dur: "13s", drift: "44px", size: 2 },
  { left: "88%", delay: "5.5s", dur: "15s", drift: "-28px", size: 3 },
  { left: "95%", delay: "9.1s", dur: "12s", drift: "18px", size: 2 },
];

export function Hero() {
  // The film is optional: drop the file in public/media and the hero picks it up.
  const hasFilm = fs.existsSync(path.join(process.cwd(), "public", heroFilm.src));

  return (
    <section className="relative isolate overflow-hidden bg-black">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {hasFilm ? (
          <video
            className="h-full w-full object-cover opacity-40 motion-reduce:hidden"
            src={heroFilm.src}
            poster={heroFilm.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        ) : null}
        <Image
          src={heroFilm.poster}
          alt=""
          fill
          priority
          quality={55}
          sizes="100vw"
          className={
            hasFilm
              ? "hidden object-cover opacity-35 motion-reduce:block"
              : "object-cover object-[50%_30%] opacity-35"
          }
          style={{ filter: "grayscale(0.55) contrast(1.15)" }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_40%,transparent_10%,#000_78%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(60%_100%_at_50%_100%,rgb(228_18_9/0.28),transparent_70%)]" />
        {EMBERS.map((e) => (
          <span
            key={e.left}
            className="absolute bottom-0 hidden rounded-full bg-gold-highlight opacity-0 motion-safe:block motion-safe:animate-[ember-rise_var(--dur)_linear_infinite]"
            style={
              {
                left: e.left,
                width: e.size,
                height: e.size,
                animationDelay: e.delay,
                "--dur": e.dur,
                "--drift": e.drift,
                boxShadow: "0 0 8px 2px rgb(255 120 60 / 0.7)",
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pb-20 pt-12 sm:px-6 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:px-8 lg:py-16">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="text-xs uppercase tracking-[0.32em] text-gold-core sm:text-sm">
            {arts.map((a) => a.name).join(" · ")}
            <span className="hidden sm:inline"> — </span>
            <br className="sm:hidden" />
            Stockton · Sacramento
          </p>

          <h1 className="mt-5 font-display leading-[0.95] text-white">
            <span className="block text-[clamp(3rem,10vw,7.5rem)]">Unleash</span>
            <span className="block whitespace-nowrap text-[clamp(1.9rem,8vw,4.2rem)] text-red-core lg:text-[clamp(2.6rem,4.4vw,4.4rem)]">
              Your Potential
            </span>
          </h1>

          <div className="gold-rule mx-auto mt-7 w-40 lg:mx-0" />

          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-text-body lg:mx-0">
            The home of the Mestizo Method — a lifetime&rsquo;s synthesis of Filipino
            martial arts, built by Grandmaster Rudy Torres and carried forward by
            the instructors who trained under him.
          </p>

          <div className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/trial"
              className="w-full rounded-sm bg-red-fill px-8 py-3.5 text-center text-sm font-medium text-white shadow-[0_0_40px_-8px_rgb(228_18_9/0.8)] transition-colors hover:bg-red-press sm:w-auto"
            >
              Start Free — First Lessons On Us
            </Link>
            <Link
              href="/train"
              className="w-full rounded-sm border border-gold-core/60 px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight sm:w-auto"
            >
              Train in Person
            </Link>
          </div>
        </div>

        <div className="order-1 flex justify-center lg:order-2">
          <CrestMedallion realtime priority className="w-[min(68vw,18rem)] sm:w-80 lg:w-[min(34vw,29rem)]" />
        </div>
      </div>

      <Marquee />
    </section>
  );
}

const WORDS = [...arts.flatMap(namesUnder), "Mestizo Method", "Fear None", "Respect All"];

/** "Fear none, respect all" is the motto on the Torres Dojo T.E.K. patch. */
function Marquee() {
  const run = [...WORDS, ...WORDS];
  return (
    <div aria-hidden="true" className="relative border-y border-white/10 bg-black/60 py-4">
      <div className="flex w-max motion-safe:animate-[marquee_38s_linear_infinite]">
        {[0, 1].map((half) => (
          <ul key={half} className="flex shrink-0 items-center">
            {run.map((word, i) => (
              <li key={`${half}-${i}`} className="flex items-center">
                <span className="px-8 font-display text-xl uppercase tracking-[0.25em] text-white/70 sm:text-2xl">
                  {word}
                </span>
                <span className="h-1.5 w-1.5 rotate-45 bg-red-fill" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
