import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  AdminCreatePlayerCommand,
  AdminUpdatePlayerCommand,
  AdminCreateCoachCommand,
  AdminUpdateCoachCommand,
  AdminCreateClubCommand,
  AdminUpdateClubCommand,
  AdminCreateLeagueCommand,
  AdminUpdateLeagueCommand,
  AdminCreateSeasonLeagueCommand,
} from "../../types";

import {
  adminGetPlayers,
  adminGetPlayer,
  adminCreatePlayer,
  adminUpdatePlayer,
  adminDeletePlayer,
  adminGetCoaches,
  adminGetCoach,
  adminCreateCoach,
  adminUpdateCoach,
  adminDeleteCoach,
  adminGetClubs,
  adminGetClub,
  adminCreateClub,
  adminUpdateClub,
  adminDeleteClub,
  adminGetLeagues,
  adminGetLeague,
  adminCreateLeague,
  adminUpdateLeague,
  adminDeleteLeague,
  adminGetSeasonsLeagues,
  adminCreateSeasonLeague,
  adminDeleteSeasonLeague,
  getCoachRoles,
} from "../api/admin";

// Players
export function useAdminPlayers(page = 1) {
  return useQuery({
    queryKey: ["admin", "players", page],
    queryFn: () => adminGetPlayers({ page, page_size: 20 }),
  });
}

export function useAdminPlayer(playerId: string | null) {
  return useQuery({
    queryKey: ["admin", "players", playerId],
    queryFn: () => {
      if (!playerId) throw new Error("Player ID is required");
      return adminGetPlayer(playerId);
    },
    enabled: !!playerId,
  });
}

export function useCreatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: AdminCreatePlayerCommand) => adminCreatePlayer(command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "players"] });
    },
  });
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ playerId, command }: { playerId: string; command: AdminUpdatePlayerCommand }) =>
      adminUpdatePlayer(playerId, command),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "players"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "players", variables.playerId] });
    },
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (playerId: string) => adminDeletePlayer(playerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "players"] });
    },
  });
}

// Coaches
export function useAdminCoaches(page = 1) {
  return useQuery({
    queryKey: ["admin", "coaches", page],
    queryFn: () => adminGetCoaches({ page, page_size: 20 }),
  });
}

export function useAdminCoach(coachId: string | null) {
  return useQuery({
    queryKey: ["admin", "coaches", coachId],
    queryFn: () => {
      if (!coachId) throw new Error("Coach ID is required");
      return adminGetCoach(coachId);
    },
    enabled: !!coachId,
  });
}

export function useCreateCoach() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: AdminCreateCoachCommand) => adminCreateCoach(command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "coaches"] });
    },
  });
}

export function useUpdateCoach() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ coachId, command }: { coachId: string; command: AdminUpdateCoachCommand }) =>
      adminUpdateCoach(coachId, command),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "coaches"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "coaches", variables.coachId] });
    },
  });
}

export function useDeleteCoach() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (coachId: string) => adminDeleteCoach(coachId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "coaches"] });
    },
  });
}

// Clubs
export function useAdminClubs(page = 1) {
  return useQuery({
    queryKey: ["admin", "clubs", page],
    queryFn: () => adminGetClubs({ page, page_size: 20 }),
  });
}

export function useAdminClub(clubId: string | null) {
  return useQuery({
    queryKey: ["admin", "clubs", clubId],
    queryFn: () => {
      if (!clubId) throw new Error("Club ID is required");
      return adminGetClub(clubId);
    },
    enabled: !!clubId,
  });
}

export function useCreateClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: AdminCreateClubCommand) => adminCreateClub(command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "clubs"] });
    },
  });
}

export function useUpdateClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clubId, command }: { clubId: string; command: AdminUpdateClubCommand }) =>
      adminUpdateClub(clubId, command),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "clubs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "clubs", variables.clubId] });
    },
  });
}

export function useDeleteClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (clubId: string) => adminDeleteClub(clubId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "clubs"] });
    },
  });
}

// Leagues
export function useAdminLeagues() {
  return useQuery({
    queryKey: ["admin", "leagues"],
    queryFn: () => adminGetLeagues(),
  });
}

export function useAdminLeague(leagueId: string | null) {
  return useQuery({
    queryKey: ["admin", "leagues", leagueId],
    queryFn: () => {
      if (!leagueId) throw new Error("League ID is required");
      return adminGetLeague(leagueId);
    },
    enabled: !!leagueId,
  });
}

export function useCreateLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: AdminCreateLeagueCommand) => adminCreateLeague(command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "leagues"] });
    },
  });
}

export function useUpdateLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ leagueId, command }: { leagueId: string; command: AdminUpdateLeagueCommand }) =>
      adminUpdateLeague(leagueId, command),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "leagues"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "leagues", variables.leagueId] });
    },
  });
}

export function useDeleteLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (leagueId: string) => adminDeleteLeague(leagueId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "leagues"] });
    },
  });
}

// Seasons-Leagues
export function useAdminSeasonsLeagues(page = 1) {
  return useQuery({
    queryKey: ["admin", "seasons-leagues", page],
    queryFn: () => adminGetSeasonsLeagues({ page, page_size: 20 }),
  });
}

export function useCreateSeasonLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: AdminCreateSeasonLeagueCommand) => adminCreateSeasonLeague(command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "seasons-leagues"] });
    },
  });
}

export function useDeleteSeasonLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clubId, leagueId, season }: { clubId: string; leagueId: string; season: string }) =>
      adminDeleteSeasonLeague(clubId, leagueId, season),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "seasons-leagues"] });
    },
  });
}

// Helper hooks
export function useCoachRoles() {
  return useQuery({
    queryKey: ["coach-roles"],
    queryFn: () => getCoachRoles(),
    staleTime: Infinity, // coach roles rarely change
  });
}
