import { withoutHiddenSamples } from "@/lib/sample-data";

/**
 * Shop catalog. The old site had no shop, so EVERY product here is sample
 * data (`sample: true`): names, prices, variants and descriptions are
 * stand-ins that show the shop working. They render with a "Sample" badge
 * in previews and are filtered out of a production deploy.
 *
 * TODO(client): the real products — name, price, variants, photos, which
 * need each belongs to, and what goes in the starter kit.
 */

export type ProductCategory =
  | "Training Weapons"
  | "Apparel"
  | "Patches"
  | "Digital"
  | "Kits";

/** The shop is browsed by what the buyer is trying to do, not by SKU type. */
export const SHOP_NEEDS = [
  {
    id: "starting-out",
    title: "Starting out",
    blurb: "Everything for a first month on the mat, and nothing you won't use.",
  },
  {
    id: "train-at-home",
    title: "Training at home",
    blurb: "Solo drilling between classes, or following the Academy from anywhere.",
  },
  {
    id: "wear-the-crest",
    title: "Wear the crest",
    blurb: "The dragons, the sun and the eagle, on your back and on your bag.",
  },
  {
    id: "learn-anywhere",
    title: "Learn anywhere",
    blurb: "Downloads and seminar recordings. Yours the moment you check out.",
  },
] as const;

export type ShopNeedId = (typeof SHOP_NEEDS)[number]["id"];

export type Product = {
  slug: string;
  name: string;
  category: ProductCategory;
  kind: "physical" | "digital";
  needs: ShopNeedId[];
  priceUsd: number;
  description: string;
  variants?: { label: string; options: string[] }[];
  /** For a kit: the products inside it. */
  kitOf?: string[];
  /** For a recording: the seminar it was filmed at. */
  recordingOfEvent?: string;
  /**
   * For a digital product: the private file delivered after payment.
   * TODO(client): upload the file to the video/file host and set this.
   */
  downloadKey?: string | null;
  sample?: boolean;
};

export const products: Product[] = [
  {
    slug: "starter-kit",
    name: "Starter Kit",
    category: "Kits",
    kind: "physical",
    needs: ["starting-out"],
    priceUsd: 59,
    description: "A rattan stick, a padded stick and the crest patch, together.",
    kitOf: ["rattan-training-stick", "padded-training-stick", "ndr-patch"],
    sample: true,
  },
  {
    slug: "rattan-training-stick",
    name: "Rattan Training Stick",
    category: "Training Weapons",
    kind: "physical",
    needs: ["starting-out", "train-at-home"],
    priceUsd: 24,
    description: "Rattan stick for Escrima, Arnis, and Kali drilling.",
    variants: [{ label: "Length", options: ['26"', '28"', '30"'] }],
    sample: true,
  },
  {
    slug: "padded-training-stick",
    name: "Padded Training Stick",
    category: "Training Weapons",
    kind: "physical",
    needs: ["starting-out", "train-at-home"],
    priceUsd: 34,
    description: "Foam-padded stick for contact drills.",
    sample: true,
  },
  {
    slug: "training-blade",
    name: "Training Blade",
    category: "Training Weapons",
    kind: "physical",
    needs: ["train-at-home"],
    priceUsd: 29,
    description: "Blunted training blade for dagger work.",
    sample: true,
  },
  {
    slug: "ndr-training-shirt",
    name: "New Dragons Rising Training Shirt",
    category: "Apparel",
    kind: "physical",
    needs: ["wear-the-crest"],
    priceUsd: 28,
    description: "Training shirt with the NDR crest.",
    variants: [{ label: "Size", options: ["S", "M", "L", "XL", "XXL"] }],
    sample: true,
  },
  {
    slug: "ndr-patch",
    name: "New Dragons Rising Patch",
    category: "Patches",
    kind: "physical",
    needs: ["wear-the-crest", "starting-out"],
    priceUsd: 10,
    description: "Embroidered crest patch for uniform or bag.",
    sample: true,
  },
  {
    slug: "mestizo-method-vol-1",
    name: "Mestizo Method Vol. 1 (Digital Download)",
    category: "Digital",
    kind: "digital",
    needs: ["learn-anywhere"],
    priceUsd: 45,
    description: "Curriculum video download.",
    downloadKey: null,
    sample: true,
  },
  {
    slug: "recording-kali-advanced-seminar-spring",
    name: "Kali Advanced Techniques Seminar — Recording",
    category: "Digital",
    kind: "digital",
    needs: ["learn-anywhere"],
    priceUsd: 60,
    description: "The full seminar, filmed, for those who couldn't be in the room.",
    recordingOfEvent: "kali-advanced-seminar-spring",
    downloadKey: null,
    sample: true,
  },
];

/**
 * TODO(client): real measurements. Until this is filled in, the size
 * guide page says so instead of guessing at a chart.
 */
export const sizeGuide: {
  apparel: { size: string; chest: string; length: string }[];
  sticks: { height: string; length: string }[];
} | null = null;

export function getAllProducts() {
  return withoutHiddenSamples(products);
}

export function getProductBySlug(slug: string) {
  return getAllProducts().find((p) => p.slug === slug);
}

export function getProductsByNeed(need: ShopNeedId) {
  return getAllProducts().filter((p) => p.needs.includes(need));
}

export function getRecordingForEvent(eventSlug: string) {
  return getAllProducts().find((p) => p.recordingOfEvent === eventSlug);
}
