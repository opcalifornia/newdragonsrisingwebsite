import Image from "next/image";
import Link from "next/link";
import { FacebookIcon, InstagramIcon } from "@/components/ui/social-icons";
import { footerNav, legalNav, siteConfig, socialLinks } from "@/lib/site-config";
import { cityLine, formatAddress, getLocation } from "@/lib/data/locations";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const { contact } = siteConfig;
  const sacramento = getLocation("sacramento");

  return (
    <footer className="relative mt-28 overflow-hidden bg-black">
      <div className="gold-rule" />
      {/* The crest, enormous and almost gone, behind everything. */}
      <Image
        src="/brand/crest-512.png"
        alt=""
        width={512}
        height={512}
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-10 h-[34rem] w-[34rem] max-w-none opacity-[0.05]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <div className="flex items-center gap-4">
              <Image src="/brand/crest-192.png" alt="" width={72} height={72} />
              <div>
                <p className="font-display text-xl tracking-wide text-white">{siteConfig.name}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gold-core">
                  American Filipino Martial Arts Assoc. · Mestizo Method
                </p>
              </div>
            </div>

            <address className="mt-8 space-y-2 text-sm not-italic text-text-muted">
              <p>
                <span className="block text-xs uppercase tracking-[0.2em] text-gold-core">Stockton · home school</span>
                {contact.address.line1}
                <br />
                {contact.address.city}, {contact.address.state} {contact.address.zip}
              </p>
              <p>
                <a href={contact.phoneHref} className="hover:text-white">
                  {contact.phone}
                </a>
              </p>
              <p>
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </p>
              <p className="pt-4">
                <span className="block text-xs uppercase tracking-[0.2em] text-gold-core">Sacramento · new location</span>
                {formatAddress(sacramento) ?? `${cityLine(sacramento)}. Address to be announced.`}
                <br />
                <Link href={sacramento.href} className="underline hover:text-white">
                  Request an intro class
                </Link>
              </p>
            </address>

            {(socialLinks.facebook || socialLinks.instagram) && (
              <div className="mt-6 flex gap-4">
                {socialLinks.facebook && (
                  <a href={socialLinks.facebook} aria-label="Facebook" className="text-text-muted hover:text-white">
                    <FacebookIcon className="h-5 w-5" />
                  </a>
                )}
                {socialLinks.instagram && (
                  <a href={socialLinks.instagram} aria-label="Instagram" className="text-text-muted hover:text-white">
                    <InstagramIcon className="h-5 w-5" />
                  </a>
                )}
              </div>
            )}

            <Link
              href="/trial"
              className="mt-8 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-red-press"
            >
              Start Free — First Lessons On Us
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <p className="text-xs uppercase tracking-[0.2em] text-red-highlight">{group.title}</p>
                <ul className="mt-4 space-y-2.5 text-sm text-text-muted">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-white">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
