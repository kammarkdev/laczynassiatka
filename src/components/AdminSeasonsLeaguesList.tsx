import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { AdminCreateSeasonLeagueCommand, AdminSeasonLeagueDto } from "../types";

import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Skeleton } from "./ui/skeleton";

import {
  useAdminSeasonsLeagues,
  useCreateSeasonLeague,
  useDeleteSeasonLeague,
  useAdminClubs,
  useAdminLeagues,
} from "../lib/hooks/useAdminData";

export function AdminSeasonsLeaguesList() {
  const [page] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; item: AdminSeasonLeagueDto | null }>({
    isOpen: false,
    item: null,
  });

  const { data, isLoading } = useAdminSeasonsLeagues(page);
  const deleteMutation = useDeleteSeasonLeague();

  const handleAdd = () => {
    setIsFormOpen(true);
  };

  const handleDelete = (item: AdminSeasonLeagueDto) => {
    setDeleteConfirm({ isOpen: true, item });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.item) return;

    try {
      await deleteMutation.mutateAsync({
        clubId: deleteConfirm.item.club_id,
        leagueId: deleteConfirm.item.league_id,
        season: deleteConfirm.item.season,
      });
      toast.success("Powiązanie zostało usunięte");
      setDeleteConfirm({ isOpen: false, item: null });
    } catch {
      toast.error("Nie udało się usunąć powiązania");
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
        <h2 className="text-2xl font-bold">Powiązania Klub-Liga-Sezon</h2>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Dodaj powiązanie
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Klub</TableHead>
              <TableHead>Liga</TableHead>
              <TableHead>Sezon</TableHead>
              <TableHead className="text-right">Akcje</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((item) => (
              <TableRow key={`${item.club_id}-${item.league_id}-${item.season}`}>
                <TableCell className="font-medium">{item.club_name}</TableCell>
                <TableCell>{item.league_name}</TableCell>
                <TableCell>{item.season}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(item)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <SeasonLeagueFormDialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => setIsFormOpen(false)}
      />

      <Dialog open={deleteConfirm.isOpen} onOpenChange={(open) => setDeleteConfirm({ isOpen: open, item: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Potwierdzenie usunięcia</DialogTitle>
            <DialogDescription>
              Czy na pewno chcesz usunąć powiązanie <strong>{deleteConfirm.item?.club_name}</strong> -{" "}
              <strong>{deleteConfirm.item?.league_name}</strong> (<strong>{deleteConfirm.item?.season}</strong>)?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm({ isOpen: false, item: null })}>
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

function SeasonLeagueFormDialog({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { data: clubsData } = useAdminClubs(1);
  const { data: leaguesData } = useAdminLeagues();

  const [formData, setFormData] = useState<AdminCreateSeasonLeagueCommand>({
    club_id: "",
    league_id: "",
    season: "",
  });

  const createMutation = useCreateSeasonLeague();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createMutation.mutateAsync(formData);
      toast.success("Powiązanie zostało dodane");
      onSuccess();
      setFormData({ club_id: "", league_id: "", season: "" });
    } catch (error) {
      if (error instanceof Error && error.message.includes("409")) {
        toast.error("Klub jest już przypisany do innej ligi w tym sezonie");
      } else {
        toast.error("Wystąpił błąd");
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dodaj powiązanie Klub-Liga-Sezon</DialogTitle>
          <DialogDescription>
            Przypisz klub do ligi w konkretnym sezonie. Klub może być tylko w jednej lidze w danym sezonie.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="club_id">Klub *</Label>
            <Select value={formData.club_id} onValueChange={(value) => setFormData({ ...formData, club_id: value })}>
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
            <Label htmlFor="league_id">Liga *</Label>
            <Select
              value={formData.league_id}
              onValueChange={(value) => setFormData({ ...formData, league_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Wybierz ligę" />
              </SelectTrigger>
              <SelectContent>
                {leaguesData?.data.map((league) => (
                  <SelectItem key={league.id} value={league.id}>
                    {league.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="season">Sezon (YYYY/YYYY+1) *</Label>
            <Input
              id="season"
              value={formData.season}
              onChange={(e) => setFormData({ ...formData, season: e.target.value })}
              placeholder="2024/2025"
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Anuluj
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              Dodaj
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
