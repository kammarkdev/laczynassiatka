import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { FavoriteClubDto, ListMyFavoriteClubsResponseDto } from "../../types.ts";

export async function listMyFavoriteClubs(
  supabase: SupabaseClient,
  userId: string
): Promise<ListMyFavoriteClubsResponseDto> {
  const { data, error } = await supabase
    .from("favorite_clubs")
    .select("club_id, clubs!inner(id, name, country_code, city, logo_url)")
    .eq("user_id", userId);

  if (error) throw error;

  return {
    user_id: userId,
    clubs: (data ?? []).map((r) => {
      const row = r as unknown as {
        clubs: { id: string; name: string; country_code: string; city: string | null; logo_url: string | null };
      };
      return {
        club_id: row.clubs.id,
        name: row.clubs.name,
        country_code: row.clubs.country_code,
        city: row.clubs.city,
        logo_url: row.clubs.logo_url,
      };
    }),
  };
}

export async function addFavoriteClub(
  supabase: SupabaseClient,
  userId: string,
  clubId: string
): Promise<FavoriteClubDto> {
  // Ensure club exists
  const { data: club, error: clubErr } = await supabase.from("clubs").select("id").eq("id", clubId).maybeSingle();
  if (clubErr) throw clubErr;
  if (!club) throw new Error("club_not_found");

  const { data, error } = await supabase
    .from("favorite_clubs")
    .insert({ user_id: userId, club_id: clubId })
    .select("user_id, club_id")
    .single();

  if (error) {
    // Postgres unique violation
    if ((error as unknown as { code?: string }).code === "23505") throw new Error("already_favorited");
    throw error;
  }

  return { user_id: data.user_id, club_id: data.club_id };
}

export async function removeFavoriteClub(supabase: SupabaseClient, userId: string, clubId: string): Promise<boolean> {
  const { error, count } = await supabase
    .from("favorite_clubs")
    .delete({ count: "exact" })
    .eq("user_id", userId)
    .eq("club_id", clubId);

  if (error) throw error;
  return (count ?? 0) > 0;
}
