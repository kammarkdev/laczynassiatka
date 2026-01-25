import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { PlayerDto, AdminCreatePlayerCommand, AdminPlayerSeasonInput } from "../types";

import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Skeleton } from "./ui/skeleton";

import {
  useAdminPlayers,
  useCreatePlayer,
  useUpdatePlayer,
  useDeletePlayer,
  useAdminClubs,
} from "../lib/hooks/useAdminData";
import { adminGetPlayer } from "../lib/api/admin";

const POSITIONS = [
  { value: "setter", label: "Rozgrywający" },
  { value: "outside_hitter", label: "Atakujący" },
  { value: "middle_blocker", label: "Środkowy" },
  { value: "opposite", label: "Przyjmujący" },
  { value: "libero", label: "Libero" },
  { value: "outside_middle", label: "Atakujący/Środkowy" },
  { value: "outside_libero", label: "Przyjmujący/Libero" },
  { value: "outside_opposite", label: "Atakujący/Przyjmujący" },
  { value: "unknown", label: "Nieznana" },
];

export function AdminPlayersList() {
  const [page] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<PlayerDto | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; player: PlayerDto | null }>({
    isOpen: false,
    player: null,
  });

  const { data, isLoading } = useAdminPlayers(page);
  const deleteMutation = useDeletePlayer();

  const handleAdd = () => {
    setEditingPlayer(null);
    setIsFormOpen(true);
  };

  const handleEdit = (player: PlayerDto) => {
    setEditingPlayer(player);
    setIsFormOpen(true);
  };

  const handleDelete = (player: PlayerDto) => {
    setDeleteConfirm({ isOpen: true, player });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.player) return;

    try {
      await deleteMutation.mutateAsync(deleteConfirm.player.id);
      toast.success("Zawodnik został usunięty");
      setDeleteConfirm({ isOpen: false, player: null });
    } catch {
      toast.error("Nie udało się usunąć zawodnika");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Zawodnicy</h2>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Dodaj zawodnika
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Imię i nazwisko</TableHead>
              <TableHead>Pozycja</TableHead>
              <TableHead>Kraj</TableHead>
              <TableHead>Wzrost</TableHead>
              <TableHead className="text-right">Akcje</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((player) => (
              <TableRow key={player.id}>
                <TableCell className="font-medium">
                  {player.name} {player.surname}
                </TableCell>
                <TableCell>{POSITIONS.find((p) => p.value === player.position)?.label}</TableCell>
                <TableCell>{player.country_code}</TableCell>
                <TableCell>{player.height ? `${player.height} cm` : "-"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(player)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(player)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {isFormOpen && (
        <PlayerFormDialog
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingPlayer(null);
          }}
          player={editingPlayer}
          onSuccess={() => {
            setIsFormOpen(false);
            setEditingPlayer(null);
          }}
        />
      )}

      <Dialog open={deleteConfirm.isOpen} onOpenChange={(open) => setDeleteConfirm({ isOpen: open, player: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Potwierdzenie usunięcia</DialogTitle>
            <DialogDescription>
              Czy na pewno chcesz usunąć zawodnika{" "}
              <strong>
                {deleteConfirm.player?.name} {deleteConfirm.player?.surname}
              </strong>
              ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm({ isOpen: false, player: null })}>
              Anuluj
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleteMutation.isPending}>
              Usuń
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PlayerFormDialog({
  isOpen,
  onClose,
  player,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerDto | null;
  onSuccess: () => void;
}) {
  const { data: clubsData } = useAdminClubs(1);

  const [formData, setFormData] = useState<AdminCreatePlayerCommand>({
    name: "",
    surname: "",
    country_code: "",
    position: "outside_hitter",
    birthday: undefined,
    height: undefined,
    weight: undefined,
    attack_reach: undefined,
    block_reach: undefined,
    seasons: [],
  });

  // Load data when editing or reset for new
  useEffect(() => {
    if (player) {
      // For editing, we need to fetch full details with seasons
      const fetchPlayerDetails = async () => {
        try {
          const details = await adminGetPlayer(player.id);
          setFormData({
            name: details.name,
            surname: details.surname,
            country_code: details.country_code,
            position: details.position,
            birthday: details.birthday || undefined,
            height: details.height || undefined,
            weight: details.weight || undefined,
            attack_reach: details.attack_reach || undefined,
            block_reach: details.block_reach || undefined,
            seasons: details.seasons.map((s) => ({
              season: s.season,
              club_id: s.club_id,
              jersey_number: s.jersey_number || undefined,
              is_player_changed_the_club: s.is_player_changed_the_club,
              club_in_season: s.club_in_season,
            })),
          });
        } catch {
          // Silently handle fetch errors
        }
      };
      fetchPlayerDetails();
    } else {
      // Reset form for new player
      setFormData({
        name: "",
        surname: "",
        country_code: "",
        position: "outside_hitter",
        birthday: undefined,
        height: undefined,
        weight: undefined,
        attack_reach: undefined,
        block_reach: undefined,
        seasons: [],
      });
    }
  }, [player]);

  const createMutation = useCreatePlayer();
  const updateMutation = useUpdatePlayer();

  const handleAddSeason = () => {
    setFormData({
      ...formData,
      seasons: [
        ...(formData.seasons || []),
        {
          season: "",
          club_id: "",
          jersey_number: undefined,
          is_player_changed_the_club: false,
          club_in_season: 1,
        },
      ],
    });
  };

  const handleRemoveSeason = (index: number) => {
    const newSeasons = [...(formData.seasons || [])];
    newSeasons.splice(index, 1);
    setFormData({ ...formData, seasons: newSeasons });
  };

  const handleSeasonChange = (
    index: number,
    field: keyof AdminPlayerSeasonInput,
    value: string | number | boolean | undefined
  ) => {
    const newSeasons = [...(formData.seasons || [])];
    newSeasons[index] = { ...newSeasons[index], [field]: value };
    setFormData({ ...formData, seasons: newSeasons });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (player) {
        await updateMutation.mutateAsync({ playerId: player.id, command: formData });
        toast.success("Zawodnik został zaktualizowany");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("Zawodnik został dodany");
      }
      onSuccess();
    } catch {
      toast.error("Wystąpił błąd");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{player ? "Edytuj zawodnika" : "Dodaj zawodnika"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic data */}
          <div className="space-y-4">
            <h3 className="font-semibold">Dane podstawowe</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Imię *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="surname">Nazwisko *</Label>
                <Input
                  id="surname"
                  value={formData.surname}
                  onChange={(e) => setFormData({ ...formData, surname: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country_code">Kod kraju *</Label>
                <Input
                  id="country_code"
                  value={formData.country_code}
                  onChange={(e) => setFormData({ ...formData, country_code: e.target.value.toUpperCase() })}
                  maxLength={2}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Pozycja *</Label>
                <Select
                  value={formData.position}
                  onValueChange={(value: string) => setFormData({ ...formData, position: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POSITIONS.map((pos) => (
                      <SelectItem key={pos.value} value={pos.value}>
                        {pos.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="birthday">Data urodzenia</Label>
                <Input
                  id="birthday"
                  type="date"
                  value={formData.birthday || ""}
                  onChange={(e) => setFormData({ ...formData, birthday: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Wzrost (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  value={formData.height || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, height: e.target.value ? Number(e.target.value) : undefined })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Waga (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  value={formData.weight || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, weight: e.target.value ? Number(e.target.value) : undefined })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attack_reach">Zasięg w ataku (cm)</Label>
                <Input
                  id="attack_reach"
                  type="number"
                  value={formData.attack_reach || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, attack_reach: e.target.value ? Number(e.target.value) : undefined })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="block_reach">Zasięg w bloku (cm)</Label>
                <Input
                  id="block_reach"
                  type="number"
                  value={formData.block_reach || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, block_reach: e.target.value ? Number(e.target.value) : undefined })
                  }
                />
              </div>
            </div>
          </div>

          {/* Seasons */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Powiązania sezon-klub</h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddSeason}>
                <Plus className="h-4 w-4 mr-2" />
                Dodaj sezon
              </Button>
            </div>

            {formData.seasons && formData.seasons.length > 0 ? (
              <div className="space-y-3">
                {formData.seasons.map((season, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Sezon {index + 1}</span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveSeason(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Sezon (YYYY/YYYY+1) *</Label>
                        <Input
                          value={season.season}
                          onChange={(e) => handleSeasonChange(index, "season", e.target.value)}
                          placeholder="2024/2025"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Klub *</Label>
                        <Select
                          value={season.club_id}
                          onValueChange={(value) => handleSeasonChange(index, "club_id", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Wybierz klub" />
                          </SelectTrigger>
                          <SelectContent>
                            {clubsData?.data.map((club) => (
                              <SelectItem key={club.id} value={club.id}>
                                {club.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Numer koszulki</Label>
                        <Input
                          type="number"
                          value={season.jersey_number || ""}
                          onChange={(e) =>
                            handleSeasonChange(
                              index,
                              "jersey_number",
                              e.target.value ? Number(e.target.value) : undefined
                            )
                          }
                          min={1}
                          max={99}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Numer klubu w sezonie *</Label>
                        <Input
                          type="number"
                          value={season.club_in_season}
                          onChange={(e) => handleSeasonChange(index, "club_in_season", Number(e.target.value))}
                          required
                          min={1}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Brak powiązań</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Anuluj
            </Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {player ? "Zapisz" : "Dodaj"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
