import type { Metadata } from "next";
import Link from "next/link";
import { affiliateSchools, certificationSteps, programFees } from "@/lib/data/affiliates";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { LeadForm } from "@/components/forms/lead-form";
import { AffiliateForm } from "@/components/join/affiliate-form";

export const metadata: Metadata = {
  title: "Affiliates & Instructors",
  description:
    "Affiliate your school with New Dragons Rising or become a certified instructor of the Mestizo Method.",
};

export default function AffiliatesPage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/group-blades.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-40"
          imgClassName="object-[50%_25%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-36 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">American Filipino Martial Arts Assoc.</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] text-white sm:text-7xl">
            Bring the Method <span className="text-gold-foil">home</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-body">
            For schools that want to teach the Mestizo Method, and for martial artists who
            want to be certified to.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <figure className="mx-auto max-w-3xl text-center">
            <blockquote className="font-display text-2xl leading-relaxed text-white sm:text-3xl">
              &ldquo;New Dragons Rising extends a heartfelt invitation to martial artists and
              schools worldwide to join this movement of growth and diversity.&rdquo;
            </blockquote>
            <figcaption className="mt-5 text-sm text-text-muted">
              From the association&rsquo;s{" "}
              <Link href="/about/mestizo-method" className="text-gold-core underline underline-offset-4 hover:text-gold-highlight">
                account of the Mestizo Method
              </Link>
            </figcaption>
          </figure>
        </Reveal>

        <div className="gold-rule mx-auto my-20 max-w-md" />

        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
          <section aria-labelledby="school-heading">
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">For schools</p>
            <h2 id="school-heading" className="mt-3 font-display text-3xl text-white sm:text-4xl">
              Affiliate your school
            </h2>
            <p className="mt-5 leading-relaxed text-text-body">
              The Mestizo Method serves as an invitation to martial artists and schools: to
              step out of their comfort zones and engage in a collaborative exchange of
              knowledge. Tell us about your school and Grandmaster Torres&rsquo; team will be
              in touch.
            </p>
            {programFees.affiliateAnnualUsd !== null && (
              <p className="mt-4 font-display text-xl text-red-highlight">
                ${programFees.affiliateAnnualUsd} per year
              </p>
            )}
            {affiliateSchools.length > 0 && (
              <Link href="/schools" className="mt-5 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
                See the school directory →
              </Link>
            )}
            <div className="mt-8 rounded-sm border border-white/10 bg-surface p-6">
              <AffiliateForm />
            </div>
          </section>

          <section aria-labelledby="instructor-heading">
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">For instructors</p>
            <h2 id="instructor-heading" className="mt-3 font-display text-3xl text-white sm:text-4xl">
              Instructor certification
            </h2>
            <p className="mt-5 leading-relaxed text-text-body">
              Certification is how the Method stays the Method as it travels: an instructor
              who carries the name has been taught, tested and signed off by the people who
              built it.
            </p>

            {certificationSteps.length > 0 ? (
              <ol className="mt-8 space-y-5">
                {certificationSteps.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="font-display text-2xl text-gold-core">0{i + 1}</span>
                    <span>
                      <span className="block text-white">{step.title}</span>
                      <span className="block text-sm text-text-muted">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 text-sm text-text-muted">
                The requirements are set with each candidate. Tell us about your background
                and we&rsquo;ll tell you where you&rsquo;d start.
              </p>
            )}
            {programFees.certificationUsd !== null && (
              <p className="mt-4 font-display text-xl text-red-highlight">${programFees.certificationUsd}</p>
            )}

            <div className="mt-8 rounded-sm border border-white/10 bg-surface p-6">
              <LeadForm
                formType="instructor"
                idPrefix="instructor"
                submitLabel="Ask About Certification"
                successText="Thank you — we have your details and will be in touch."
                fields={[
                  { name: "name", label: "Your name", required: true, autoComplete: "name" },
                  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
                  { name: "location", label: "City and state / country" },
                  {
                    name: "background",
                    label: "Your martial arts background",
                    type: "textarea",
                    required: true,
                    placeholder: "Arts, ranks, who you trained under, how long you've taught",
                  },
                ]}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
