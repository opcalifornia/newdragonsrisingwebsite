import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/hero";
import { FederationPanel } from "@/components/federation-panel";
import { ArtsStrip } from "@/components/home/arts-strip";
import { IntentRouter } from "@/components/home/intent-router";
import { MestizoDepth } from "@/components/home/mestizo-depth";
import { WeaponsShowcase } from "@/components/home/weapons-showcase";
import { CrestMedallion } from "@/components/brand/crest-medallion";
import { Reveal } from "@/components/motion/reveal";
import { CardTilt } from "@/components/motion/card-tilt";
import { ModuleCard } from "@/components/modules/module-card";
import { ProductCard } from "@/components/shop/product-card";
import { Photo } from "@/components/ui/photo";
import { RattanDivider } from "@/components/ui/rattan-divider";
import { InstructorPortrait } from "@/components/ui/instructor-portrait";
import { getAllInstructors } from "@/lib/content/instructors";
import { getAllModules, livingInheritance } from "@/lib/data/modules";
import { getAllProducts } from "@/lib/data/products";
import { testimonials } from "@/lib/data/testimonials";

export default function Home() {
  const instructors = getAllInstructors().slice(0, 4);
  const modules = getAllModules()
    .filter((m) => !m.sample)
    .slice(0, 3);
  const products = getAllProducts().slice(0, 4);

  return (
    <>
      <Hero />
      <IntentRouter />

      {/* The hook: the client's chosen passage on where the art comes from. */}
      <section aria-label="A living inheritance" className="mx-auto max-w-5xl px-4 pb-28 text-center sm:px-6 lg:px-8">
        <Reveal>
          <RattanDivider className="max-w-[6rem]" />
          <p className="mt-10 font-display text-2xl leading-snug text-white sm:text-4xl sm:leading-[1.25]">
            {livingInheritance[0]}
          </p>
          <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed text-text-body sm:text-xl">
            {livingInheritance[1]}
          </p>
          <Link
            href="/trial"
            className="mt-10 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight"
          >
            Begin with the free lessons →
          </Link>
        </Reveal>
      </section>

      <ArtsStrip />

      {/* Vision — the old site's own words, beside the patch it showed with them. */}
      <section className="relative overflow-hidden border-y border-white/10 bg-surface py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:px-8">
          <Reveal>
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Our Vision</p>
            <p className="mt-6 font-display text-2xl leading-snug text-white sm:text-[2rem] sm:leading-[1.25]">
              We envision a world where the essence of Filipino martial arts is{" "}
              <span className="text-gold-foil">celebrated and practiced worldwide.</span>
            </p>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-body">
              Through our collaboration with the American Filipino Martial Arts Association, we
              aim to empower individuals with self-defense skills, foster a sense of community,
              and honor the ancestral lineage of these ancient practices.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center">
            <Image
              src="/images/heritage/torres-dojo-tek-patch.png"
              alt="The Torres Dojo T.E.K. patch: Philippine and Mexican flags over a red club with a fist, ringed by the words Fear None Respect All and Menehune Karate-Do."
              width={420}
              height={420}
              sizes="(min-width: 1024px) 360px, 70vw"
              className="h-auto w-[min(70vw,22rem)] drop-shadow-[0_30px_60px_rgb(228_18_9/0.35)]"
            />
          </Reveal>
        </div>
      </section>

      {/* The Mestizo Method */}
      <section className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <Photo
              src="/images/dojo/instructor-rattan.jpg"
              alt="An instructor in a black uniform on the mat, holding a pair of rattan sticks."
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[4/5]"
              imgClassName="object-[50%_25%]"
            />
          </Reveal>
          <div>
            <Reveal>
              <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">A living synthesis</p>
              <h2 className="mt-3 font-display text-4xl text-white sm:text-6xl">
                The <span className="text-gold-foil">Mestizo</span> Method
              </h2>
              <p className="mt-7 text-lg leading-relaxed text-text-body">
                New Dragons Rising was created by Grand Master Rudy Torres, formed alongside
                friends, family, and fellow martial artists into a method that seamlessly
                integrates Esgrima, Kali, and Arnis — not three separate systems studied in
                parallel, but one method built from where they meet.
              </p>
            </Reveal>
            <div className="mt-4 overflow-hidden">
              <MestizoDepth />
            </div>
            <Reveal>
              <Link
                href="/about/mestizo-method"
                className="inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight"
              >
                Read the full history →
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-label="The federation" className="mx-auto max-w-5xl px-4 pb-28 sm:px-6 lg:px-8">
        <Reveal>
          <FederationPanel link={{ href: "/about/lineage", label: "Read the lineage →" }} />
        </Reveal>
      </section>

      <WeaponsShowcase />

      {/* On the floor */}
      <section aria-labelledby="floor-heading" className="border-y border-white/10 bg-surface py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">On the floor</p>
            <h2 id="floor-heading" className="mt-3 max-w-3xl font-display text-3xl text-white sm:text-5xl">
              Trained in Stockton. Tested in competition.
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
            <Photo
              src="/images/dojo/champion-belt.jpg"
              alt="A student holding a championship belt and a padded stick, medals around her neck."
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="col-span-1 row-span-2 aspect-[3/5] lg:aspect-auto"
              imgClassName="object-[50%_20%]"
            />
            <Photo
              src="/images/dojo/partner-drill-01.jpg"
              alt="Two students drilling stick against padded stick on the mat."
              sizes="(min-width: 1024px) 50vw, 50vw"
              className="col-span-1 aspect-[4/3] lg:col-span-2 lg:aspect-[2/1]"
            />
            <Photo
              src="/images/dojo/group-selfie.jpg"
              alt="Six members crowded into a selfie at the dojo, fists raised and smiling."
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="col-span-1 aspect-[4/3] lg:aspect-auto"
              imgClassName="object-[50%_60%]"
            />
            <Photo
              src="/images/dojo/champions-belts.jpg"
              alt="Two men wearing championship belts and medals, crossing rattan sticks."
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="col-span-1 aspect-[4/3] lg:aspect-auto"
              imgClassName="object-[50%_30%]"
            />
            <Photo
              src="/images/dojo/sparring-overhead.jpg"
              alt="Two men sparring with rattan sticks, one striking from overhead."
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="col-span-2 aspect-[2/1]"
            />
          </div>

          <Reveal>
            <figure className="mx-auto mt-14 max-w-3xl text-center">
              <blockquote className="font-display text-xl italic leading-relaxed text-white/90 sm:text-2xl">
                &ldquo;In the past two years, I have been a proud member of a team that achieved
                the &lsquo;Las Vegas grand champion&rsquo; title in team (padded stick)
                competitions.&rdquo;
              </blockquote>
              <figcaption className="mt-4 text-sm text-text-muted">
                —{" "}
                <Link href="/instructors/jordan-corralejo" className="text-gold-core underline underline-offset-4 hover:text-gold-highlight">
                  Jordan Corralejo
                </Link>
                , from his own account of training under Grandmaster Torres
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* The Academy */}
      <section className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">The Academy</p>
              <h2 className="mt-3 font-display text-3xl text-white sm:text-5xl">
                Learn the Method from anywhere
              </h2>
              <p className="mt-4 max-w-2xl text-lg text-text-body">
                Three Esgrima courses, with Kali and Arnis among them, on one path. The first unit of the beginners
                course is free.
              </p>
            </div>
            <Link href="/academy" className="shrink-0 border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
              See the whole path →
            </Link>
          </div>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m, i) => (
            <Reveal key={m.slug} delay={i * 0.05}>
              <ModuleCard module={m} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Our Family */}
      <section className="border-y border-white/10 bg-surface py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Our Family</p>
                <h2 className="mt-3 font-display text-3xl text-white sm:text-5xl">
                  The people who carry it
                </h2>
              </div>
              <Link href="/instructors" className="shrink-0 border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
                Meet everyone →
              </Link>
            </div>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {instructors.map((instructor, i) => (
              <Reveal key={instructor.slug} delay={i * 0.05}>
                <Link href={`/instructors/${instructor.slug}`} className="block h-full">
                  <CardTilt className="h-full">
                    <InstructorPortrait
                      name={instructor.name}
                      image={instructor.image}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="rounded-none"
                    />
                    <div className="p-4">
                      <h3 className="font-display text-base text-white sm:text-lg">{instructor.name}</h3>
                      <p className="mt-1 text-xs text-red-highlight sm:text-sm">{instructor.title}</p>
                    </div>
                  </CardTilt>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">The Shop</p>
                <h2 className="mt-3 font-display text-3xl text-white sm:text-5xl">Gear for the work</h2>
              </div>
              <Link href="/shop" className="shrink-0 border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
                Visit the shop →
              </Link>
            </div>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="border-y border-white/10 bg-surface py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center font-display text-3xl text-white sm:text-4xl">
              What our students say
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <figure key={t.name} className="rounded-sm border border-white/10 p-6">
                  <blockquote className="text-text-body">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-4 text-sm text-white">
                    {t.name} <span className="text-text-muted">· {t.context}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Join */}
      <section className="relative isolate overflow-hidden py-28">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_100%,rgb(228_18_9/0.3),transparent_70%)]"
        />
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <CrestMedallion className="w-40 sm:w-48" />
          <h2 className="mt-10 font-display text-4xl text-white sm:text-6xl">
            Join <span className="text-gold-foil">New Dragons Rising</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg text-text-body">
            Explore the rich heritage of Filipino martial arts. Join us to learn, practice, and
            master Esgrima, Arnis, and Kali.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/trial"
              className="rounded-sm bg-red-fill px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press"
            >
              Start Free
            </Link>
            <Link
              href="/join"
              className="rounded-sm border border-gold-core/60 px-8 py-3.5 text-sm font-medium text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
            >
              Ways to join
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
