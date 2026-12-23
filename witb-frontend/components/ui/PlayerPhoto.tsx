import Image from "next/image";
import {
  commonsFileUrl,
  findPlayerPhoto,
  getPlayerInitials,
  type PlayerPhoto as PlayerPhotoData,
} from "@/lib/player-photos";

type PlayerPhotoProps = {
  name: string;
  size?: "xs" | "sm" | "lg" | "xl" | "podium" | "podiumLead";
  /** Show the photographer and license behind an info icon on the photo */
  showCredit?: boolean;
};

const SIZES = {
  xs: { box: "h-8 w-8", px: 32, text: "text-[0.65rem]", icon: "h-3.5 w-3.5 text-[0.55rem]" },
  sm: { box: "h-12 w-12", px: 48, text: "text-sm", icon: "h-4 w-4 text-[0.6rem]" },
  lg: { box: "h-20 w-20 sm:h-24 sm:w-24", px: 96, text: "text-2xl", icon: "h-5 w-5 text-xs" },
  xl: { box: "h-28 w-28 sm:h-32 sm:w-32", px: 128, text: "text-3xl", icon: "h-5 w-5 text-xs" },
  podium: { box: "h-14 w-14 sm:h-20 sm:w-20 md:h-24 md:w-24", px: 96, text: "text-base md:text-2xl", icon: "h-4 w-4 text-[0.6rem] md:h-5 md:w-5 md:text-xs" },
  podiumLead: { box: "h-20 w-20 sm:h-24 sm:w-24 md:h-32 md:w-32", px: 128, text: "text-xl md:text-3xl", icon: "h-4 w-4 text-[0.6rem] md:h-5 md:w-5 md:text-xs" },
};

export function PhotoCredit({ photo }: { photo: PlayerPhotoData }) {
  return (
    <>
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
    </>
  );
}

/**
 * A player's photo from Wikimedia Commons, or their initials when no freely
 * licensed photo is listed in lib/player-photos.ts. The credit sits behind a
 * small info mark on the photo and on the /credits page.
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

  const tooltipId = `photo-credit-${photo.player.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${size}`;

  return (
    <span className={`group/photo relative inline-block shrink-0 ${s.box}`}>
      <span className="block h-full w-full overflow-hidden rounded-full ring-1 ring-border">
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
        <>
          <button
            type="button"
            aria-label={`Photo credit for ${photo.player}`}
            aria-describedby={tooltipId}
            onClick={(event) => event.stopPropagation()}
            className={`${s.icon} absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full bg-background font-bold italic leading-none text-muted-foreground ring-1 ring-border transition-opacity hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flag ${
              size === "xs"
                ? "opacity-0 group-hover/photo:opacity-100 focus-visible:opacity-100"
                : ""
            }`}
          >
            i
          </button>
          <span
            id={tooltipId}
            role="tooltip"
            className="invisible absolute left-1/2 top-full z-20 mt-2 w-44 -translate-x-1/2 rounded-md bg-popover md:w-56 px-3 py-2 text-left text-[0.7rem] font-normal normal-case leading-snug tracking-normal text-muted-foreground opacity-0 shadow-lg ring-1 ring-border transition-opacity group-focus-within/photo:visible group-focus-within/photo:opacity-100 group-hover/photo:visible group-hover/photo:opacity-100"
          >
            <PhotoCredit photo={photo} />
          </span>
        </>
      )}
    </span>
  );
}
