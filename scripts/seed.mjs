import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
// Use service role key to bypass RLS
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedDatabase() {
  console.log("🌱 Starting database seed...\n");

  try {
    // Clean existing data first
    console.log("🧹 Cleaning existing data...");
    await supabase.from("coaches_seasons").delete().neq("coach_id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("players_seasons").delete().neq("player_id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("seasons_leagues").delete().neq("club_id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("coach").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("player").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("clubs").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("leagues").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    console.log("✅ Data cleaned\n");

    // Insert Leagues
    console.log("📚 Inserting leagues...");
    const { error: leaguesError } = await supabase.from("leagues").insert([
      { id: "11111111-1111-4111-8111-111111111111", name: "PlusLiga", country_code: "PL" },
      { id: "22222222-2222-4222-8222-222222222222", name: "Greek Volleyball League", country_code: "GR" },
      { id: "33333333-3333-4333-8333-333333333333", name: "SuperLega", country_code: "IT" },
      { id: "44444444-4444-4444-8444-444444444444", name: "Bundesliga", country_code: "DE" },
    ]);
    if (leaguesError) throw leaguesError;
    console.log("✅ Leagues inserted\n");

    // Insert Clubs
    console.log("🏛️  Inserting clubs...");
    const { error: clubsError } = await supabase.from("clubs").insert([
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        name: "Jastrzębski Węgiel",
        country_code: "PL",
        city: "Jastrzębie-Zdrój",
        founded_year: 1945,
      },
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        name: "Grupa Azoty ZAKSA Kędzierzyn-Koźle",
        country_code: "PL",
        city: "Kędzierzyn-Koźle",
        founded_year: 1949,
      },
      {
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        name: "PGE Projekt Warszawa",
        country_code: "PL",
        city: "Warszawa",
        founded_year: 2000,
      },
      {
        id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        name: "PAOK Thessaloniki",
        country_code: "GR",
        city: "Thessaloniki",
        founded_year: 1926,
      },
      {
        id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        name: "Sir Safety Perugia",
        country_code: "IT",
        city: "Perugia",
        founded_year: 2001,
      },
      {
        id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
        name: "Itas Trentino",
        country_code: "IT",
        city: "Trento",
        founded_year: 2000,
      },
      {
        id: "10101010-1010-4010-8010-101010101010",
        name: "Berlin Recycling Volleys",
        country_code: "DE",
        city: "Berlin",
        founded_year: 1991,
      },
    ]);
    if (clubsError) throw clubsError;
    console.log("✅ Clubs inserted\n");

    // Insert Seasons-Leagues
    console.log("🔗 Inserting seasons-leagues relationships...");
    const { error: slError } = await supabase.from("seasons_leagues").insert([
      {
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        league_id: "11111111-1111-4111-8111-111111111111",
        season: "2024/2025",
      },
      {
        club_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        league_id: "11111111-1111-4111-8111-111111111111",
        season: "2024/2025",
      },
      {
        club_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        league_id: "11111111-1111-4111-8111-111111111111",
        season: "2024/2025",
      },
      {
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        league_id: "11111111-1111-4111-8111-111111111111",
        season: "2023/2024",
      },
      {
        club_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        league_id: "11111111-1111-4111-8111-111111111111",
        season: "2023/2024",
      },
      {
        club_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        league_id: "11111111-1111-4111-8111-111111111111",
        season: "2023/2024",
      },
      {
        club_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        league_id: "22222222-2222-4222-8222-222222222222",
        season: "2024/2025",
      },
      {
        club_id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        league_id: "33333333-3333-4333-8333-333333333333",
        season: "2024/2025",
      },
      {
        club_id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
        league_id: "33333333-3333-4333-8333-333333333333",
        season: "2024/2025",
      },
      {
        club_id: "10101010-1010-4010-8010-101010101010",
        league_id: "44444444-4444-4444-8444-444444444444",
        season: "2024/2025",
      },
    ]);
    if (slError) throw slError;
    console.log("✅ Seasons-leagues inserted\n");

    // Insert Players
    console.log("⚡ Inserting players...");
    const { error: playersError } = await supabase.from("player").insert([
      {
        id: "a1111111-1111-4111-8111-111111111111",
        name: "Tomasz",
        surname: "Fornal",
        birthday: "1997-08-17",
        height: 193,
        weight: 85,
        attack_reach: 350,
        block_reach: 330,
        country_code: "PL",
        position: "outside_hitter",
      },
      {
        id: "a2222222-2222-4222-8222-222222222222",
        name: "Jakub",
        surname: "Kochanowski",
        birthday: "1997-09-15",
        height: 210,
        weight: 100,
        attack_reach: 360,
        block_reach: 340,
        country_code: "PL",
        position: "middle_blocker",
      },
      {
        id: "a3333333-3333-4333-8333-333333333333",
        name: "Norbert",
        surname: "Huber",
        birthday: "1995-02-14",
        height: 202,
        weight: 95,
        attack_reach: 355,
        block_reach: 335,
        country_code: "PL",
        position: "middle_blocker",
      },
      {
        id: "a4444444-4444-4444-8444-444444444444",
        name: "Benjamin",
        surname: "Toniutti",
        birthday: "1989-03-15",
        height: 188,
        weight: 82,
        attack_reach: 335,
        block_reach: 320,
        country_code: "FR",
        position: "setter",
      },
      {
        id: "a5555555-5555-4555-8555-555555555555",
        name: "Wilfredo",
        surname: "Leon",
        birthday: "1993-07-31",
        height: 201,
        weight: 86,
        attack_reach: 351,
        block_reach: 330,
        country_code: "PL",
        position: "outside_hitter",
      },
      {
        id: "a6666666-6666-4666-8666-666666666666",
        name: "Kamil",
        surname: "Semeniuk",
        birthday: "1996-10-13",
        height: 200,
        weight: 93,
        attack_reach: 345,
        block_reach: 325,
        country_code: "PL",
        position: "libero",
      },
      {
        id: "a7777777-7777-4777-8777-777777777777",
        name: "Łukasz",
        surname: "Kaczmarek",
        birthday: "1996-10-13",
        height: 198,
        weight: 92,
        attack_reach: 345,
        block_reach: 328,
        country_code: "PL",
        position: "outside_hitter",
      },
      {
        id: "a8888888-8888-4888-8888-888888888888",
        name: "Simone",
        surname: "Giannelli",
        birthday: "1996-08-09",
        height: 203,
        weight: 92,
        attack_reach: 350,
        block_reach: 332,
        country_code: "IT",
        position: "setter",
      },
      {
        id: "a9999999-9999-4999-8999-999999999999",
        name: "Alessandro",
        surname: "Michieletto",
        birthday: "2001-12-05",
        height: 211,
        weight: 98,
        attack_reach: 360,
        block_reach: 345,
        country_code: "IT",
        position: "outside_hitter",
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaab",
        name: "Max",
        surname: "Günthör",
        birthday: "1994-05-20",
        height: 205,
        weight: 95,
        attack_reach: 345,
        block_reach: 330,
        country_code: "DE",
        position: "middle_blocker",
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaac",
        name: "Ruben",
        surname: "Schott",
        birthday: "1995-03-12",
        height: 192,
        weight: 88,
        attack_reach: 340,
        block_reach: 325,
        country_code: "DE",
        position: "setter",
      },
    ]);
    if (playersError) throw playersError;
    console.log("✅ Players inserted\n");

    // Insert Coaches
    console.log("👨‍🏫 Inserting coaches...");
    const { error: coachesError } = await supabase.from("coach").insert([
      {
        id: "b1111111-1111-4111-8111-111111111111",
        name: "Marcelo",
        surname: "Méndez",
        country_code: "AR",
        birthday: "1974-07-26",
      },
      {
        id: "b2222222-2222-4222-8222-222222222222",
        name: "Nikola",
        surname: "Grbić",
        country_code: "RS",
        birthday: "1973-09-06",
      },
      {
        id: "b3333333-3333-4333-8333-333333333333",
        name: "Andrea",
        surname: "Anastasi",
        country_code: "IT",
        birthday: "1960-10-29",
      },
      {
        id: "b4444444-4444-4444-8444-444444444444",
        name: "Angelo",
        surname: "Lorenzetti",
        country_code: "IT",
        birthday: "1967-11-12",
      },
      {
        id: "b5555555-5555-4555-8555-555555555555",
        name: "Piotr",
        surname: "Gruszka",
        country_code: "PL",
        birthday: "1985-03-15",
      },
      {
        id: "b6666666-6666-4666-8666-666666666666",
        name: "Joel",
        surname: "Banks",
        country_code: "US",
        birthday: "1981-06-10",
      },
    ]);
    if (coachesError) throw coachesError;
    console.log("✅ Coaches inserted\n");

    // Insert Players-Seasons
    console.log("🔗 Inserting players-seasons relationships...");
    const { error: psError } = await supabase.from("players_seasons").insert([
      {
        player_id: "a1111111-1111-4111-8111-111111111111",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2024/2025",
        jersey_number: 11,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a2222222-2222-4222-8222-222222222222",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2024/2025",
        jersey_number: 12,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a3333333-3333-4333-8333-333333333333",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2024/2025",
        jersey_number: 14,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a6666666-6666-4666-8666-666666666666",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2024/2025",
        jersey_number: 6,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a5555555-5555-4555-8555-555555555555",
        club_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        season: "2024/2025",
        jersey_number: 9,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a4444444-4444-4444-8444-444444444444",
        club_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        season: "2024/2025",
        jersey_number: 3,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a7777777-7777-4777-8777-777777777777",
        club_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        season: "2024/2025",
        jersey_number: 7,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a8888888-8888-4888-8888-888888888888",
        club_id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        season: "2024/2025",
        jersey_number: 6,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a9999999-9999-4999-8999-999999999999",
        club_id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        season: "2024/2025",
        jersey_number: 10,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaab",
        club_id: "10101010-1010-4010-8010-101010101010",
        season: "2024/2025",
        jersey_number: 5,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaac",
        club_id: "10101010-1010-4010-8010-101010101010",
        season: "2024/2025",
        jersey_number: 1,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a1111111-1111-4111-8111-111111111111",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2023/2024",
        jersey_number: 11,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
      {
        player_id: "a2222222-2222-4222-8222-222222222222",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2023/2024",
        jersey_number: 12,
        is_player_changed_the_club: false,
        club_in_season: 1,
      },
    ]);
    if (psError) throw psError;
    console.log("✅ Players-seasons inserted\n");

    // Insert Coaches-Seasons
    console.log("🔗 Inserting coaches-seasons relationships...");
    const { error: csError } = await supabase.from("coaches_seasons").insert([
      {
        coach_id: "b1111111-1111-4111-8111-111111111111",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2024/2025",
        role: 1,
        club_in_season: 1,
      },
      {
        coach_id: "b2222222-2222-4222-8222-222222222222",
        club_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        season: "2024/2025",
        role: 1,
        club_in_season: 1,
      },
      {
        coach_id: "b5555555-5555-4555-8555-555555555555",
        club_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        season: "2024/2025",
        role: 1,
        club_in_season: 1,
      },
      {
        coach_id: "b3333333-3333-4333-8333-333333333333",
        club_id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        season: "2024/2025",
        role: 1,
        club_in_season: 1,
      },
      {
        coach_id: "b4444444-4444-4444-8444-444444444444",
        club_id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
        season: "2024/2025",
        role: 1,
        club_in_season: 1,
      },
      {
        coach_id: "b6666666-6666-4666-8666-666666666666",
        club_id: "10101010-1010-4010-8010-101010101010",
        season: "2024/2025",
        role: 1,
        club_in_season: 1,
      },
      {
        coach_id: "b1111111-1111-4111-8111-111111111111",
        club_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        season: "2023/2024",
        role: 1,
        club_in_season: 1,
      },
    ]);
    if (csError) throw csError;
    console.log("✅ Coaches-seasons inserted\n");

    console.log("✨ Database seeded successfully!\n");
    console.log("Summary:");
    console.log("  - 4 leagues");
    console.log("  - 7 clubs");
    console.log("  - 10 seasons-leagues relationships");
    console.log("  - 9 players");
    console.log("  - 5 coaches");
    console.log("  - 11 players-seasons relationships");
    console.log("  - 6 coaches-seasons relationships");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
