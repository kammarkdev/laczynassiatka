import { z } from "zod";

import type { SupabaseClient } from "../../../db/supabase.client.ts";
import type { AdminCreateClubCommand, AdminUpdateClubCommand, ClubDto } from "../../../types.ts";

// validation schemas
export const adminCreateClubCommandSchema = z.object({
  name: z.string().min(1).max(200),
  country_code: z.string().length(2),
  city: z.preprocess((val) => (val === "" ? undefined : val), z.string().min(1).max(100).optional()),
  logo_url: z.preprocess((val) => (val === "" ? undefined : val), z.string().url().optional()),
  founded_year: z
    .number()
    .int()
    .min(1800)
    .max(new Date().getFullYear())
    .optional(),
});

export const adminUpdateClubCommandSchema = adminCreateClubCommandSchema.partial();

export async function createClub(supabase: SupabaseClient, command: AdminCreateClubCommand): Promise<{ id: string }> {
  const { data: club, error } = await supabase
    .from("clubs")
    .insert({
      name: command.name,
      country_code: command.country_code,
      city: command.city ?? null,
      logo_url: command.logo_url ?? null,
      founded_year: command.founded_year ?? null,
    })
    .select("id")
    .single();

  if (error) throw error;

  return { id: club.id };
}

export async function updateClub(
  supabase: SupabaseClient,
  clubId: string,
  command: AdminUpdateClubCommand
): Promise<ClubDto> {
  const updateFields: Record<string, unknown> = {};
  if (command.name !== undefined) updateFields.name = command.name;
  if (command.country_code !== undefined) updateFields.country_code = command.country_code;
  if (command.city !== undefined) updateFields.city = command.city;
  if (command.logo_url !== undefined) updateFields.logo_url = command.logo_url;
  if (command.founded_year !== undefined) updateFields.founded_year = command.founded_year;

  const { data: club, error } = await supabase.from("clubs").update(updateFields).eq("id", clubId).select().single();

  if (error) throw error;

  return {
    id: club.id,
    name: club.name,
    country_code: club.country_code,
    city: club.city,
    logo_url: club.logo_url,
    founded_year: club.founded_year,
  };
}

export async function deleteClub(supabase: SupabaseClient, clubId: string): Promise<void> {
  // check for relationships
  const { count: playersCount, error: playersError } = await supabase
    .from("players_seasons")
    .select("*", { count: "exact", head: true })
    .eq("club_id", clubId);

  if (playersError) throw playersError;
  if (playersCount && playersCount > 0) {
    throw new Error("constraint_violation:players_seasons");
  }

  const { count: coachesCount, error: coachesError } = await supabase
    .from("coaches_seasons")
    .select("*", { count: "exact", head: true })
    .eq("club_id", clubId);

  if (coachesError) throw coachesError;
  if (coachesCount && coachesCount > 0) {
    throw new Error("constraint_violation:coaches_seasons");
  }

  const { count: seasonsCount, error: seasonsError } = await supabase
    .from("seasons_leagues")
    .select("*", { count: "exact", head: true })
    .eq("club_id", clubId);

  if (seasonsError) throw seasonsError;
  if (seasonsCount && seasonsCount > 0) {
    throw new Error("constraint_violation:seasons_leagues");
  }

  // delete if no relationships
  const { error } = await supabase.from("clubs").delete().eq("id", clubId);

  if (error) throw error;
}
