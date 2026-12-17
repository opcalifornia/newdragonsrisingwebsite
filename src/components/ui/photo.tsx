import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A real photograph, graded to sit in the black: slightly crushed, a
 * little desaturated, vignetted. Pass `plain` for portraits and product
 * shots that should be shown as they are.
 */
export function Photo({
  src,
  alt,
  sizes,
  className,
  imgClassName,
  priority,
  plain,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  plain?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-sm", !plain && "photo-cinematic", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imgClassName)}
      />
    </div>
  );
}
