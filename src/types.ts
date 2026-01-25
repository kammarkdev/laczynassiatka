// shared DTO and command model types for the Volleyball Teams Knowledge Base api
// these are derived from the generated supabase Database types to stay in sync

import type { Database, Tables, Enums } from "./db/database.types";

// ---------------------------------------------------------------------------
// basic helpers
// ---------------------------------------------------------------------------

export type PlayerRow = Tables<"player">;
export type CoachRow = Tables<"coach">;
export type CoachRoleRow = Tables<"coach_roles">;
export type ClubRow = Tables<"clubs">;
export type LeagueRow = Tables<"leagues">;
export type PlayersSeasonsRow = Tables<"players_seasons">;
export type CoachesSeasonsRow = Tables<"coaches_seasons">;
export type SeasonsLeaguesRow = Tables<"seasons_leagues">;
export type FavoriteClubsRow = Tables<"favorite_clubs">;
export type UserSubmissionsRow = Tables<"user_submissions">;
export type AiLogsRow = Tables<"ai_logs">;
export type UsersRow = Tables<"users">;

export type PlayerPositionEnum = Enums<"player_position">;
export type SubmissionStatusEnum = Enums<"submission_status">;
export type AiActionTypeEnum = Enums<"ai_action_type">;
export type AiResultStatusEnum = Enums<"ai_result_status">;

export type Json = Database["public"]["Tables"]["user_submissions"]["Row"]["submission_data"];

export interface PaginationMeta {
  page: number;
  page_size: number;
  total: number;
}

// ---------------------------------------------------------------------------
// players
// ---------------------------------------------------------------------------

// dto used in list and detail responses for players
export interface PlayerDto {
  id: PlayerRow["id"];
  name: PlayerRow["name"];
  surname: PlayerRow["surname"];
  birthday: PlayerRow["birthday"];
  height: PlayerRow["height"];
  weight: PlayerRow["weight"];
  attack_reach: PlayerRow["attack_reach"];
  block_reach: PlayerRow["block_reach"];
  country_code: PlayerRow["country_code"];
  position: PlayerRow["position"];
}

export interface ListPlayersResponseDto {
  data: PlayerDto[];
  pagination: PaginationMeta;
}

export type GetPlayerResponseDto = PlayerDto;

export interface PlayerHistoryEntryDto {
  club_id: ClubRow["id"];
  club_name: ClubRow["name"];
  season: PlayersSeasonsRow["season"];
  jersey_number: PlayersSeasonsRow["jersey_number"];
  is_player_changed_the_club: PlayersSeasonsRow["is_player_changed_the_club"];
  club_in_season: PlayersSeasonsRow["club_in_season"];
  league_ids: LeagueRow["id"][];
  league_names: LeagueRow["name"][];
}

export interface PlayerHistoryResponseDto {
  player_id: PlayerRow["id"];
  entries: PlayerHistoryEntryDto[];
}

// ---------------------------------------------------------------------------
// coaches
// ---------------------------------------------------------------------------

export interface CoachDto {
  id: CoachRow["id"];
  name: CoachRow["name"];
  surname: CoachRow["surname"];
  country_code: CoachRow["country_code"];
  birthday: CoachRow["birthday"];
  player_id: CoachRow["player_id"];
}

export interface ListCoachesResponseDto {
  data: CoachDto[];
  pagination: PaginationMeta;
}

export type GetCoachResponseDto = CoachDto;

export interface CoachRoleDto {
  role_code: CoachRoleRow["role_code"];
  name_pl: CoachRoleRow["name_pl"];
}

export interface CoachHistoryEntryDto {
  club_id: ClubRow["id"];
  club_name: ClubRow["name"];
  season: CoachesSeasonsRow["season"];
  role: CoachRoleDto;
  club_in_season: CoachesSeasonsRow["club_in_season"];
}

export interface CoachHistoryResponseDto {
  coach_id: CoachRow["id"];
  entries: CoachHistoryEntryDto[];
}

export interface ListCoachRolesResponseDto {
  data: CoachRoleDto[];
}

// ---------------------------------------------------------------------------
// leagues
// ---------------------------------------------------------------------------

export interface LeagueWithSeasonsDto {
  id: LeagueRow["id"];
  name: LeagueRow["name"];
  country_code: LeagueRow["country_code"];
  seasons: SeasonsLeaguesRow["season"][];
}

export interface ListLeaguesResponseDto {
  data: LeagueWithSeasonsDto[];
}

export type GetLeagueResponseDto = LeagueRow;

export interface LeagueClubInSeasonDto {
  club_id: ClubRow["id"];
  name: ClubRow["name"];
  country_code: ClubRow["country_code"];
  city: ClubRow["city"];
  logo_url: ClubRow["logo_url"];
}

export interface LeagueClubsInSeasonResponseDto {
  league_id: LeagueRow["id"];
  season: SeasonsLeaguesRow["season"];
  clubs: LeagueClubInSeasonDto[];
}

// ---------------------------------------------------------------------------
// clubs
// ---------------------------------------------------------------------------

export interface ClubDto {
  id: ClubRow["id"];
  name: ClubRow["name"];
  country_code: ClubRow["country_code"];
  city: ClubRow["city"];
  logo_url: ClubRow["logo_url"];
  founded_year: ClubRow["founded_year"];
}

export interface ListClubsResponseDto {
  data: ClubDto[];
  pagination: PaginationMeta;
}

export type GetClubResponseDto = ClubDto;

export interface ClubSeasonsResponseDto {
  club_id: ClubRow["id"];
  seasons: SeasonsLeaguesRow["season"][];
}

// ---------------------------------------------------------------------------
// club roster view
// ---------------------------------------------------------------------------

export interface ClubRosterPlayerDto {
  player_id: PlayerRow["id"];
  jersey_number: PlayersSeasonsRow["jersey_number"];
  is_player_changed_the_club: PlayersSeasonsRow["is_player_changed_the_club"];
  club_in_season: PlayersSeasonsRow["club_in_season"];
  name: PlayerRow["name"];
  surname: PlayerRow["surname"];
  birthday: PlayerRow["birthday"];
  height: PlayerRow["height"];
  weight: PlayerRow["weight"];
  attack_reach: PlayerRow["attack_reach"];
  block_reach: PlayerRow["block_reach"];
  country_code: PlayerRow["country_code"];
  position: PlayerRow["position"];
}

export interface ClubRosterCoachDto {
  coach_id: CoachRow["id"];
  name: CoachRow["name"];
  surname: CoachRow["surname"];
  country_code: CoachRow["country_code"];
  birthday: CoachRow["birthday"];
  role: CoachRoleDto;
  club_in_season: CoachesSeasonsRow["club_in_season"];
}

export interface ClubRosterResponseDto {
  club_id: ClubRow["id"];
  season: PlayersSeasonsRow["season"];
  league: {
    id: LeagueRow["id"];
    name: LeagueRow["name"];
    country_code: LeagueRow["country_code"];
  } | null;
  players: ClubRosterPlayerDto[];
  staff: ClubRosterCoachDto[];
}

// ---------------------------------------------------------------------------
// seasons
// ---------------------------------------------------------------------------

export interface ListSeasonsResponseDto {
  data: SeasonsLeaguesRow["season"][];
}

// ---------------------------------------------------------------------------
// auth / current user
// ---------------------------------------------------------------------------

export interface UserProfileDto {
  id: UsersRow["id"];
  email: UsersRow["email"];
  created_at: UsersRow["created_at"];
  updated_at: UsersRow["updated_at"];
}

export interface MeResponseDto {
  id: string;
  email: string;
  created_at: string;
  profile: UserProfileDto | null;
}

// ---------------------------------------------------------------------------
// favorite clubs
// ---------------------------------------------------------------------------

export interface FavoriteClubDto {
  user_id: FavoriteClubsRow["user_id"];
  club_id: FavoriteClubsRow["club_id"];
}

export interface FavoriteClubWithDetailsDto {
  club_id: ClubRow["id"];
  name: ClubRow["name"];
  country_code: ClubRow["country_code"];
  city: ClubRow["city"];
  logo_url: ClubRow["logo_url"];
}

export interface ListMyFavoriteClubsResponseDto {
  user_id: UsersRow["id"];
  clubs: FavoriteClubWithDetailsDto[];
}

// command: add club to favorites
export interface AddFavoriteClubCommand {
  club_id: ClubRow["id"];
}

// ---------------------------------------------------------------------------
// user submissions (missing rosters)
// ---------------------------------------------------------------------------

// high-level structure for submission_data; this can evolve independently
export interface MissingRosterPlayerPayload {
  name: string;
  surname: string;
  position: PlayerPositionEnum;
  jersey_number?: number | null;
}

export interface MissingRosterClubPayload {
  name: string;
  country_code: string;
}

export interface MissingRosterSubmissionData {
  club: MissingRosterClubPayload;
  season: string;
  league?: string;
  players: MissingRosterPlayerPayload[];
  // allow extra fields while retaining typed core properties
  [key: string]: unknown;
}

export interface CreateSubmissionCommand {
  submission_data: MissingRosterSubmissionData;
}

export interface CreateSubmissionResponseDto {
  id: UserSubmissionsRow["id"];
  status: SubmissionStatusEnum;
  created_at: UserSubmissionsRow["created_at"];
}

export interface MySubmissionSummaryDto {
  id: UserSubmissionsRow["id"];
  status: SubmissionStatusEnum;
  created_at: UserSubmissionsRow["created_at"];
  reviewed_at: UserSubmissionsRow["reviewed_at"];
  rejection_reason: UserSubmissionsRow["rejection_reason"];
}

export interface ListMySubmissionsResponseDto {
  data: MySubmissionSummaryDto[];
  pagination: PaginationMeta;
}

export interface AdminSubmissionDto {
  id: UserSubmissionsRow["id"];
  user_id: UserSubmissionsRow["user_id"];
  submission_data: UserSubmissionsRow["submission_data"];
  status: SubmissionStatusEnum;
  created_at: UserSubmissionsRow["created_at"];
  reviewed_at: UserSubmissionsRow["reviewed_at"];
  reviewed_by: UserSubmissionsRow["reviewed_by"];
  rejection_reason: UserSubmissionsRow["rejection_reason"];
}

export interface ListAdminSubmissionsResponseDto {
  data: AdminSubmissionDto[];
  pagination: PaginationMeta;
}

export interface ReviewSubmissionCommand {
  status: Extract<SubmissionStatusEnum, "accepted" | "rejected">;
  rejection_reason?: string | null;
}

export interface ReviewSubmissionResponseDto {
  id: UserSubmissionsRow["id"];
  status: SubmissionStatusEnum;
  reviewed_at: UserSubmissionsRow["reviewed_at"];
  reviewed_by: UserSubmissionsRow["reviewed_by"];
}

// ---------------------------------------------------------------------------
// ai logs
// ---------------------------------------------------------------------------

export interface AiLogDto {
  id: AiLogsRow["id"];
  action_type: AiLogsRow["action_type"];
  source_url: AiLogsRow["source_url"];
  source_type: AiLogsRow["source_type"];
  result_status: AiLogsRow["result_status"];
  result_data: AiLogsRow["result_data"];
  created_at: AiLogsRow["created_at"];
  execution_time_ms: AiLogsRow["execution_time_ms"];
}

export interface ListAiLogsResponseDto {
  data: AiLogDto[];
  pagination: PaginationMeta;
}

export type GetAiLogResponseDto = AiLogDto;

// ---------------------------------------------------------------------------
// admin entity commands (CRUD)
// ---------------------------------------------------------------------------

// player season input for admin forms
export interface AdminPlayerSeasonInput {
  season: PlayersSeasonsRow["season"];
  club_id: PlayersSeasonsRow["club_id"];
  jersey_number?: PlayersSeasonsRow["jersey_number"];
  is_player_changed_the_club: PlayersSeasonsRow["is_player_changed_the_club"];
  club_in_season: PlayersSeasonsRow["club_in_season"];
}

export interface AdminCoachSeasonInput {
  season: CoachesSeasonsRow["season"];
  club_id: CoachesSeasonsRow["club_id"];
  role: CoachesSeasonsRow["role"];
  club_in_season: CoachesSeasonsRow["club_in_season"];
}

// player
export interface AdminCreatePlayerCommand {
  name: PlayerRow["name"];
  surname: PlayerRow["surname"];
  country_code: PlayerRow["country_code"];
  position: PlayerRow["position"];
  birthday?: PlayerRow["birthday"];
  height?: PlayerRow["height"];
  weight?: PlayerRow["weight"];
  attack_reach?: PlayerRow["attack_reach"];
  block_reach?: PlayerRow["block_reach"];
  seasons?: AdminPlayerSeasonInput[];
}

export type AdminUpdatePlayerCommand = Partial<Omit<AdminCreatePlayerCommand, "seasons">> & {
  seasons?: AdminPlayerSeasonInput[];
};

export interface AdminPlayerDetailDto extends PlayerDto {
  seasons: {
    season: PlayersSeasonsRow["season"];
    club_id: ClubRow["id"];
    club_name: ClubRow["name"];
    jersey_number: PlayersSeasonsRow["jersey_number"];
    is_player_changed_the_club: PlayersSeasonsRow["is_player_changed_the_club"];
    club_in_season: PlayersSeasonsRow["club_in_season"];
  }[];
}

// coach
export interface AdminCreateCoachCommand {
  name: CoachRow["name"];
  surname: CoachRow["surname"];
  country_code: CoachRow["country_code"];
  birthday?: CoachRow["birthday"];
  player_id?: CoachRow["player_id"];
  seasons?: AdminCoachSeasonInput[];
}

export type AdminUpdateCoachCommand = Partial<Omit<AdminCreateCoachCommand, "seasons">> & {
  seasons?: AdminCoachSeasonInput[];
};

export interface AdminCoachDetailDto extends CoachDto {
  seasons: {
    season: CoachesSeasonsRow["season"];
    club_id: ClubRow["id"];
    club_name: ClubRow["name"];
    role: CoachRoleRow["role_code"];
    role_name_pl: CoachRoleRow["name_pl"];
    club_in_season: CoachesSeasonsRow["club_in_season"];
  }[];
}

// club
export interface AdminCreateClubCommand {
  name: ClubRow["name"];
  country_code: ClubRow["country_code"];
  city?: ClubRow["city"];
  logo_url?: ClubRow["logo_url"];
  founded_year?: ClubRow["founded_year"];
}

export type AdminUpdateClubCommand = Partial<AdminCreateClubCommand>;

// league
export interface AdminCreateLeagueCommand {
  name: LeagueRow["name"];
  country_code: LeagueRow["country_code"];
}

export type AdminUpdateLeagueCommand = Partial<AdminCreateLeagueCommand>;

// seasons-leagues
export interface AdminCreateSeasonLeagueCommand {
  club_id: SeasonsLeaguesRow["club_id"];
  league_id: SeasonsLeaguesRow["league_id"];
  season: SeasonsLeaguesRow["season"];
}

export interface AdminSeasonLeagueDto {
  club_id: ClubRow["id"];
  club_name: ClubRow["name"];
  league_id: LeagueRow["id"];
  league_name: LeagueRow["name"];
  season: SeasonsLeaguesRow["season"];
}

export interface ListAdminSeasonsLeaguesResponseDto {
  data: AdminSeasonLeagueDto[];
  pagination: PaginationMeta;
}
