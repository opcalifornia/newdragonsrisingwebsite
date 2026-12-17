/**
 * Sample data is how this build shows a feature working before the real
 * facts exist: a product with a made-up price, a seminar with a made-up
 * date. Every such record carries `sample: true`.
 *
 * It renders — with a visible "Sample" badge — everywhere except a Vercel
 * production deploy, where it is filtered out entirely so no invented
 * price or date can reach a real customer. Set NDR_HIDE_SAMPLE_DATA=1 to
 * preview that production behaviour anywhere.
 */
export const showSampleData =
  process.env.VERCEL_ENV !== "production" && process.env.NDR_HIDE_SAMPLE_DATA !== "1";

export function withoutHiddenSamples<T extends { sample?: boolean }>(items: readonly T[]): T[] {
  return showSampleData ? [...items] : items.filter((item) => !item.sample);
}
