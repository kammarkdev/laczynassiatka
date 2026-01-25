import { useState, useEffect } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ClubDto, AdminCreateClubCommand, AdminUpdateClubCommand } from "../types";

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

import { useAdminClubs, useCreateClub, useUpdateClub, useDeleteClub } from "../lib/hooks/useAdminData";

export function AdminClubsList() {
  const [page] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClub, setEditingClub] = useState<ClubDto | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; club: ClubDto | null }>({
    isOpen: false,
    club: null,
  });

  const { data, isLoading } = useAdminClubs(page);
  const createMutation = useCreateClub();
  const updateMutation = useUpdateClub();
  const deleteMutation = useDeleteClub();

  const handleAdd = () => {
    setEditingClub(null);
    setIsFormOpen(true);
  };

  const handleEdit = (club: ClubDto) => {
    setEditingClub(club);
    setIsFormOpen(true);
  };

  const handleDelete = (club: ClubDto) => {
    setDeleteConfirm({ isOpen: true, club });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.club) return;

    try {
      await deleteMutation.mutateAsync(deleteConfirm.club.id);
      toast.success("Klub został usunięty");
      setDeleteConfirm({ isOpen: false, club: null });
    } catch (error) {
      toast.error("Nie udało się usunąć klubu");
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
        <h2 className="text-2xl font-bold">Kluby</h2>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Dodaj klub
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nazwa</TableHead>
              <TableHead>Kraj</TableHead>
              <TableHead>Miasto</TableHead>
              <TableHead>Rok założenia</TableHead>
              <TableHead className="text-right">Akcje</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((club) => (
              <TableRow key={club.id}>
                <TableCell className="font-medium">{club.name}</TableCell>
                <TableCell>{club.country_code}</TableCell>
                <TableCell>{club.city || "-"}</TableCell>
                <TableCell>{club.founded_year || "-"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(club)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(club)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ClubFormDialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        club={editingClub}
        onSuccess={() => setIsFormOpen(false)}
      />

      <Dialog open={deleteConfirm.isOpen} onOpenChange={(open) => setDeleteConfirm({ isOpen: open, club: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Potwierdzenie usunięcia</DialogTitle>
            <DialogDescription>
              Czy na pewno chcesz usunąć klub <strong>{deleteConfirm.club?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm({ isOpen: false, club: null })}>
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

function ClubFormDialog({
  isOpen,
  onClose,
  club,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  club: ClubDto | null;
  onSuccess: () => void;
}) {
  const [formData, setFormData] = useState<AdminCreateClubCommand>({
    name: "",
    country_code: "",
    city: "",
    logo_url: "",
    founded_year: undefined,
  });

  useEffect(() => {
    if (club) {
      setFormData({
        name: club.name,
        country_code: club.country_code,
        city: club.city || "",
        logo_url: club.logo_url || "",
        founded_year: club.founded_year || undefined,
      });
    } else {
      setFormData({
        name: "",
        country_code: "",
        city: "",
        logo_url: "",
        founded_year: undefined,
      });
    }
  }, [club]);

  const createMutation = useCreateClub();
  const updateMutation = useUpdateClub();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (club) {
        await updateMutation.mutateAsync({ clubId: club.id, command: formData });
        toast.success("Klub został zaktualizowany");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("Klub został dodany");
      }
      onSuccess();
    } catch (error) {
      toast.error("Wystąpił błąd");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{club ? "Edytuj klub" : "Dodaj klub"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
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
            <div className="space-y-2">
              <Label htmlFor="city">Miasto</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="founded_year">Rok założenia</Label>
              <Input
                id="founded_year"
                type="number"
                value={formData.founded_year || ""}
                onChange={(e) => setFormData({ ...formData, founded_year: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="logo_url">URL logo</Label>
              <Input
                id="logo_url"
                type="url"
                value={formData.logo_url}
                onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Anuluj
            </Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {club ? "Zapisz" : "Dodaj"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
