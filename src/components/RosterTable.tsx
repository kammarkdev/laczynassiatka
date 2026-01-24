import { useState } from "react";
import type { ClubRosterPlayerDto } from "../../types.ts";
import { RosterTableRow } from "./RosterTableRow";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RosterTableProps {
  players: ClubRosterPlayerDto[];
  onPlayerClick: (playerId: string) => void;
}

type SortColumn = "jersey_number" | "surname" | "position" | "height" | "weight";
type SortOrder = "asc" | "desc";

export function RosterTable({ players, onPlayerClick }: RosterTableProps) {
  const [sortBy, setSortBy] = useState<SortColumn>("jersey_number");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const handleSort = (column: SortColumn) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const sortedPlayers = [...players].sort((a, b) => {
    let aVal: string | number | null = null;
    let bVal: string | number | null = null;

    switch (sortBy) {
      case "jersey_number":
        aVal = a.jersey_number ?? 999;
        bVal = b.jersey_number ?? 999;
        break;
      case "surname":
        aVal = a.surname;
        bVal = b.surname;
        break;
      case "position":
        aVal = a.position;
        bVal = b.position;
        break;
      case "height":
        aVal = a.height ?? 0;
        bVal = b.height ?? 0;
        break;
      case "weight":
        aVal = a.weight ?? 0;
        bVal = b.weight ?? 0;
        break;
    }

    if (aVal === null && bVal === null) return 0;
    if (aVal === null) return 1;
    if (bVal === null) return -1;

    const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    return sortOrder === "asc" ? comparison : -comparison;
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort("jersey_number")}
                className="h-8"
              >
                Nr
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort("surname")}
                className="h-8"
              >
                Zawodnik
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>Data urodzenia</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort("height")}
                className="h-8"
              >
                Wzrost
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort("weight")}
                className="h-8"
              >
                Waga
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>Zasięg ataku</TableHead>
            <TableHead>Zasięg bloku</TableHead>
            <TableHead>Kraj</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort("position")}
                className="h-8"
              >
                Pozycja
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedPlayers.map((player) => (
            <RosterTableRow
              key={player.player_id}
              player={player}
              onPlayerClick={onPlayerClick}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

