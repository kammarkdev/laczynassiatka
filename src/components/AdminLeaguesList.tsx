import { useState, useEffect } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { LeagueRow, AdminCreateLeagueCommand, AdminUpdateLeagueCommand } from "../types";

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
import { Skeleton } from "./ui/skeleton";

import { useAdminLeagues, useCreateLeague, useUpdateLeague, useDeleteLeague } from "../lib/hooks/useAdminData";

export function AdminLeaguesList() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLeague, setEditingLeague] = useState<LeagueRow | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; league: LeagueRow | null }>({
    isOpen: false,
    league: null,
  });

  const { data, isLoading } = useAdminLeagues();
  const createMutation = useCreateLeague();
  const updateMutation = useUpdateLeague();
  const deleteMutation = useDeleteLeague();

  const handleAdd = () => {
    setEditingLeague(null);
    setIsFormOpen(true);
  };

  const handleEdit = (league: LeagueRow) => {
    setEditingLeague(league);
    setIsFormOpen(true);
  };

  const handleDelete = (league: LeagueRow) => {
    setDeleteConfirm({ isOpen: true, league });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.league) return;

    try {
      await deleteMutation.mutateAsync(deleteConfirm.league.id);
      toast.success("Liga została usunięta");
      setDeleteConfirm({ isOpen: false, league: null });
    } catch (error) {
      toast.error("Nie udało się usunąć ligi");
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
        <h2 className="text-2xl font-bold">Ligi</h2>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Dodaj ligę
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nazwa</TableHead>
              <TableHead>Kraj</TableHead>
              <TableHead className="text-right">Akcje</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((league) => (
              <TableRow key={league.id}>
                <TableCell className="font-medium">{league.name}</TableCell>
                <TableCell>{league.country_code}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(league)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(league)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <LeagueFormDialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        league={editingLeague}
        onSuccess={() => setIsFormOpen(false)}
      />

      <Dialog open={deleteConfirm.isOpen} onOpenChange={(open) => setDeleteConfirm({ isOpen: open, league: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Potwierdzenie usunięcia</DialogTitle>
            <DialogDescription>
              Czy na pewno chcesz usunąć ligę <strong>{deleteConfirm.league?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm({ isOpen: false, league: null })}>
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

function LeagueFormDialog({
  isOpen,
  onClose,
  league,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  league: LeagueRow | null;
  onSuccess: () => void;
}) {
  const [formData, setFormData] = useState<AdminCreateLeagueCommand>({
    name: "",
    country_code: "",
  });

  useEffect(() => {
    if (league) {
      setFormData({
        name: league.name,
        country_code: league.country_code,
      });
    } else {
      setFormData({
        name: "",
        country_code: "",
      });
    }
  }, [league]);

  const createMutation = useCreateLeague();
  const updateMutation = useUpdateLeague();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (league) {
        await updateMutation.mutateAsync({ leagueId: league.id, command: formData });
        toast.success("Liga została zaktualizowana");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("Liga została dodana");
      }
      onSuccess();
    } catch (error) {
      toast.error("Wystąpił błąd");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{league ? "Edytuj ligę" : "Dodaj ligę"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nazwa *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Anuluj
            </Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {league ? "Zapisz" : "Dodaj"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
