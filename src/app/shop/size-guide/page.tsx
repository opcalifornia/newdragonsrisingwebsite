import type { Metadata } from "next";
import Link from "next/link";
import { sizeGuide } from "@/lib/data/products";

export const metadata: Metadata = {
  title: "Size Guide",
  description: "How to choose a stick length and an apparel size from the New Dragons Rising shop.",
};

export default function SizeGuidePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">The Shop</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-5xl">Size guide</h1>

      {sizeGuide === null ? (
        <div className="mt-10 rounded-sm border border-dashed border-white/15 p-8">
          <p className="text-text-body">
            We&rsquo;re measuring everything properly before we publish a chart — a guessed
            size guide is worse than none. Until it&rsquo;s here, tell us your height and what
            you&rsquo;re ordering and an instructor will tell you what to get.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white hover:bg-red-press"
          >
            Ask for a size
          </Link>
        </div>
      ) : (
        <>
          <section className="mt-12">
            <h2 className="font-display text-2xl text-white">Sticks</h2>
            <div className="relative mt-4 overflow-x-auto">
              <table className="w-full min-w-[20rem] text-left text-sm">
                <thead className="text-text-muted">
                  <tr>
                    <th scope="col" className="border-b border-white/10 py-3 pr-4 font-normal">Your height</th>
                    <th scope="col" className="border-b border-white/10 py-3 font-normal">Stick length</th>
                  </tr>
                </thead>
                <tbody className="text-white">
                  {sizeGuide.sticks.map((row) => (
                    <tr key={row.height}>
                      <td className="border-b border-white/10 py-3 pr-4">{row.height}</td>
                      <td className="border-b border-white/10 py-3">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="mt-12">
            <h2 className="font-display text-2xl text-white">Apparel</h2>
            <div className="relative mt-4 overflow-x-auto">
              <table className="w-full min-w-[24rem] text-left text-sm">
                <thead className="text-text-muted">
                  <tr>
                    <th scope="col" className="border-b border-white/10 py-3 pr-4 font-normal">Size</th>
                    <th scope="col" className="border-b border-white/10 py-3 pr-4 font-normal">Chest</th>
                    <th scope="col" className="border-b border-white/10 py-3 font-normal">Length</th>
                  </tr>
                </thead>
                <tbody className="text-white">
                  {sizeGuide.apparel.map((row) => (
                    <tr key={row.size}>
                      <td className="border-b border-white/10 py-3 pr-4">{row.size}</td>
                      <td className="border-b border-white/10 py-3 pr-4">{row.chest}</td>
                      <td className="border-b border-white/10 py-3">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
