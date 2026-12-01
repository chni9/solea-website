import Image from "next/image";
import type {Photo} from "@/content/types";

type PhotoSlotProps = {
  photo: Photo | null;
  caption?: string;
  ratio?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  shape?: "rounded" | "flush" | "circle";
};

const shapes = {
  rounded: "rounded-md",
  flush: "",
  circle: "rounded-full",
};

export function PhotoSlot({
  photo,
  caption = "",
  ratio = "aspect-[4/5]",
  className = "",
  priority = false,
  sizes = "(min-width: 900px) 40vw, 100vw",
  shape = "rounded",
}: PhotoSlotProps) {
  return (
    <figure className={`group ${className}`} aria-hidden={photo?.alt || caption ? undefined : true}>
      <div className={`relative overflow-hidden bg-sand ${shapes[shape]} ${ratio}`}>
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            unoptimized
            priority={priority}
            sizes={sizes}
            className="media-zoom photo-tone object-cover"
            style={{objectPosition: photo.position}}
          />
        ) : (
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_74%_30%,rgba(181,85,43,0.16),transparent_42%),linear-gradient(165deg,#f3ebdd_0%,#e4d9c7_100%)]"
            aria-hidden="true"
          />
        )}
      </div>
      {caption ? <figcaption className="label mt-3 text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
