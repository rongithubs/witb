import type { LeaderboardData } from "@/hooks/useLeaderboardData";

interface LeaderboardFooterProps {
  leaderboardData?: LeaderboardData;
}

export function LeaderboardFooter({ leaderboardData }: LeaderboardFooterProps) {
  if (!leaderboardData) return null;

  return (
    <p className="mt-2 text-xs text-muted-foreground">
      Data from professional tours
    </p>
  );
}
