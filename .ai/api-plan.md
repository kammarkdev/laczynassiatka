# REST API Plan

## 1. Resources

- **Players** → table: `player`
- **Coaches** → table: `coach`
- **Coach roles** → table: `coach_roles`
- **Clubs** → table: `clubs`
- **Leagues** → table: `leagues`
- **Club–league seasons** → table: `seasons_leagues`
- **Player–club seasons (rosters)** → table: `players_seasons`
- **Coach–club seasons (staff)** → table: `coaches_seasons`
- **Users (profiles)** → table: `users` (local profile metadata; auth via Supabase `auth.users`)
- **Favorite clubs** → table: `favorite_clubs`
- **User submissions (missing rosters)** → table: `user_submissions`
- **AI logs** → table: `ai_logs`
- **Utility / derived resources**
  - **Seasons** (derived from `players_seasons`, `coaches_seasons`, `seasons_leagues`)
  - **Club roster** (players + staff for a given club & season)
  - **Player career history** (derived from `players_seasons`)

### Resource naming & versioning

- Base URL: `/api/v1`
- All endpoints are prefixed with `/api/v1` (omitted below for brevity, e.g. `/players` means `/api/v1/players`).
- JSON only; UTF‑8 encoded.

---

## 2. Endpoints

### 2.1 Players

Public read‑only access to players and their basic data.

#### 2.1.1 List players

- **Method**: `GET`
- **Path**: `/players`
- **Description**: Returns a paginated list of players with optional filters.
- **Query parameters**:
  - `page` (integer, default `1`, min `1`)
  - `page_size` (integer, default `20`, max `100`)
  - `country_code` (string, ISO 3166‑1 alpha‑2)
  - `position` (string, one of `player_position` enum)
  - `surname` (string, partial match, case‑insensitive)
  - `club_id` (uuid, optional, filters by current season membership; requires season)
  - `season` (string, `YYYY/YYYY+1`, used with `club_id`)
  - `sort` (string, one of: `surname_asc`, `surname_desc`, `birthday_desc`)
- **Response 200 JSON**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "name": "Wilfredo",
        "surname": "Leon",
        "birthday": "1993-07-31",
        "height": 201,
        "weight": 95,
        "attack_reach": 370,
        "block_reach": 345,
        "country_code": "PL",
        "position": "outside_hitter"
      }
    ],
    "pagination": {
      "page": 1,
      "page_size": 20,
      "total": 1234
    }
  }
  ```
- **Error responses**:
  - `400` — invalid query (e.g. bad `season` format): `{ "error": "invalid_query", "message": "Invalid season format, expected YYYY/YYYY+1." }`

#### 2.1.2 Get player by id

- **Method**: `GET`
- **Path**: `/players/{player_id}`
- **Description**: Returns detailed information about a single player.
- **Response 200 JSON**:
  ```json
  {
    "id": "uuid",
    "name": "Wilfredo",
    "surname": "Leon",
    "birthday": "1993-07-31",
    "height": 201,
    "weight": 95,
    "attack_reach": 370,
    "block_reach": 345,
    "country_code": "PL",
    "position": "outside_hitter"
  }
  ```
- **Error responses**:
  - `404` — player not found: `{ "error": "not_found", "message": "Player not found." }`

#### 2.1.3 Get player club history

- **Method**: `GET`
- **Path**: `/players/{player_id}/history`
- **Description**: Returns chronological club history for a player.
- **Query parameters**:
  - `order` (string, `desc` default, or `asc` by season)
- **Response 200 JSON**:
  ```json
  {
    "player_id": "uuid",
    "entries": [
      {
        "club_id": "uuid",
        "club_name": "Sir Safety Perugia",
        "season": "2024/2025",
        "jersey_number": 9,
        "is_player_changed_the_club": false,
        "club_in_season": 1,
        "league_ids": ["uuid"],
        "league_names": ["SuperLega"]
      }
    ]
  }
  ```
- **Error responses**:
  - `404` — player not found / no history: `{ "error": "not_found", "message": "Player history not found." }`

> **Validation notes**:
>
> - `season` returned always respects `validate_season_format` (`YYYY/YYYY+1`).

---

### 2.2 Coaches

Public read‑only access to coaches and their assignments.

#### 2.2.1 List coaches

- **Method**: `GET`
- **Path**: `/coaches`
- **Query parameters**:
  - `page`, `page_size` (same as `/players`)
  - `country_code` (string)
  - `surname` (string, partial match)
  - `club_id` (uuid, with `season` filter)
  - `season` (string, `YYYY/YYYY+1`)
- **Response 200 JSON**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "name": "Nikola",
        "surname": "Grbić",
        "country_code": "RS",
        "birthday": "1973-09-06",
        "player_id": "uuid_or_null"
      }
    ],
    "pagination": {
      "page": 1,
      "page_size": 20,
      "total": 321
    }
  }
  ```

#### 2.2.2 Get coach by id

- **Method**: `GET`
- **Path**: `/coaches/{coach_id}`
- **Response 200 JSON**:
  ```json
  {
    "id": "uuid",
    "name": "Nikola",
    "surname": "Grbić",
    "country_code": "RS",
    "birthday": "1973-09-06",
    "player_id": "uuid_or_null"
  }
  ```

#### 2.2.3 Get coach club history

- **Method**: `GET`
- **Path**: `/coaches/{coach_id}/history`
- **Description**: List of club assignments per season.
- **Response 200 JSON**:
  ```json
  {
    "coach_id": "uuid",
    "entries": [
      {
        "club_id": "uuid",
        "club_name": "Perugia",
        "season": "2024/2025",
        "role": {
          "code": 1,
          "name_pl": "Główny trener"
        },
        "club_in_season": 1
      }
    ]
  }
  ```

---

### 2.3 Coach roles

#### 2.3.1 List coach roles

- **Method**: `GET`
- **Path**: `/coach-roles`
- **Description**: Static reference data for roles.
- **Response 200 JSON**:
  ```json
  {
    "data": [{ "role_code": 1, "name_pl": "Główny trener" }]
  }
  ```

---

### 2.4 Leagues

#### 2.4.1 List leagues

- **Method**: `GET`
- **Path**: `/leagues`
- **Query parameters**:
  - `country_code` (optional)
  - `season` (optional; if provided, returns only leagues with clubs in that season)
- **Response 200 JSON**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "name": "PlusLiga",
        "country_code": "PL",
        "seasons": ["2023/2024", "2024/2025"]
      }
    ]
  }
  ```

#### 2.4.2 Get league by id

- **Method**: `GET`
- **Path**: `/leagues/{league_id}`

#### 2.4.3 List clubs in league & season

- **Method**: `GET`
- **Path**: `/leagues/{league_id}/clubs`
- **Query parameters**:
  - `season` (string, required)
- **Response 200 JSON**:
  ```json
  {
    "league_id": "uuid",
    "season": "2024/2025",
    "clubs": [
      {
        "club_id": "uuid",
        "name": "ZAKSA Kędzierzyn-Koźle",
        "country_code": "PL",
        "city": "Kędzierzyn-Koźle",
        "logo_url": "https://..."
      }
    ]
  }
  ```

---

### 2.5 Clubs

#### 2.5.1 List clubs

- **Method**: `GET`
- **Path**: `/clubs`
- **Query parameters**:
  - `country_code` (optional)
  - `league_id` (optional, with `season`)
  - `season` (optional)
  - `search` (string, partial name match)
  - `page`, `page_size`
- **Response 200 JSON**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "name": "ZAKSA Kędzierzyn-Koźle",
        "country_code": "PL",
        "city": "Kędzierzyn-Koźle",
        "logo_url": "https://...",
        "founded_year": 1994
      }
    ],
    "pagination": { "page": 1, "page_size": 20, "total": 40 }
  }
  ```

#### 2.5.2 Get club by id

- **Method**: `GET`
- **Path**: `/clubs/{club_id}`

#### 2.5.3 Get club seasons

- **Method**: `GET`
- **Path**: `/clubs/{club_id}/seasons`
- **Description**: Returns seasons for which the club has any roster or league association.
- **Response 200 JSON**:
  ```json
  {
    "club_id": "uuid",
    "seasons": ["2023/2024", "2024/2025"]
  }
  ```

---

### 2.6 Club roster (players + staff for a season)

#### 2.6.1 Get club roster for a season

- **Method**: `GET`
- **Path**: `/clubs/{club_id}/roster`
- **Query parameters**:
  - `season` (string, required, `YYYY/YYYY+1`)
  - `include_staff` (boolean, default `true`)
  - `sort` (string; `jersey_number_asc` default, or `surname_asc`)
- **Description**: Returns roster view for the club and season, for UI table.
- **Response 200 JSON**:
  ```json
  {
    "club_id": "uuid",
    "season": "2024/2025",
    "league": {
      "id": "uuid",
      "name": "PlusLiga",
      "country_code": "PL"
    },
    "players": [
      {
        "player_id": "uuid",
        "jersey_number": 9,
        "is_player_changed_the_club": false,
        "club_in_season": 1,
        "name": "Wilfredo",
        "surname": "Leon",
        "birthday": "1993-07-31",
        "height": 201,
        "weight": 95,
        "attack_reach": 370,
        "block_reach": 345,
        "country_code": "PL",
        "position": "outside_hitter"
      }
    ],
    "staff": [
      {
        "coach_id": "uuid",
        "name": "Nikola",
        "surname": "Grbić",
        "country_code": "RS",
        "birthday": "1973-09-06",
        "role": {
          "code": 1,
          "name_pl": "Główny trener"
        },
        "club_in_season": 1
      }
    ]
  }
  ```
- **Error responses**:
  - `400` — missing/invalid `season`
  - `404` — no roster for given season

---

### 2.7 Seasons (derived)

#### 2.7.1 List seasons

- **Method**: `GET`
- **Path**: `/seasons`
- **Description**: Returns all seasons present in any of `players_seasons`, `coaches_seasons`, or `seasons_leagues`.
- **Response 200 JSON**:
  ```json
  {
    "data": ["2023/2024", "2024/2025"]
  }
  ```

---

### 2.8 Auth & users

Authentication is handled by **Supabase Auth** (email/password, etc.). The REST API expects a valid Supabase JWT (`Authorization: Bearer <token>`) for endpoints requiring authentication.

#### 2.8.1 Get current user profile

- **Method**: `GET`
- **Path**: `/me`
- **Auth**: required (Supabase JWT)
- **Description**: Returns combined data from `auth.users` (via Supabase SDK) and `users` table.
- **Response 200 JSON**:
  ```json
  {
    "id": "uuid",
    "email": "user@example.com",
    "created_at": "2025-01-01T10:00:00Z",
    "profile": {
      "id": "uuid",
      "email": "user@example.com",
      "created_at": "2025-01-01T10:00:00Z",
      "updated_at": "2025-01-01T10:00:00Z"
    }
  }
  ```
- **Error responses**:
  - `401` — missing/invalid token

> **Note**: Signup/login flows use Supabase Auth endpoints directly, not this custom API.

---

### 2.9 Favorite clubs

#### 2.9.1 List my favorite clubs

- **Method**: `GET`
- **Path**: `/me/favorite-clubs`
- **Auth**: required
- **Description**: Returns clubs favourited by the current user.
- **Response 200 JSON**:
  ```json
  {
    "user_id": "uuid",
    "clubs": [
      {
        "club_id": "uuid",
        "name": "ZAKSA Kędzierzyn-Koźle",
        "country_code": "PL",
        "city": "Kędzierzyn-Koźle",
        "logo_url": "https://..."
      }
    ]
  }
  ```

#### 2.9.2 Add club to favorites

- **Method**: `POST`
- **Path**: `/me/favorite-clubs`
- **Auth**: required
- **Request JSON**:
  ```json
  {
    "club_id": "uuid"
  }
  ```
- **Response 201 JSON**:
  ```json
  {
    "user_id": "uuid",
    "club_id": "uuid"
  }
  ```
- **Error responses**:
  - `400` — invalid `club_id`
  - `404` — club not found
  - `409` — already favorited

#### 2.9.3 Remove club from favorites

- **Method**: `DELETE`
- **Path**: `/me/favorite-clubs/{club_id}`
- **Auth**: required
- **Response 204** (no content)
- **Error responses**:
  - `404` — favorite not found for user

---

### 2.10 User submissions (missing rosters)

#### 2.10.1 Create submission

- **Method**: `POST`
- **Path**: `/submissions`
- **Auth**: required (authenticated user)
- **Description**: Allows a user to submit missing roster data as JSON.
- **Request JSON**:
  ```json
  {
    "submission_data": {
      "club": {
        "name": "ZAKSA Kędzierzyn-Koźle",
        "country_code": "PL"
      },
      "season": "2024/2025",
      "league": "PlusLiga",
      "players": [
        {
          "name": "Wilfredo",
          "surname": "Leon",
          "position": "outside_hitter",
          "jersey_number": 9
        }
      ]
    }
  }
  ```
- **Response 201 JSON**:
  ```json
  {
    "id": "uuid",
    "status": "pending",
    "created_at": "2025-01-01T10:00:00Z"
  }
  ```
- **Validation**:
  - `submission_data` must be valid JSON and conform to a Zod schema (checked at API layer).
  - `season` string inside `submission_data` must pass the same format rule as `validate_season_format`.
- **Error responses**:
  - `400` — invalid JSON schema: `{ "error": "invalid_submission", "message": "Field 'season' must be in format YYYY/YYYY+1." }`

#### 2.10.2 List my submissions

- **Method**: `GET`
- **Path**: `/me/submissions`
- **Auth**: required
- **Query parameters**:
  - `status` (optional; `pending`, `accepted`, `rejected`)
  - `page`, `page_size`
- **Response 200 JSON**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "status": "pending",
        "created_at": "2025-01-01T10:00:00Z",
        "reviewed_at": null,
        "rejection_reason": null
      }
    ],
    "pagination": {
      "page": 1,
      "page_size": 20,
      "total": 3
    }
  }
  ```

#### 2.10.3 Admin: list submissions

- **Method**: `GET`
- **Path**: `/admin/submissions`
- **Auth**: required (admin only; `is_admin()` must be true)
- **Query parameters**:
  - `status` (optional)
  - `page`, `page_size`
- **Response 200 JSON**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "user_id": "uuid",
        "submission_data": { "...": "..." },
        "status": "pending",
        "created_at": "2025-01-01T10:00:00Z",
        "reviewed_at": null,
        "reviewed_by": null,
        "rejection_reason": null
      }
    ],
    "pagination": { "page": 1, "page_size": 20, "total": 10 }
  }
  ```

#### 2.10.4 Admin: review submission (accept/reject)

- **Method**: `PATCH`
- **Path**: `/admin/submissions/{submission_id}`
- **Auth**: required (admin)
- **Request JSON**:
  ```json
  {
    "status": "accepted",
    "rejection_reason": null
  }
  ```
  or
  ```json
  {
    "status": "rejected",
    "rejection_reason": "Incomplete roster."
  }
  ```
- **Behavior**:
  - Updates `status`, `reviewed_at`, `reviewed_by`, `rejection_reason`.
  - When `accepted`, background logic may transform `submission_data` into concrete inserts into `player`, `players_seasons`, etc. (out of scope of this spec, but triggered from this endpoint).
- **Response 200 JSON**:
  ```json
  {
    "id": "uuid",
    "status": "accepted",
    "reviewed_at": "2025-01-02T12:00:00Z",
    "reviewed_by": "admin-uuid"
  }
  ```
- **Error responses**:
  - `400` — invalid status transition
  - `403` — not admin
  - `404` — submission not found

---

### 2.11 AI logs (admin)

#### 2.11.1 List AI logs

- **Method**: `GET`
- **Path**: `/admin/ai/logs`
- **Auth**: required (admin)
- **Query parameters**:
  - `action_type` (`search`, `update`, `analysis`, `error`)
  - `result_status` (`success`, `failure`, `partial`)
  - `from` (ISO timestamp)
  - `to` (ISO timestamp)
  - `page`, `page_size`
- **Response 200 JSON**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "action_type": "search",
        "source_url": "https://league.com/rosters",
        "source_type": "league_website",
        "result_status": "success",
        "result_data": { "...": "..." },
        "created_at": "2025-01-01T10:00:00Z",
        "execution_time_ms": 1234
      }
    ],
    "pagination": { "page": 1, "page_size": 20, "total": 100 }
  }
  ```

#### 2.11.2 Get AI log by id

- **Method**: `GET`
- **Path**: `/admin/ai/logs/{log_id}`
- **Auth**: required (admin)

> **Note**: Inserts into `ai_logs` are typically done by internal jobs/functions, not by public API.

---

### 2.12 Admin data management (optional, MVP‑edge)

If needed for MVP admin UI, a minimal set of admin endpoints can be exposed to create/update core entities. All require admin privileges (`is_admin()` via Supabase JWT claim).

Example patterns (not exhaustively specified here):

- `POST /admin/players`
- `PATCH /admin/players/{player_id}`
- `POST /admin/clubs`
- `PATCH /admin/clubs/{club_id}`

Each would:

- Mirror the table schema.
- Enforce DB constraints at API layer (e.g. height range, season format).
- Return 400 on validation errors and 409 on conflict (e.g. duplicate club name in same country if so defined).

---

## 3. Authentication and Authorization

### 3.1 Authentication

- **Mechanism**: Supabase Auth JWT.
- Clients obtain tokens through Supabase Auth flows (email/password, etc.) using the Supabase JS client on the frontend.
- API calls:
  - Include header: `Authorization: Bearer <access_token>`.
  - Server verifies JWT using Supabase helper libraries or JWKS configuration.

### 3.2 Authorization

- **Anonymous (no token)**:
  - Can access public read‑only endpoints:
    - `GET /players`, `/players/{id}`, `/players/{id}/history`
    - `GET /coaches`, `/coaches/{id}`, `/coaches/{id}/history`
    - `GET /coach-roles`
    - `GET /clubs`, `/clubs/{id}`, `/clubs/{id}/seasons`, `/clubs/{id}/roster`
    - `GET /leagues`, `/leagues/{id}`, `/leagues/{id}/clubs`
    - `GET /seasons`
- **Authenticated users**:
  - All anonymous permissions, plus:
    - `GET /me`
    - Favorite clubs: `GET/POST/DELETE /me/favorite-clubs[...]`
    - Submissions: `POST /submissions`, `GET /me/submissions`
- **Admins**:
  - Identified via `raw_user_meta_data->>'role' = 'admin'` (as in `is_admin()` DB function).
  - Additional access:
    - `GET /admin/submissions`
    - `PATCH /admin/submissions/{id}`
    - `GET /admin/ai/logs`, `GET /admin/ai/logs/{id}`
    - Optional `/admin/*` CRUD for players/coaches/clubs/leagues if implemented.

### 3.3 Rate limiting & abuse protection

- Recommended limits (implemented via middleware or API gateway):
  - Public read endpoints: e.g. 100 requests / minute / IP.
  - Authenticated user endpoints: 200 requests / minute / user.
  - Admin endpoints: stricter but less relevant due to low volume.
- User submissions:
  - Hard limit, e.g. 10 submissions / day / user to prevent spam.

---

## 4. Validation and Business Logic

### 4.1 Validation rules by resource

**Players (`player` table)**:

- `name`, `surname`: non‑empty strings, max 100 chars.
- `height`:
  - Optional.
  - If present, `0 < height <= 400`.
- `weight`:
  - Optional.
  - If present, `0 < weight <= 300`.
- `attack_reach`, `block_reach`:
  - Optional.
  - If present, `0 < value <= 400`.
- `country_code`: required, 2‑letter uppercase ISO code.
- `position`: must be one of `player_position` enum.

**Coaches (`coach` table)**:

- Similar name, surname, `country_code` validations.
- `player_id`: if provided, must reference existing `player` or be null.

**Coach roles (`coach_roles` table)**:

- `role_code`: integer in `[1, 8]`.
- `name_pl`: non‑empty, max 50 chars.

**Clubs (`clubs` table)**:

- `name`: required, max 200 chars.
- `country_code`: required, 2 letters.
- `city`: optional, max 100 chars.
- `logo_url`: optional, must be valid URL if provided.
- `founded_year`: optional, `>= 1800` and `<= current year`.

**Leagues (`leagues` table)**:

- `name`: required, max 200 chars.
- `country_code`: required, 2 letters.

**Seasons & season‑based tables (`players_seasons`, `coaches_seasons`, `seasons_leagues`)**:

- `season`:
  - Must match `^\d{4}/\d{4}$`.
  - Second year must be first year + 1 (`validate_season_format`).
- `jersey_number` (players_seasons):
  - Optional.
  - If present, integer `1–99`.
- `club_in_season`:
  - Smallint, default `1`.
  - Must be positive; increments for each move of player/coach in same season.
- `is_player_changed_the_club`:
  - Boolean, indicates mid‑season transfer.

**Favorite clubs (`favorite_clubs` table)**:

- Composite primary key `(user_id, club_id)`:
  - Enforce uniqueness; API returns 409 if user tries to like the same club twice.

**User submissions (`user_submissions` table)**:

- `submission_data`:
  - Must be valid JSON matching internal schema.
  - Must include at least `club`, `season`, maybe `league` and `players`.
- `status`:
  - Enum `pending|accepted|rejected`.
  - Only admins may change status from `pending` → `accepted` or `rejected`.

**AI logs (`ai_logs` table)**:

- `action_type`: enum `search|update|analysis|error`.
- `result_status`: enum `success|failure|partial`.
- `execution_time_ms`: if present, `>= 0`.

### 4.2 Business logic mapping

**US‑001 / US‑002 / US‑003 / US‑004 (browse leagues, clubs, rosters, seasons)**:

- Implemented via:
  - `GET /seasons` — populates season dropdowns.
  - `GET /leagues?season=...` and `GET /leagues/{id}/clubs?season=...` — list leagues per season and clubs per league.
  - `GET /clubs/{club_id}` and `GET /clubs/{club_id}/seasons` — club basic info + seasons list.
  - `GET /clubs/{club_id}/roster?season=...` — full roster table for UI, with default sorting by `jersey_number`.

**US‑005 (player profile & history)**:

- Implemented via:
  - `GET /players/{id}` — basic bio.
  - `GET /players/{id}/history` — chronological list of club assignments, including `club_in_season` and `is_player_changed_the_club`.

**US‑006 / US‑007 / US‑011 (signup, login, logout)**:

- Implemented by Supabase Auth directly; UI uses Supabase JS.
- Our API only exposes:
  - `GET /me` for profile.

**US‑008 / US‑009 (favorite clubs)**:

- Implemented via:
  - `GET /me/favorite-clubs`
  - `POST /me/favorite-clubs`
  - `DELETE /me/favorite-clubs/{club_id}`
- DB constraints (`PRIMARY KEY (user_id, club_id)`, RLS policies) ensure data integrity and per‑user isolation.

**US‑010 (user roster submissions)**:

- Implemented via:
  - `POST /submissions` — validated JSON in `submission_data`.
  - `GET /me/submissions` — user can track status.
- Additional background jobs (not in this spec) will:
  - Periodically run `cleanup_old_submissions()` to delete old reviewed submissions (> 30 days).

**US‑013 / US‑014 (admin submissions review)**:

- Implemented via:
  - `GET /admin/submissions`
  - `PATCH /admin/submissions/{id}`
- Only admins can:
  - Change `status`.
  - Set `reviewed_at`, `reviewed_by`, `rejection_reason`.

**US‑015 (AI logs monitoring)**:

- Implemented via:
  - `GET /admin/ai/logs`
  - `GET /admin/ai/logs/{id}`
- AI jobs write into `ai_logs`; these endpoints allow filtering/searching.

**US‑016 (manual data editing)**:

- Optional; if implemented, admin CRUD endpoints under `/admin/*` will:
  - Respect all DB validations.
  - Log changes into `ai_logs` or a dedicated audit log.

**US‑017 / US‑018 (error handling)**:

- API endpoints:
  - Return 404 for unknown resources, 500 for unhandled server errors, with structured error payloads:
    ```json
    { "error": "internal_error", "message": "Unexpected error, please try again later." }
    ```
  - Frontend (Astro) maps these to friendly 404/500 pages.

### 4.3 Performance considerations

- Use DB indexes effectively:
  - `idx_players_seasons_club_season` for roster queries (`club_id`, `season`).
  - `idx_players_seasons_player_season` for player history.
  - `idx_players_seasons_jersey_number` for sorted roster lists.
  - `idx_seasons_leagues_season_league` & `idx_seasons_leagues_club_season` for league/season filters.
  - JSON GIN indexes (`idx_user_submissions_gin_data`, `idx_ai_logs_gin_data`) for admin JSON searches.
- Always paginate list endpoints (`page`, `page_size` capped).
- Avoid N+1 queries by joining `clubs`, `leagues`, `coach_roles` in roster/history endpoints.

### 4.4 Security considerations

- Rely on Supabase RLS rules as last line of defense; API layer should:
  - Always call Supabase as the authenticated user (row‑level policies already designed for tables).
  - For admin endpoints, use service role or an `is_admin()` check in DB plus explicit check in API layer.
- Never expose:
  - `password_hash` field from `users`.
  - Secrets or internal AI log details beyond what’s defined in `ai_logs.result_data` (already RLS‑protected).
- Validate all user input with Zod schemas (or similar) in Astro/Supabase edge functions before hitting DB.

---

This REST API plan aligns the PostgreSQL schema, product requirements, and Astro + Supabase tech stack into a coherent set of endpoints for both public users and administrators, with clear validation and security rules.\*\*\*
