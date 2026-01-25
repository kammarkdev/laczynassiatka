import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type {
  CoachDto,
  AdminCreateCoachCommand,
  AdminUpdateCoachCommand,
  AdminCoachDetailDto,
  AdminCoachSeasonInput,
} from "../types";

import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Skeleton } from "./ui/skeleton";

import {
  useAdminCoaches,
  useCreateCoach,
  useUpdateCoach,
  useDeleteCoach,
  useAdminClubs,
  useCoachRoles,
} from "../lib/hooks/useAdminData";
import { adminGetCoach } from "../lib/api/admin";

export function AdminCoachesList() {
  const [page] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCoach, setEditingCoach] = useState<CoachDto | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; coach: CoachDto | null }>({
    isOpen: false,
    coach: null,
  });

  const { data, isLoading } = useAdminCoaches(page);
  const deleteMutation = useDeleteCoach();

  const handleAdd = () => {
    setEditingCoach(null);
    setIsFormOpen(true);
  };

  const handleEdit = (coach: CoachDto) => {
    setEditingCoach(coach);
    setIsFormOpen(true);
  };

  const handleDelete = (coach: CoachDto) => {
    setDeleteConfirm({ isOpen: true, coach });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.coach) return;

    try {
      await deleteMutation.mutateAsync(deleteConfirm.coach.id);
      toast.success("Trener został usunięty");
      setDeleteConfirm({ isOpen: false, coach: null });
    } catch (error) {
      toast.error("Nie udało się usunąć trenera");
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
        <h2 className="text-2xl font-bold">Trenerzy</h2>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Dodaj trenera
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Imię i nazwisko</TableHead>
              <TableHead>Kraj</TableHead>
              <TableHead>Data urodzenia</TableHead>
              <TableHead className="text-right">Akcje</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((coach) => (
              <TableRow key={coach.id}>
                <TableCell className="font-medium">
                  {coach.name} {coach.surname}
                </TableCell>
                <TableCell>{coach.country_code}</TableCell>
                <TableCell>{coach.birthday || "-"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(coach)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(coach)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {isFormOpen && (
        <CoachFormDialog
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingCoach(null);
          }}
          coach={editingCoach}
          onSuccess={() => {
            setIsFormOpen(false);
            setEditingCoach(null);
          }}
        />
      )}

      <Dialog open={deleteConfirm.isOpen} onOpenChange={(open) => setDeleteConfirm({ isOpen: open, coach: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Potwierdzenie usunięcia</DialogTitle>
            <DialogDescription>
              Czy na pewno chcesz usunąć trenera{" "}
              <strong>
                {deleteConfirm.coach?.name} {deleteConfirm.coach?.surname}
              </strong>
              ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm({ isOpen: false, coach: null })}>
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

function CoachFormDialog({
  isOpen,
  onClose,
  coach,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  coach: CoachDto | null;
  onSuccess: () => void;
}) {
  const { data: clubsData } = useAdminClubs(1);
  const { data: rolesData } = useCoachRoles();

  const [formData, setFormData] = useState<AdminCreateCoachCommand>({
    name: "",
    surname: "",
    country_code: "",
    birthday: undefined,
    player_id: undefined,
    seasons: [],
  });

  // Load data when editing or reset for new
  useEffect(() => {
    if (coach) {
      // For editing, we need to fetch full details with seasons
      const fetchCoachDetails = async () => {
        try {
          const details = await adminGetCoach(coach.id);
          setFormData({
            name: details.name,
            surname: details.surname,
            country_code: details.country_code,
            birthday: details.birthday || undefined,
            player_id: details.player_id || undefined,
            seasons: details.seasons.map((s) => ({
              season: s.season,
              club_id: s.club_id,
              role: s.role,
              club_in_season: s.club_in_season,
            })),
          });
        } catch (error) {
          console.error('Failed to fetch coach details:', error);
        }
      };
      fetchCoachDetails();
    } else {
      // Reset form for new coach
      setFormData({
        name: "",
        surname: "",
        country_code: "",
        birthday: undefined,
        player_id: undefined,
        seasons: [],
      });
    }
  }, [coach]);

  const createMutation = useCreateCoach();
  const updateMutation = useUpdateCoach();

  const handleAddSeason = () => {
    setFormData({
      ...formData,
      seasons: [
        ...(formData.seasons || []),
        {
          season: "",
          club_id: "",
          role: 1,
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

  const handleSeasonChange = (index: number, field: keyof AdminCoachSeasonInput, value: any) => {
    const newSeasons = [...(formData.seasons || [])];
    newSeasons[index] = { ...newSeasons[index], [field]: value };
    setFormData({ ...formData, seasons: newSeasons });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (coach) {
        await updateMutation.mutateAsync({ coachId: coach.id, command: formData });
        toast.success("Trener został zaktualizowany");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("Trener został dodany");
      }
      onSuccess();
    } catch (error) {
      toast.error("Wystąpił błąd");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{coach ? "Edytuj trenera" : "Dodaj trenera"}</DialogTitle>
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
                <Label htmlFor="birthday">Data urodzenia</Label>
                <Input
                  id="birthday"
                  type="date"
                  value={formData.birthday || ""}
                  onChange={(e) => setFormData({ ...formData, birthday: e.target.value || undefined })}
                />
              </div>
            </div>
          </div>

          {/* Seasons */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Powiązania sezon-klub-rola</h3>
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
                        <Label>Rola *</Label>
                        <Select
                          value={season.role.toString()}
                          onValueChange={(value) => handleSeasonChange(index, "role", Number(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Wybierz rolę" />
                          </SelectTrigger>
                          <SelectContent>
                            {rolesData?.data.map((role) => (
                              <SelectItem key={role.role_code} value={role.role_code.toString()}>
                                {role.name_pl}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
              {coach ? "Zapisz" : "Dodaj"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
