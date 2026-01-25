import type { CoachDto } from "../../types";
import { CountryFlag } from "./CountryFlag";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CoachProfileProps {
  coach: CoachDto;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function calculateAge(birthday: string | null): number | null {
  if (!birthday) return null;
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export function CoachProfile({ coach }: CoachProfileProps) {
  const age = calculateAge(coach.birthday);

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold flex items-center gap-3">
            {coach.name} {coach.surname}
            <CountryFlag countryCode={coach.country_code} size={32} />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Data urodzenia:</span>
              <span>{formatDate(coach.birthday)}</span>
            </div>
            {age && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Wiek:</span>
                <span>{age} lat</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Narodowość:</span>
              <CountryFlag countryCode={coach.country_code} size={20} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
