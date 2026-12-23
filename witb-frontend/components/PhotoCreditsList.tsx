import { PLAYER_PHOTOS } from "@/lib/player-photos";
import { PhotoCredit, PlayerPhoto } from "@/components/ui/PlayerPhoto";

const photosByPlayer = Object.values(PLAYER_PHOTOS).sort((a, b) =>
  a.player.localeCompare(b.player),
);

export function PhotoCreditsList() {
  return (
    <ul className="divide-y divide-border">
      {photosByPlayer.map((photo) => (
        <li key={photo.file} className="flex items-center gap-4 py-4">
          <PlayerPhoto name={photo.player} showCredit={false} />
          <div className="min-w-0">
            <p className="font-semibold text-foreground">{photo.player}</p>
            <p className="text-sm text-muted-foreground">
              <PhotoCredit photo={photo} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
