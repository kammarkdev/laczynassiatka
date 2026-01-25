import { z } from "zod";

import type { SupabaseClient } from "../../../db/supabase.client.ts";
import type { AdminCreateLeagueCommand, AdminUpdateLeagueCommand, LeagueRow } from "../../../types.ts";

// validation schemas
export const adminCreateLeagueCommandSchema = z.object({
  name: z.string().min(1).max(200),
  country_code: z.string().length(2),
});

export const adminUpdateLeagueCommandSchema = adminCreateLeagueCommandSchema.partial();

export async function createLeague(
  supabase: SupabaseClient,
  command: AdminCreateLeagueCommand
): Promise<{ id: string }> {
  const { data: league, error } = await supabase
    .from("leagues")
    .insert({
      name: command.name,
      country_code: command.country_code,
    })
    .select("id")
    .single();

  if (error) throw error;

  return { id: league.id };
}

export async function updateLeague(
  supabase: SupabaseClient,
  leagueId: string,
  command: AdminUpdateLeagueCommand
): Promise<LeagueRow> {
  const updateFields: Record<string, unknown> = {};
  if (command.name !== undefined) updateFields.name = command.name;
  if (command.country_code !== undefined) updateFields.country_code = command.country_code;

  const { data: league, error } = await supabase
    .from("leagues")
    .update(updateFields)
    .eq("id", leagueId)
    .select()
    .single();

  if (error) throw error;

  return league;
}

export async function deleteLeague(supabase: SupabaseClient, leagueId: string): Promise<void> {
  // check for relationships
  const { count: seasonsCount, error: seasonsError } = await supabase
    .from("seasons_leagues")
    .select("*", { count: "exact", head: true })
    .eq("league_id", leagueId);

  if (seasonsError) throw seasonsError;
  if (seasonsCount && seasonsCount > 0) {
    throw new Error("constraint_violation:seasons_leagues");
  }

  // delete if no relationships
  const { error } = await supabase.from("leagues").delete().eq("id", leagueId);

  if (error) throw error;
}
