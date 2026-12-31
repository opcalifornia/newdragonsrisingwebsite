import type { Metadata } from "next";
import Link from "next/link";
import { getLocation } from "@/lib/data/locations";
import { getTrialSlots } from "@/lib/data/schedule";
import { locationBreadcrumb } from "@/lib/structured-data";
import { Photo } from "@/components/ui/photo";
import { JsonLd } from "@/components/json-ld";
import { TrialClassForm } from "@/components/train/trial-class-form";
import { LocationSwitcher } from "@/components/location/location-switcher";
import { ClassSchedule, FindUs, FirstClassGuide, KidsBlock } from "@/components/location/location-sections";

const stockton = getLocation("stockton");

export const metadata: Metadata = {
  title: "Train in Stockton",
  description:
    "Train Esgrima, Taekwondo and Kenpo in person at the New Dragons Rising home school, 2614 East Poplar Street, Stockton, CA, under Grandmaster Rudy Torres. Book a trial class and see what a first class is like.",
  alternates: { canonical: "/train" },
};

export default function TrainPage() {
  const trialSlots = getTrialSlots("stockton");

  return (
    <div>
      <JsonLd data={locationBreadcrumb(stockton)} />

      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/sparring-overhead.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-45"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-36 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">
            The home school · {stockton.address?.line1} · {stockton.city}, {stockton.region}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] text-white sm:text-7xl">
            Train in <span className="text-gold-foil">Stockton</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-body">
            Red mats, rattan, and the people who built the Mestizo Method, under Grandmaster
            Rudy Torres. Come and try a class before you decide anything.
          </p>
          <a
            href="#book"
            className="mt-9 inline-block rounded-sm bg-red-fill px-8 py-3.5 text-sm font-medium text-white shadow-[0_0_40px_-8px_rgb(228_18_9/0.8)] transition-colors hover:bg-red-press"
          >
            Book a trial class
          </a>
        </div>
      </section>

      <div className="border-b border-white/10 bg-surface/60">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <LocationSwitcher page="stockton" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_440px]">
          <div className="min-w-0 space-y-20">
            <ClassSchedule location={stockton} />
            <KidsBlock location={stockton} />
            <FirstClassGuide location={stockton} />
            <FindUs location={stockton} />

            <div className="grid grid-cols-2 gap-3">
              <Photo
                src="/images/dojo/group-uniforms-mat.jpg"
                alt="Eight members in black uniforms posed together on the red mat."
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="aspect-[4/3]"
              />
              <Photo
                src="/images/dojo/partner-drill-01.jpg"
                alt="Two students drilling with sticks at the dojo."
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="aspect-[4/3]"
              />
            </div>
          </div>

          <aside id="book" className="h-fit scroll-mt-24 rounded-sm border border-gold-core/40 bg-surface p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl text-white">Book a trial class in Stockton</h2>
            <p className="mt-2 text-sm text-text-muted">
              {trialSlots.length > 0
                ? "Pick a class and we'll confirm by email."
                : "Tell us when you're free and an instructor will reply with a class time."}
            </p>
            <div className="mt-6">
              <TrialClassForm
                location="stockton"
                slots={trialSlots}
                askForWhom={stockton.kidsProgram !== null}
              />
            </div>
            <p className="mt-5 text-center text-sm text-text-muted">
              Closer to Sacramento?{" "}
              <Link href="/sacramento" className="text-white underline hover:text-gold-highlight">
                Train in Sacramento
              </Link>
              . Not near either?{" "}
              <Link href="/academy" className="text-white underline hover:text-gold-highlight">
                Learn online
              </Link>
              .
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
