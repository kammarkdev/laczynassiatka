import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SeasonSelectorProps {
  clubId: string;
  currentSeason: string;
  seasons: string[];
  onSeasonChange: (season: string) => void;
}

export function SeasonSelector({
  currentSeason,
  seasons,
  onSeasonChange,
}: SeasonSelectorProps) {
  return (
    <Select value={currentSeason} onValueChange={onSeasonChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Wybierz sezon" />
      </SelectTrigger>
      <SelectContent>
        {seasons.map((season) => (
          <SelectItem key={season} value={season}>
            {season}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

