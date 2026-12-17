import { cn } from "@/lib/utils";
import { LEVEL_ORDER, type ModuleLevel } from "@/lib/data/modules";

/** Where a course sits on the path from beginner to instructor. Wraps rather than scrolls on narrow screens. */
export function CurriculumPath({ current }: { current: ModuleLevel }) {
  const currentIndex = LEVEL_ORDER.indexOf(current);

  return (
    <ol className="flex flex-wrap items-center gap-2 py-4">
      {LEVEL_ORDER.map((level, i) => {
        const isCurrent = i === currentIndex;
        return (
          <li key={level} className="flex items-center gap-2">
            <span
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex h-12 min-w-24 items-center justify-center rounded-sm border px-4 text-center text-xs sm:h-14 sm:min-w-28",
                isCurrent
                  ? "border-gold-core bg-gold-core/10 text-white"
                  : i < currentIndex
                    ? "border-surface-border text-text-muted"
                    : "border-dashed border-surface-border text-text-muted",
              )}
            >
              {level}
            </span>
            {i < LEVEL_ORDER.length - 1 && (
              <span aria-hidden="true" className="hidden h-px w-5 shrink-0 bg-surface-border sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
