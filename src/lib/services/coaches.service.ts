import { z } from "zod";

import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { CoachDto, CoachHistoryResponseDto, ListCoachesResponseDto } from "../../types.ts";

import { getRange } from "../utils/validation.ts";

export const listCoachesQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    page_size: z.coerce.number().int().min(1).max(100).default(20),
    country_code: z.string().length(2).optional(),
    surname: z.string().min(1).max(100).optional(),
    club_id: z.string().uuid().optional(),
    season: z
      .string()
      .regex(/^[0-9]{4}\/[0-9]{4}$/)
      .refine((val) => {
        const [y1, y2] = val.split("/").map(Number);
        return y2 === y1 + 1;
      }, "Invalid season format, expected YYYY/YYYY+1.")
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.club_id && !val.season) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "`season` is required when `club_id` is provided.",
        path: ["season"],
      });
    }
  });

export type ListCoachesQuery = z.infer<typeof listCoachesQuerySchema>;

interface CoachRowLoose {
  id: string;
  name: string;
  surname: string;
  country_code: string;
  birthday: string | null;
  player_id: string | null;
}

function mapCoach(row: CoachRowLoose): CoachDto {
  return {
    id: row.id,
    name: row.name,
    surname: row.surname,
    country_code: row.country_code,
    birthday: row.birthday,
    player_id: row.player_id,
  };
}

export async function listCoaches(supabase: SupabaseClient, query: ListCoachesQuery): Promise<ListCoachesResponseDto> {
  const { from, to } = getRange(query.page, query.page_size);
  const hasClubFilter = Boolean(query.club_id && query.season);

  let qb = supabase
    .from("coach")
    .select(hasClubFilter ? "*, coaches_seasons!inner(club_id, season)" : "*", { count: "exact" });

  if (query.country_code) qb = qb.eq("country_code", query.country_code);
  if (query.surname) qb = qb.ilike("surname", `%${query.surname}%`);

  if (hasClubFilter && query.club_id && query.season) {
    qb = qb.eq("coaches_seasons.club_id", query.club_id);
    qb = qb.eq("coaches_seasons.season", query.season);
  }

  qb = qb.order("surname", { ascending: true });

  const { data, error, count } = await qb.range(from, to);
  if (error) throw error;

  return {
    data: (data ?? []).map((r) => mapCoach(r as unknown as CoachRowLoose)),
    pagination: { page: query.page, page_size: query.page_size, total: count ?? 0 },
  };
}

export async function getCoachById(supabase: SupabaseClient, coachId: string): Promise<CoachDto | null> {
  const { data, error } = await supabase.from("coach").select("*").eq("id", coachId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapCoach(data as unknown as CoachRowLoose);
}

export async function getCoachHistory(
  supabase: SupabaseClient,
  coachId: string
): Promise<CoachHistoryResponseDto | null> {
  const { data: coach, error: coachErr } = await supabase.from("coach").select("id").eq("id", coachId).maybeSingle();
  if (coachErr) throw coachErr;
  if (!coach) return null;

  const { data, error } = await supabase
    .from("coaches_seasons")
    .select("club_id, season, role, club_in_season, clubs!inner(name), coach_roles!inner(role_code, name_pl)")
    .eq("coach_id", coachId)
    .order("season", { ascending: false })
    .order("club_in_season", { ascending: false });
  if (error) throw error;

  interface CoachHistoryRowLoose {
    club_id: string;
    season: string;
    club_in_season: number;
    clubs: { name: string };
    coach_roles: { role_code: number; name_pl: string };
  }

  const entries = (data ?? []).map((r) => {
    const row = r as unknown as CoachHistoryRowLoose;
    return {
      club_id: row.club_id,
      club_name: row.clubs.name,
      season: row.season,
      role: { role_code: row.coach_roles.role_code, name_pl: row.coach_roles.name_pl },
      club_in_season: row.club_in_season,
    };
  });

  if (entries.length === 0) return null;

  return { coach_id: coachId, entries };
}
