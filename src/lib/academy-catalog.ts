import { getAcademyPath } from "@/lib/data/academy";
import { isOutlineVisible, type TrainingModule } from "@/lib/data/modules";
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
  discipline: string;
};

export type CatalogCourse = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  discipline: string;
  level: string;
  priceUsd: number;
  /** 1-based place on the path from beginner to instructor. */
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
          discipline: m.discipline,
        })),
      )
    : [];

  return {
    slug: m.slug,
    title: m.title,
    tagline: m.tagline,
    description: m.description ?? m.tagline,
    discipline: m.discipline,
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

export function getCatalog(): CatalogCourse[] {
  return getAcademyPath()
    .flatMap((step) => step.modules)
    .map((m, i) => toCatalogCourse(m, i + 1));
}

/** What the signed-in visitor has done, as /api/academy/progress returns it. */
export type AcademyProgress = {
  authenticated: boolean;
  allAccess: boolean;
  courses: Record<string, { completedLessonIds: string[]; completedAt: string | null }>;
};

export const NO_PROGRESS: AcademyProgress = { authenticated: false, allAccess: false, courses: {} };
