import Image from "next/image";
import {
  commonsFileUrl,
  findPlayerPhoto,
  getPlayerInitials,
} from "@/lib/player-photos";

type PlayerPhotoProps = {
  name: string;
  size?: "sm" | "lg" | "xl";
  /** Show the photographer and license under the photo */
  showCredit?: boolean;
};

const SIZES = {
  sm: { box: "h-12 w-12", px: 48, text: "text-sm" },
  lg: { box: "h-20 w-20 sm:h-24 sm:w-24", px: 96, text: "text-2xl" },
  xl: { box: "h-28 w-28 sm:h-32 sm:w-32", px: 128, text: "text-3xl" },
};

/**
 * A player's photo from Wikimedia Commons with its credit, or their initials
 * when no freely licensed photo is listed in lib/player-photos.ts.
 */
export function PlayerPhoto({ name, size = "sm", showCredit = true }: PlayerPhotoProps) {
  const photo = findPlayerPhoto(name);
  const s = SIZES[size];

  if (!photo) {
    return (
      <span
        aria-hidden="true"
        className={`${s.box} ${s.text} flex shrink-0 items-center justify-center rounded-full bg-muted font-bold text-muted-foreground`}
      >
        {getPlayerInitials(name)}
      </span>
    );
  }

  return (
    <figure className={`flex shrink-0 flex-col gap-1 ${size === "xl" ? "items-center text-center" : "items-start"}`}>
      <span className={`${s.box} block overflow-hidden rounded-full ring-1 ring-border`}>
        <Image
          src={photo.imageUrl}
          alt={name}
          width={s.px * 2}
          height={s.px * 2}
          className="h-full w-full object-cover object-top"
          style={
            photo.focus
              ? {
                  objectPosition: `${photo.focus.x}% ${photo.focus.y}%`,
                  transform: `scale(${photo.focus.zoom ?? 1})`,
                  transformOrigin: `${photo.focus.x}% ${photo.focus.y}%`,
                }
              : undefined
          }
        />
      </span>
      {showCredit && (
        <figcaption className="max-w-[12rem] text-[0.65rem] leading-tight text-muted-foreground">
          Photo: {photo.author},{" "}
          <a
            href={photo.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            {photo.license}
          </a>
          , via{" "}
          <a
            href={commonsFileUrl(photo.file)}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Wikimedia Commons
          </a>
          {photo.cropped ? " (cropped)" : ""}
        </figcaption>
      )}
    </figure>
  );
}
