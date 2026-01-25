import { z } from "zod";

import type { SupabaseClient } from "../../../db/supabase.client.ts";
import type { AdminCreateCoachCommand, AdminUpdateCoachCommand, AdminCoachDetailDto } from "../../../types.ts";

import { seasonFormatSchema, uuidSchema } from "../../utils/validation.ts";

// validation schemas
export const adminCreateCoachCommandSchema = z.object({
  name: z.string().min(1).max(100),
  surname: z.string().min(1).max(100),
  country_code: z.string().length(2),
  birthday: z.preprocess((val) => (val === "" ? undefined : val), z.string().date().optional()),
  player_id: z.preprocess((val) => (val === "" || val === null ? undefined : val), uuidSchema.optional().nullable()),
  seasons: z
    .array(
      z.object({
        season: seasonFormatSchema,
        club_id: uuidSchema,
        role: z.number().int().min(1).max(8),
        club_in_season: z.number().int(),
      })
    )
    .optional(),
});

export const adminUpdateCoachCommandSchema = adminCreateCoachCommandSchema.partial().extend({
  seasons: z
    .array(
      z.object({
        season: seasonFormatSchema,
        club_id: uuidSchema,
        role: z.number().int().min(1).max(8),
        club_in_season: z.number().int(),
      })
    )
    .optional(),
});

export async function createCoach(supabase: SupabaseClient, command: AdminCreateCoachCommand): Promise<{ id: string }> {
  // insert coach
  const { data: coach, error: coachError } = await supabase
    .from("coach")
    .insert({
      name: command.name,
      surname: command.surname,
      country_code: command.country_code,
      birthday: command.birthday ?? null,
      player_id: command.player_id ?? null,
    })
    .select("id")
    .single();

  if (coachError) throw coachError;

  // insert seasons if provided
  if (command.seasons && command.seasons.length > 0) {
    const seasonsToInsert = command.seasons.map((s) => ({
      coach_id: coach.id,
      club_id: s.club_id,
      season: s.season,
      role: s.role,
      club_in_season: s.club_in_season,
    }));

    const { error: seasonsError } = await supabase.from("coaches_seasons").insert(seasonsToInsert);

    if (seasonsError) throw seasonsError;
  }

  return { id: coach.id };
}

export async function getCoachDetailWithSeasons(
  supabase: SupabaseClient,
  coachId: string
): Promise<AdminCoachDetailDto | null> {
  // get coach basic data
  const { data: coach, error: coachError } = await supabase.from("coach").select("*").eq("id", coachId).single();

  if (coachError) {
    if (coachError.code === "PGRST116") return null; // not found
    throw coachError;
  }

  // get seasons with club and role details
  const { data: seasons, error: seasonsError } = await supabase
    .from("coaches_seasons")
    .select("season, club_id, role, club_in_season, clubs(name), coach_roles(name_pl)")
    .eq("coach_id", coachId)
    .order("season", { ascending: false });

  if (seasonsError) throw seasonsError;

  return {
    id: coach.id,
    name: coach.name,
    surname: coach.surname,
    country_code: coach.country_code,
    birthday: coach.birthday,
    player_id: coach.player_id,
    seasons: (seasons ?? []).map((s) => ({
      season: s.season,
      club_id: s.club_id,
      club_name: (s.clubs as unknown as { name: string })?.name ?? "Unknown",
      role: s.role,
      role_name_pl: (s.coach_roles as unknown as { name_pl: string })?.name_pl ?? "Unknown",
      club_in_season: s.club_in_season,
    })),
  };
}

export async function updateCoach(
  supabase: SupabaseClient,
  coachId: string,
  command: AdminUpdateCoachCommand
): Promise<AdminCoachDetailDto> {
  // update basic coach data if provided
  const updateFields: Record<string, unknown> = {};
  if (command.name !== undefined) updateFields.name = command.name;
  if (command.surname !== undefined) updateFields.surname = command.surname;
  if (command.country_code !== undefined) updateFields.country_code = command.country_code;
  if (command.birthday !== undefined) updateFields.birthday = command.birthday;
  if (command.player_id !== undefined) updateFields.player_id = command.player_id;

  if (Object.keys(updateFields).length > 0) {
    const { error: updateError } = await supabase.from("coach").update(updateFields).eq("id", coachId);

    if (updateError) throw updateError;
  }

  // if seasons provided, replace all
  if (command.seasons !== undefined) {
    // delete existing
    const { error: deleteError } = await supabase.from("coaches_seasons").delete().eq("coach_id", coachId);

    if (deleteError) throw deleteError;

    // insert new if any
    if (command.seasons.length > 0) {
      const seasonsToInsert = command.seasons.map((s) => ({
        coach_id: coachId,
        club_id: s.club_id,
        season: s.season,
        role: s.role,
        club_in_season: s.club_in_season,
      }));

      const { error: insertError } = await supabase.from("coaches_seasons").insert(seasonsToInsert);

      if (insertError) throw insertError;
    }
  }

  // return updated data
  const updated = await getCoachDetailWithSeasons(supabase, coachId);
  if (!updated) throw new Error("coach_not_found");
  return updated;
}

export async function deleteCoach(supabase: SupabaseClient, coachId: string): Promise<void> {
  const { error } = await supabase.from("coach").delete().eq("id", coachId);

  if (error) throw error;
}
