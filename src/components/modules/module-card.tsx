import Link from "next/link";
import { CardTilt } from "@/components/motion/card-tilt";
import { Photo } from "@/components/ui/photo";
import { SampleBadge } from "@/components/ui/sample-badge";
import { getArt } from "@/lib/data/arts";
import { disciplineLabel, type TrainingModule } from "@/lib/data/modules";

export function ModuleCard({ module: m }: { module: TrainingModule }) {
  return (
    <Link href={`/modules/${m.slug}`} className="block h-full">
      <CardTilt className="h-full">
        <div className="relative">
          <Photo
            src={m.image.src}
            alt={m.image.alt}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="aspect-[16/10] rounded-none"
          />
          {m.sample && <SampleBadge className="absolute left-3 top-3" />}
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-text-muted">
            <span>{disciplineLabel(m, getArt(m.art)?.name)}</span>
            <span className="text-gold-core">{m.level}</span>
          </div>
          <h3 className="mt-2 font-display text-lg text-white">{m.title}</h3>
          <p className="mt-1 text-sm text-text-muted">{m.tagline}</p>
          <p className="mt-4 font-display text-xl text-red-highlight">${m.priceUsd}</p>
        </div>
      </CardTilt>
    </Link>
  );
}
