import Image from "next/image";
import {mediaFiles} from "@/content/media";
import type {MediaId} from "@/content/types";

type PhotoSlotProps = {
  id: MediaId;
  caption: string;
  ratio?: string;
  className?: string;
  priority?: boolean;
  captionPlacement?: "below" | "sr";
  sizes?: string;
  surface?: "grove" | "horizon";
  decorative?: boolean;
  flush?: boolean;
};

export function PhotoSlot({
  id,
  caption,
  ratio = "aspect-[4/5]",
  className = "",
  priority = false,
  captionPlacement = "below",
  sizes = "(min-width: 900px) 40vw, 100vw",
  surface = "grove",
  decorative = false,
  flush = false,
}: PhotoSlotProps) {
  const src = mediaFiles[id];
  const empty =
    surface === "horizon"
      ? "bg-[radial-gradient(ellipse_at_50%_78%,rgba(253,250,243,0.55),transparent_28%),radial-gradient(ellipse_at_72%_62%,rgba(201,103,54,0.35),transparent_24%),linear-gradient(180deg,#2c3b31_0%,#4e6754_46%,#d7c4a4_74%,#8d6b52_100%)]"
      : "bg-[radial-gradient(ellipse_at_28%_18%,rgba(253,250,243,0.5),transparent_46%),radial-gradient(ellipse_at_80%_88%,rgba(201,103,54,0.22),transparent_40%),linear-gradient(165deg,#7e9a80_0%,#42594a_78%)]";

  return (
    <figure className={`group ${className}`} aria-hidden={decorative || undefined}>
      <div className={`relative overflow-hidden ${flush ? "" : "rounded-md"} ${ratio}`}>
        {src ? (
          <Image
            src={src}
            alt=""
            fill
            priority={priority}
            sizes={sizes}
            className="media-zoom object-cover"
          />
        ) : (
          <div className={`media-zoom absolute inset-0 ${empty}`} aria-hidden="true" />
        )}
      </div>
      {caption && !decorative ? (
        <figcaption
          className={
            captionPlacement === "sr"
              ? "sr-only"
              : "mt-3 font-label text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-muted"
          }
        >
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
