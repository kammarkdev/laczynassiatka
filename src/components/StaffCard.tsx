import type { ClubRosterCoachDto } from "../../types.ts";
import { CountryFlag } from "./CountryFlag";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StaffCardProps {
  coach: ClubRosterCoachDto;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function StaffCard({ coach }: StaffCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <a href={`/coaches/${coach.coach_id}`} className="hover:underline">
            {coach.name} {coach.surname}
          </a>
          <CountryFlag countryCode={coach.country_code} size={20} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div>
          <span className="text-muted-foreground">Rola:</span> {coach.role.name_pl}
        </div>
        {coach.birthday && (
          <div>
            <span className="text-muted-foreground">Data urodzenia:</span> {formatDate(coach.birthday)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

