import { getAcademyPath } from "@/lib/data/academy";
import { getArt, getArts, type ArtSlug } from "@/lib/data/arts";
import { DEFAULT_LOCATION, getLocation } from "@/lib/data/locations";
import { disciplineLabel, isOutlineVisible, type TrainingModule } from "@/lib/data/modules";
import { isFreePreviewLesson, TRIAL_MODULE_SLUG } from "@/lib/data/trial-offer";

/**
 * The Academy's catalogue, flattened into plain data the browse screen
 * (a client component) can filter and lay out in rows. Everything here
 * comes from the course data; nothing is counted or timed that the data
 * doesn't hold. Lessons are left out while a course's outline is a
 * stand-in that the live site withholds.
 */
export type CatalogImage = { src: string; alt: string };

export type CatalogLesson = {
  id: string;
  title: string;
  /** 1-based position of the unit in the course, and of the lesson in the unit. */
  unit: number;
  number: number;
  free: boolean;
  href: string;
  thumb: string;
  courseSlug: string;
  courseTitle: string;
};

/** One of the dojo's arts, as the Academy lays its rows out. */
export type CatalogArt = {
  slug: ArtSlug;
  name: string;
  /** Names taught under it, e.g. Kali and Arnis under Esgrima. */
  includes: string[];
  /** The art's own page. */
  href: string;
  /** Where it is taught in person, for an art with nothing to watch yet. */
  classPage: string;
  classLabel: string;
};

export type CatalogCourse = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  art: ArtSlug;
  /** "Esgrima", or "Esgrima · Kali" for a course filed under a name within the art. */
  discipline: string;
  level: string;
  priceUsd: number;
  /** 1-based place on its art's path from beginner to instructor. */
  order: number;
  poster: CatalogImage;
  backdrop: CatalogImage;
  sample: boolean;
  outlineIsSample: boolean;
  lessons: CatalogLesson[];
  /** Where "watch free" goes: the first free lesson, when the outline is public. */
  freeHref: string | null;
  /** True for the course the free-lessons sign-up (/trial) opens. */
  trialOffer: boolean;
};

export function lessonHref(courseSlug: string, lessonId: string) {
  return `/modules/${courseSlug}/${lessonId}`;
}

export function toCatalogCourse(m: TrainingModule, order: number): CatalogCourse {
  const lessons: CatalogLesson[] = isOutlineVisible(m)
    ? m.curriculum.flatMap((unit, u) =>
        unit.lessons.map((lesson, l) => ({
          id: lesson.id,
          title: lesson.title,
          unit: u + 1,
          number: l + 1,
          free: isFreePreviewLesson(m.slug, lesson.id),
          href: lessonHref(m.slug, lesson.id),
          // TODO(client): each lesson's own still, once it is filmed.
          thumb: (u + l) % 2 === 0 ? m.backdrop.src : m.image.src,
          courseSlug: m.slug,
          courseTitle: m.title,
        })),
      )
    : [];

  return {
    slug: m.slug,
    title: m.title,
    tagline: m.tagline,
    description: m.description ?? m.tagline,
    art: m.art,
    discipline: disciplineLabel(m, getArt(m.art)?.name),
    level: m.level,
    priceUsd: m.priceUsd,
    order,
    poster: m.poster,
    backdrop: m.backdrop,
    sample: Boolean(m.sample),
    outlineIsSample: m.outlineIsSample,
    lessons,
    freeHref: lessons.find((l) => l.free)?.href ?? null,
    trialOffer: m.slug === TRIAL_MODULE_SLUG,
  };
}

/** Every course, art by art, each art's courses in path order and numbered from one. */
export function getCatalog(): CatalogCourse[] {
  const inPathOrder = getAcademyPath().flatMap((step) => step.modules);
  return getArts().flatMap((art) =>
    inPathOrder.filter((m) => m.art === art.slug).map((m, i) => toCatalogCourse(m, i + 1)),
  );
}

export function getCatalogArts(): CatalogArt[] {
  const home = getLocation(DEFAULT_LOCATION);
  return getArts().map((art) => ({
    slug: art.slug,
    name: art.name,
    includes: art.branches.map((b) => b.name),
    href: `/arts/${art.slug}`,
    classPage: art.classPage,
    classLabel: `${art.name} classes in ${home.city}`,
  }));
}

/** What the signed-in visitor has done, as /api/academy/progress returns it. */
export type AcademyProgress = {
  authenticated: boolean;
  allAccess: boolean;
  courses: Record<string, { completedLessonIds: string[]; completedAt: string | null }>;
};

export const NO_PROGRESS: AcademyProgress = { authenticated: false, allAccess: false, courses: {} };
