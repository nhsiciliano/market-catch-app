# AGENTS Guide - market-catch

This file is for autonomous coding agents working in this repository.
Follow these conventions unless the user explicitly asks otherwise.

## Project Snapshot

- Stack: Expo + React Native + TypeScript + expo-router.
- Data/auth backend: Supabase (`@supabase/supabase-js`).
- Package manager: npm (`package-lock.json` is present).
- Routing: file-based routes in `app/`.
- Aliases: `@/*` maps to repo root (`tsconfig.json`).
- Linting: `expo lint` via `eslint-config-expo` flat config.
- TypeScript strict mode is enabled.

## Source Layout

- `app/`: routes, screens, layout wrappers.
- `components/`: reusable UI components.
- `hooks/`: stateful/data hooks (`useProducts`, `useGroups`, etc.).
- `constants/`: theme tokens and Supabase client.
- `types/`: shared TypeScript interfaces and helpers.
- `assets/`: static images/fonts.
- `scripts/`: project utility scripts (e.g., reset script).

## Commands (Build/Lint/Test)

Run from repository root: `/Users/nhsiciliano/Desktop/Coding Apps/market-catch`

### Install and run

- Install dependencies: `npm install`
- Start dev server: `npm run start`
- Start on Android: `npm run android`
- Start on iOS: `npm run ios`
- Start on web: `npm run web`
- Reset scaffold project: `npm run reset-project`

### Lint and type-check

- Lint entire project: `npm run lint`
- Lint a single file: `npx eslint app/login.tsx`
- Lint a folder: `npx eslint app components hooks constants types`
- Type-check (no emit): `npx tsc --noEmit`

### Build commands

- No dedicated local production build script is defined in `package.json`.
- For Expo production builds, use EAS CLI (not currently scripted here).
- If build automation is added later, prefer adding npm scripts first.

### Test commands

- There is currently **no test framework configured** (no jest/vitest/playwright scripts/config).
- Test script is not defined in `package.json`.
- If you need verification now, run:
  - `npm run lint`
  - `npx tsc --noEmit`
  - Manual app run (`npm run ios` / `npm run android` / `npm run web`)

### Running a single test (important)

- Not available yet because no test runner is configured.
- Recommended future default (Jest + React Native Testing Library):
  - All tests: `npx jest`
  - Single file: `npx jest app/login.test.tsx`
  - Single test name: `npx jest app/login.test.tsx -t "renders otp state"`
- If adding tests, also add npm scripts:
  - `"test": "jest"`
  - `"test:watch": "jest --watch"`

## Environment and Secrets

- Supabase env vars required:
  - `EXPO_PUBLIC_SUPABASE_URL`
  - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- Client setup is in `constants/supabase.ts`.
- Never hardcode API keys or credentials.
- Never commit `.env` values or secret material.

## Code Style Guidelines

These rules are inferred from current code and should be preserved.

### Language and typing

- Use TypeScript for all new source files (`.ts`/`.tsx`).
- Keep strict typing; avoid weakening tsconfig strictness.
- Prefer explicit interfaces/types for domain models in `types/`.
- Prefer narrow unions for state machine-like UI state.
- Avoid `any`; if unavoidable, isolate and document why.
- Type async function returns when it improves clarity.

### Imports

- Group imports in this order:
  1) external packages,
  2) internal alias imports (`@/...`),
  3) side-effect imports (if needed).
- Keep one blank line between import groups.
- Prefer alias imports (`@/...`) over long relative paths.
- Keep named imports concise and alphabetized when practical.

### Naming conventions

- Components: PascalCase (`LoginScreen`, `AddProductModal`).
- Hooks: camelCase with `use` prefix (`useProducts`, `useGroups`).
- Types/interfaces: PascalCase (`Product`, `GroupMember`).
- Variables/functions: camelCase.
- Constants/tokens: PascalCase objects (`BrandColors`, `Spacing`) or UPPER_SNAKE_CASE for true constants.
- Route files follow expo-router naming (`_layout.tsx`, `(tabs)`).

### Formatting and structure

- Follow ESLint defaults from Expo config.
- Use semicolons and single quotes to match existing files.
- Keep components functional (no class components).
- Keep style definitions in `StyleSheet.create` near file end.
- Reuse design tokens from `constants/theme.ts`; avoid ad-hoc values.
- Prefer early returns for invalid state and guard branches.

### React / React Native patterns

- Use hooks-based state and effects.
- Wrap async handlers in `try/catch/finally` when loading state is involved.
- Use `useCallback` for stable callbacks passed around or reused in effects.
- Keep side effects in `useEffect` with correct dependency arrays.
- Clean up subscriptions/channels in effect cleanup functions.

### Data and Supabase patterns

- Access Supabase through shared client from `constants/supabase.ts`.
- Fetch current user (`supabase.auth.getUser()`) before user-scoped queries.
- For Supabase errors, `if (error) throw error;` then handle in catch.
- Map DB snake_case fields to app camelCase models at boundaries.
- Keep optimistic UI updates reversible on failure.

### Error handling UX

- Log technical details with `console.error`.
- Show user-friendly feedback via `Alert.alert` for actionable failures.
- Keep messages concise and localized consistently with the screen language.
- Reset transient state after failed critical flows when appropriate (e.g., OTP).

### UI and theming

- Use theme tokens: `BrandColors`, `Spacing`, `BorderRadius`, `Shadows`, `Fonts`.
- Keep visual language consistent with existing mint/neutral palette.
- Favor accessible text contrast and touch targets.
- Prefer reusable components for repeated UI patterns.

## Agent Workflow Expectations

- Before finalizing changes, run `npm run lint`.
- Also run `npx tsc --noEmit` for type safety checks.
- If runtime behavior changes, manually validate impacted flows in Expo.
- Keep changes minimal and scoped to the request.
- Do not refactor unrelated files opportunistically.

## Cursor/Copilot Rules Status

- Checked for Cursor rules: none found (`.cursor/rules/`, `.cursorrules`).
- Checked for Copilot instructions: none found (`.github/copilot-instructions.md`).
- If these files are added later, update this AGENTS.md to mirror key constraints.

## Quick Checklist for Agents

- Confirm env vars exist before touching auth/data flows.
- Preserve strict TypeScript and existing alias import style.
- Reuse theme tokens; avoid one-off styling constants.
- Handle async failures with both logs and user-facing feedback.
- Run lint + type-check before handing off.
