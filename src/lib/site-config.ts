export const siteConfig = {
  name: "New Dragons Rising",
  shortName: "NDR",
  tagline: "Unleash Your Potential",
  description:
    "New Dragons Rising is a Filipino martial arts association founded by Grandmaster Rudy Torres, teaching Esgrima, Taekwondo and Kenpo at its home school in Stockton, CA, with Kali and Arnis taught under Esgrima through the Mestizo Method, and a new location in Sacramento.",
  url: "https://www.newdragonsrising.com",
  // The association's own contact details, which are the Stockton home
  // school's. Per-city details (Sacramento included) live in
  // src/lib/data/locations.ts.
  contact: {
    phone: "(209) 507-9630",
    phoneHref: "tel:+12095079630",
    email: "newdragonsrisingtek@gmail.com",
    address: {
      line1: "2614 East Poplar Street",
      city: "Stockton",
      state: "CA",
      zip: "95205",
    },
  },
} as const;

/**
 * TODO: the client's old Wix site links these icons to Wix's own template
 * accounts (facebook.com/wix, instagram.com/wix) instead of NDR's real
 * profiles. Do not ship these as-is — replace with the real NDR social
 * URLs before launch. Left null so the footer can hide an icon rather
 * than link somewhere wrong.
 */
export const socialLinks = {
  facebook: null as string | null, // TODO: real NDR Facebook URL
  instagram: null as string | null, // TODO: real NDR Instagram URL
};

/**
 * Orders at or above this subtotal ship free; the cart, the product page
 * and checkout all read this one value. null hides every mention of it.
 * TODO(client): set the real threshold (or leave null for none).
 */
export const freeShippingThresholdUsd: number | null = null;

/**
 * Flat shipping charge for orders under the threshold, added at checkout.
 * TODO(client): the real rate. null = no shipping line is added (set
 * rates in the Stripe dashboard instead, or leave unshipped until known).
 */
export const flatShippingRateUsd: number | null = null;

/**
 * Where members talk to each other. The site hosts no public posting of
 * its own (the old site's open Groups feed filled with spam); it links
 * out to a space the dojo moderates.
 * TODO(client): the invite URL of the real community (Discord, Facebook
 * group, Skool, …) and its name.
 */
export const community: { name: string; url: string } | null = null;

/**
 * The hero plays this file behind the crest when it exists in public/.
 * Shoot ~10 seconds, muted, looping, 1920×1080 or wider, under 4 MB.
 */
export const heroFilm = {
  src: "/media/hero-loop.mp4",
  poster: "/images/dojo/sparring-overhead.jpg",
};

export const primaryNav = [
  { label: "Academy", href: "/academy" },
  // The three arts; the class pages for each live under /classes.
  { label: "Arts", href: "/arts", also: ["/classes"] },
  // One entry for both cities: /train is the home school and carries the
  // Stockton / Sacramento switcher. `also` keeps it lit on /sacramento.
  { label: "Train", href: "/train", also: ["/sacramento"] },
  { label: "Seminars", href: "/seminars" },
  { label: "Shop", href: "/shop" },
  { label: "Lineage", href: "/about" },
  { label: "Instructors", href: "/instructors" },
  { label: "Affiliates", href: "/affiliates" },
] as const satisfies readonly { label: string; href: string; also?: readonly string[] }[];

/** Everything else, grouped for the footer and the mobile menu. */
export const footerNav = [
  {
    title: "Learn",
    links: [
      { label: "The Academy", href: "/academy" },
      { label: "The arts", href: "/arts" },
      { label: "Start free", href: "/trial" },
      { label: "Rank testing", href: "/academy/testing" },
      { label: "Video library", href: "/videos" },
      { label: "Questions", href: "/faq" },
      { label: "Glossary", href: "/glossary" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Train",
    links: [
      { label: "Train in Stockton", href: "/train" },
      { label: "Train in Sacramento", href: "/sacramento" },
      { label: "Esgrima classes", href: "/classes/esgrima-stockton" },
      { label: "Taekwondo classes", href: "/classes/taekwondo-stockton" },
      { label: "Kenpo classes", href: "/classes/kenpo-stockton" },
      { label: "Seminars & events", href: "/seminars" },
      { label: "Instructors", href: "/instructors" },
      { label: "Shop", href: "/shop" },
    ],
  },
  {
    title: "The Association",
    links: [
      { label: "About", href: "/about" },
      { label: "The Mestizo Method", href: "/about/mestizo-method" },
      { label: "Lineage", href: "/about/lineage" },
      { label: "In Memoriam: Rudy Torres Jr.", href: "/about/in-memoriam" },
      { label: "Affiliates & instructors", href: "/affiliates" },
      { label: "School directory", href: "/schools" },
      { label: "Community", href: "/community" },
    ],
  },
] as const;

export const aboutNav = [
  { label: "The Association", href: "/about" },
  { label: "The Mestizo Method", href: "/about/mestizo-method" },
  { label: "Lineage", href: "/about/lineage" },
  { label: "In Memoriam: Rudy Torres Jr.", href: "/about/in-memoriam" },
] as const;

export const legalNav = [
  { label: "Privacy Policy", href: "/legal/privacy-policy" },
  { label: "Terms & Conditions", href: "/legal/terms-and-conditions" },
  { label: "Refund Policy", href: "/legal/refund-policy" },
  { label: "Shipping Policy", href: "/legal/shipping-policy" },
  { label: "Liability Waiver", href: "/legal/liability-waiver" },
  { label: "Accessibility Statement", href: "/legal/accessibility-statement" },
] as const;
