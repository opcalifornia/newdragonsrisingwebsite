import { Photo } from "@/components/ui/photo";
import { PortraitPlaceholder } from "@/components/ui/portrait-placeholder";

/**
 * A real portrait where the old site named who is in the photo; the lit
 * initials panel otherwise. Nobody is matched to a photograph by guesswork.
 */
export function InstructorPortrait({
  name,
  image,
  aspect = "aspect-[4/5]",
  sizes,
  className,
}: {
  name: string;
  image: string;
  aspect?: string;
  sizes: string;
  className?: string;
}) {
  if (!image.startsWith("/")) {
    return <PortraitPlaceholder name={name} aspect={aspect} className={className} />;
  }
  return (
    <Photo
      src={image}
      alt={`Portrait of ${name}`}
      sizes={sizes}
      plain
      className={`${aspect} ${className ?? ""}`}
      imgClassName="object-top"
    />
  );
}
