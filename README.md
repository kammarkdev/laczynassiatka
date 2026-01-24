# Volleyball Teams Knowledge Base

[![Status](https://img.shields.io/badge/status-in%20development-yellow)](#project-status) [![License](https://img.shields.io/badge/license-tbd-lightgrey)](#license)

## Table of Contents

- [Project name](#project-name)
- [Project description](#project-description)
- [Tech stack](#tech-stack)
- [Getting started locally](#getting-started-locally)
- [Available scripts](#available-scripts)
- [Project scope](#project-scope)
- [Project status](#project-status)
- [License](#license)

## Project name

Volleyball Teams Knowledge Base

## Project description

Volleyball Teams Knowledge Base centralizes fragmented volleyball club roster data into a single, trustworthy source. The platform automatically discovers, analyses, and updates player, coach, club, and league information across seasons, giving fans, journalists, and analysts a consistent view of teams, transfer history, and roster evolution. Users can browse club lineups, compare seasons, follow favourite teams, and submit missing data, while administrators review community submissions and monitor AI-driven updates.

## Tech stack

- **Frontend:** Astro 5, React 19, TypeScript 5, Tailwind CSS 4, Shadcn/ui, Lucide icons
- **Backend & Data:** Supabase (PostgreSQL, authentication, SDKs)
- **AI Integration:** Openrouter.ai for multi-model data processing
- **Tooling & DevOps:** GitHub Actions (CI/CD), DigitalOcean Docker hosting, ESLint, Prettier, Husky, lint-staged
- **Runtime:** Node.js 22.14.0 (`.nvmrc`)

## Getting started locally

1. **Prerequisites**
   - Node.js 22.14.0 (use `nvm use` if available)
   - npm or another Node.js package manager

2. **Installation**

   ```bash
   npm install
   ```

3. **Development server**

   ```bash
   npm run dev
   ```

   Astro starts the local server and watches for changes.

4. **Production build**

   ```bash
   npm run build
   ```

5. **Preview production output**

   ```bash
   npm run preview
   ```

6. **Quality checks**
   - Lint: `npm run lint`
   - Auto-fix lint issues: `npm run lint:fix`
   - Format code: `npm run format`

> **Note:** Supabase credentials, environment variables, and AI service keys are not yet documented. Configure these according to your deployment needs.

## Available scripts

- `npm run dev` – Start Astro development server.
- `npm run build` – Generate production build.
- `npm run preview` – Preview production build locally.
- `npm run astro` – Run Astro CLI directly.
- `npm run lint` – Run ESLint across the project.
- `npm run lint:fix` – Attempt to auto-fix lint issues.
- `npm run format` – Format files with Prettier.

## Project scope

- **Core Experience:** Browse leagues by season with country flags, explore clubs with roster tables, view player profiles, switch seasons via dropdown, like clubs, and submit missing rosters.
- **Data Model:** Players, coaches, clubs, leagues, seasons, and season-specific roster relationships with flags for mid-season changes.
- **User System:** Registration, login, favourites management, session handling, and submission of JSON-formatted roster updates with validation.
- **Admin Panel:** Approve or reject community submissions, review AI logs, manage data manually, and maintain audit trails.
- **AI Operations:** Automatically discover rosters, periodically refresh data, analyze and reconcile differences, log activity, and surface changes to admins.
- **Constraints & Exclusions (MVP):** No end-user roster editing, social features, advanced search, data export, mobile apps, extensive statistics, or notification system. Focus on a limited set of leagues, single admin role, and straightforward architecture with limited time and resources.

## Project status

In development (MVP planning). The project targets rapid delivery of the core browsing and data curation experience, prioritizing accurate AI-generated rosters and foundational community tooling. Success will be measured by AI accuracy (≥90% accepted without edits), user engagement with favourites, roster coverage (≥80%), data freshness (≤7-day lag), and administrator responsiveness.

## License

License not yet specified.
