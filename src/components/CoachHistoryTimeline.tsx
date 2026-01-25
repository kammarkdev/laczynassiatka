import type { CoachHistoryResponseDto } from "../../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CountryFlag } from "./CountryFlag";

interface CoachHistoryTimelineProps {
  history: CoachHistoryResponseDto;
}

export function CoachHistoryTimeline({ history }: CoachHistoryTimelineProps) {
  if (!history.clubs || history.clubs.length === 0) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">Historia zatrudnienia</h2>
      <div className="space-y-4">
        {history.clubs.map((club, index) => (
          <Card key={`${club.club_id}-${club.season}-${index}`}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <a href={`/clubs/${club.club_id}`} className="hover:underline flex items-center gap-2">
                  {club.club_name}
                  <CountryFlag countryCode={club.club_country_code} size={20} />
                </a>
                <span className="text-sm font-normal text-muted-foreground">{club.season}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rola:</span>
                  <span>{club.role_name_pl}</span>
                </div>
                {club.league_name && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Liga:</span>
                    <a href={`/leagues/${club.league_id}`} className="hover:underline">
                      {club.league_name}
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
