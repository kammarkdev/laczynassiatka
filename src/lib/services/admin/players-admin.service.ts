import { z } from "zod";

import type { SupabaseClient } from "../../../db/supabase.client.ts";
import type {
  AdminCreatePlayerCommand,
  AdminUpdatePlayerCommand,
  AdminPlayerDetailDto,
  PlayerDto,
} from "../../../types.ts";

import { seasonFormatSchema, uuidSchema } from "../../utils/validation.ts";

// validation schemas
export const adminCreatePlayerCommandSchema = z.object({
  name: z.string().min(1).max(100),
  surname: z.string().min(1).max(100),
  country_code: z.string().length(2),
  position: z.enum([
    "setter",
    "outside_hitter",
    "middle_blocker",
    "opposite",
    "libero",
    "outside_middle",
    "outside_libero",
    "outside_opposite",
    "unknown",
  ]),
  birthday: z.preprocess((val) => (val === "" ? undefined : val), z.string().date().optional()),
  height: z.number().int().min(0).max(400).optional(),
  weight: z.number().int().min(0).max(300).optional(),
  attack_reach: z.number().int().min(0).max(400).optional(),
  block_reach: z.number().int().min(0).max(400).optional(),
  seasons: z
    .array(
      z.object({
        season: seasonFormatSchema,
        club_id: uuidSchema,
        jersey_number: z.number().int().min(1).max(99).optional().nullable(),
        is_player_changed_the_club: z.boolean(),
        club_in_season: z.number().int(),
      })
    )
    .optional(),
});

export const adminUpdatePlayerCommandSchema = adminCreatePlayerCommandSchema.partial().extend({
  seasons: z
    .array(
      z.object({
        season: seasonFormatSchema,
        club_id: uuidSchema,
        jersey_number: z.number().int().min(1).max(99).optional().nullable(),
        is_player_changed_the_club: z.boolean(),
        club_in_season: z.number().int(),
      })
    )
    .optional(),
});

export async function createPlayer(
  supabase: SupabaseClient,
  command: AdminCreatePlayerCommand
): Promise<{ id: string }> {
  // insert player
  const { data: player, error: playerError } = await supabase
    .from("player")
    .insert({
      name: command.name,
      surname: command.surname,
      country_code: command.country_code,
      position: command.position,
      birthday: command.birthday ?? null,
      height: command.height ?? null,
      weight: command.weight ?? null,
      attack_reach: command.attack_reach ?? null,
      block_reach: command.block_reach ?? null,
    })
    .select("id")
    .single();

  if (playerError) throw playerError;

  // insert seasons if provided
  if (command.seasons && command.seasons.length > 0) {
    const seasonsToInsert = command.seasons.map((s) => ({
      player_id: player.id,
      club_id: s.club_id,
      season: s.season,
      jersey_number: s.jersey_number ?? null,
      is_player_changed_the_club: s.is_player_changed_the_club,
      club_in_season: s.club_in_season,
    }));

    const { error: seasonsError } = await supabase.from("players_seasons").insert(seasonsToInsert);

    if (seasonsError) throw seasonsError;
  }

  return { id: player.id };
}

export async function getPlayerDetailWithSeasons(
  supabase: SupabaseClient,
  playerId: string
): Promise<AdminPlayerDetailDto | null> {
  // get player basic data
  const { data: player, error: playerError } = await supabase.from("player").select("*").eq("id", playerId).single();

  if (playerError) {
    if (playerError.code === "PGRST116") return null; // not found
    throw playerError;
  }

  // get seasons with club details
  const { data: seasons, error: seasonsError } = await supabase
    .from("players_seasons")
    .select("season, club_id, jersey_number, is_player_changed_the_club, club_in_season, clubs(name)")
    .eq("player_id", playerId)
    .order("season", { ascending: false });

  if (seasonsError) throw seasonsError;

  return {
    id: player.id,
    name: player.name,
    surname: player.surname,
    birthday: player.birthday,
    height: player.height,
    weight: player.weight,
    attack_reach: player.attack_reach,
    block_reach: player.block_reach,
    country_code: player.country_code,
    position: player.position,
    seasons: (seasons ?? []).map((s) => ({
      season: s.season,
      club_id: s.club_id,
      club_name: (s.clubs as unknown as { name: string })?.name ?? "Unknown",
      jersey_number: s.jersey_number,
      is_player_changed_the_club: s.is_player_changed_the_club,
      club_in_season: s.club_in_season,
    })),
  };
}

export async function updatePlayer(
  supabase: SupabaseClient,
  playerId: string,
  command: AdminUpdatePlayerCommand
): Promise<AdminPlayerDetailDto> {
  // update basic player data if provided
  const updateFields: Record<string, unknown> = {};
  if (command.name !== undefined) updateFields.name = command.name;
  if (command.surname !== undefined) updateFields.surname = command.surname;
  if (command.country_code !== undefined) updateFields.country_code = command.country_code;
  if (command.position !== undefined) updateFields.position = command.position;
  if (command.birthday !== undefined) updateFields.birthday = command.birthday;
  if (command.height !== undefined) updateFields.height = command.height;
  if (command.weight !== undefined) updateFields.weight = command.weight;
  if (command.attack_reach !== undefined) updateFields.attack_reach = command.attack_reach;
  if (command.block_reach !== undefined) updateFields.block_reach = command.block_reach;

  if (Object.keys(updateFields).length > 0) {
    const { error: updateError } = await supabase.from("player").update(updateFields).eq("id", playerId);

    if (updateError) throw updateError;
  }

  // if seasons provided, replace all
  if (command.seasons !== undefined) {
    // delete existing
    const { error: deleteError } = await supabase.from("players_seasons").delete().eq("player_id", playerId);

    if (deleteError) throw deleteError;

    // insert new if any
    if (command.seasons.length > 0) {
      const seasonsToInsert = command.seasons.map((s) => ({
        player_id: playerId,
        club_id: s.club_id,
        season: s.season,
        jersey_number: s.jersey_number ?? null,
        is_player_changed_the_club: s.is_player_changed_the_club,
        club_in_season: s.club_in_season,
      }));

      const { error: insertError } = await supabase.from("players_seasons").insert(seasonsToInsert);

      if (insertError) throw insertError;
    }
  }

  // return updated data
  const updated = await getPlayerDetailWithSeasons(supabase, playerId);
  if (!updated) throw new Error("player_not_found");
  return updated;
}

export async function deletePlayer(supabase: SupabaseClient, playerId: string): Promise<void> {
  const { error } = await supabase.from("player").delete().eq("id", playerId);

  if (error) throw error;
}
