import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { libraryVideos } from "@/lib/data/videos";

export const metadata: Metadata = {
  title: "Video Library",
  description: "Technique, lineage and seminar footage from New Dragons Rising.",
};

const minutes = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function VideosPage() {
  const topics = [...new Set(libraryVideos.map((v) => v.topic))];

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Watch</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
        Video <span className="text-gold-foil">library</span>
      </h1>

      {libraryVideos.length === 0 ? (
        <div className="mt-12 max-w-2xl rounded-sm border border-dashed border-white/15 p-8">
          <h2 className="font-display text-2xl text-white">Filming is under way</h2>
          <p className="mt-3 leading-relaxed text-text-body">
            Technique breakdowns, the history of the Mestizo Method in Grandmaster
            Torres&rsquo; own words, and footage from the floor will be published here as each
            is finished. The Academy&rsquo;s opening lessons will be first.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/trial" className="rounded-sm bg-red-fill px-6 py-3 text-center text-sm font-medium text-white hover:bg-red-press">
              Get the free lessons
            </Link>
            <Link href="/blog" className="rounded-sm border border-white/25 px-6 py-3 text-center text-sm text-white hover:border-white">
              Read the blog meanwhile
            </Link>
          </div>
        </div>
      ) : (
        topics.map((topic) => (
          <section key={topic} className="mt-14">
            <h2 className="font-display text-2xl text-white">{topic}</h2>
            <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {libraryVideos
                .filter((v) => v.topic === topic)
                .map((video) => (
                  <li key={video.slug}>
                    <a
                      href={`https://stream.mux.com/${video.playbackId}.m3u8`}
                      className="group block overflow-hidden rounded-sm border border-white/10 hover:border-gold-core/70"
                    >
                      <div className="relative aspect-video">
                        <Image src={video.poster} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
                        <span className="absolute bottom-2 right-2 rounded-sm bg-black/80 px-1.5 py-0.5 text-xs text-white">
                          {minutes(video.durationSeconds)}
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-display text-lg text-white group-hover:text-gold-highlight">{video.title}</h3>
                        <p className="mt-1 text-sm text-text-muted">{video.description}</p>
                      </div>
                    </a>
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
