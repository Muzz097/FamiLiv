# FamiLiv Phase 3 Closure Report

**Date:** 2026-12-29  
**Status:** ✅ Completed (not merged to `main`)  
**Branch:** `feat/household-core`  
**Scope:** Phase 3 closure — foundation alignment, public/auth/onboarding/household/dashboard journey, membership invitations, and Phase 2–3 UI completion  
**Out of scope (not implemented):** Ripple Map, Plan B, Smart Handover, RATA Engine, Household Pulse, and all Phase 4 work.

---

## 1. Executive Summary

Phase 3 is closed on `feat/household-core`. The existing Phase 1–3 domain logic (households, memberships, responsibilities, availability, dependencies, authorization, and database invariants) was preserved while fixing integration defects and completing the product surface:

- A public landing page that explains the **Understand → Anticipate → Rebalance → Continue** promise and the planned/available product modules without pretending unfinished features work.
- Branded authentication, registration, logout, password reset/confirmation, and email verification flows.
- Post-registration **onboarding** to create a household (name + timezone) or respond to an invitation.
- An authorized, household-scoped **dashboard** built from real backend data (factual counts and lists; no fabricated scores).
- Household members/roles, owner-only email invitations, acceptance/rejection, and pending-invitation status without token leakage.
- Completed CRUD/detail UI for Households, Responsibilities, Availability, Dependencies, and Profile.
- A consistent Editorial Contemporary design system (Fraunces + Manrope, Midnight Blue / Editorial Blue / Forest Green / Mint / Paper White / Warm Orange), responsive layouts, reduced-motion handling, and accessible UI primitives.

No manual browser/visual QA was performed; verification was automated (tests, Pint, TypeScript, ESLint, production build, audits).

---

## 2. Initial Issues Found and Fixes

| Area | Issue found | Fix applied |
|---|---|---|
| Toolchain | Frontend still on legacy Breeze scaffolding (Tailwind 3 config, `app.js`, old components/types) inconsistent with the locked stack (React 19, TS strict, Inertia 3, Tailwind 4, Vite 8) | Replaced entry with `resources/js/app.tsx` and a typed `import.meta.glob` Inertia resolver; rewrote Vite/Tailwind 4 theme tokens; removed legacy `app.js`, `tailwind.config.js`, `types/index.d.ts`, and old Breeze components. |
| Dependencies | Outdated/incompatible Laravel, Inertia, Pest, and frontend packages | Updated Composer/npm dependencies and regenerated lockfiles; removed unused headlessui/date-fns/tailwind3/autoprefixer/postcss packages. |
| Tracked artifacts | `database.sqlite` and `.phpunit.result.cache` were tracked in Git | Removed from the repository/index and added runtime SQLite/cache patterns to `.gitignore`. |
| Invitation persistence bug | `HouseholdInvitation` exposed `plain_token` as an attribute, which could make later model `update()` calls attempt to persist a nonexistent `plain_token` column | Replaced the attribute cast/mutator with a non-persisted `plainTokenValue` accessor/mutator pair (`setPlainTokenAttribute` / `getPlainTokenAttribute`), so only the SHA-256 hash is stored and updates do not touch a phantom column. |
| Invitation security | Plain invite tokens must not leak in owner props, dashboard data, or stored records | Mail sends the plain token once via `HouseholdInvitationMail`; database stores only the hash; owner-facing invitation metadata excludes tokens. |
| Test failure | `tests/Feature/Household/InvitationTest.php` referenced `UnauthorizedHttpException` without importing it | Added `use Symfony\Component\HttpKernel\Exception\UnauthorizedHttpException;`. |
| Cross-household access | Route-model binding alone could leak or allow editing records belonging to another household | Scoped lookups/actions use `firstOrFail` and route-household scoping; cross-household edit/update/delete returns 404; cross-household owner/backup assignments are rejected. |
| Dependency cycles | Cyclic dependency creation could return a raw exception response to Inertia requests | `DependencyCycleException` now renders a plain 409 for non-Inertia requests/JSON, and redirects back with a `dependency` validation error for Inertia requests. |
| UI consistency | Several Phase 2–3 pages were incomplete, unstyled, or missing edit/detail flows | Added shared forms/primitives and completed Household index/create/show/edit, Responsibility create/show/edit, Availability create/edit, Dependency create/show, Invitation accept/invalid, and Onboarding pages. |
| Styling/typing | Missing shared domain formatting and typed page props | Added `resources/js/types/index.ts`, `lib/domain.ts`, `lib/format.ts`, and shared layout/components; TypeScript strict passes. |

---

## 3. Dependency Versions and Compatibility Decisions

### Backend (PHP 8.4.27)

| Package | Version |
|---|---|
| `laravel/framework` | `v13.49.0` |
| `inertiajs/inertia-laravel` | `v3.8.0` |
| `pestphp/pest` | `v4.7.8` |
| `pestphp/pest-plugin-laravel` | `v4.1.0` |
| `phpunit/phpunit` | `12.5.33` |
| `egulias/email-validator` | `4.0.7` |
| `laravel/pint` | `v1.33.0` |

### Frontend

| Package | Version |
|---|---|
| `react` / `react-dom` | `19.3.1` |
| `@inertiajs/react` | `3.12.0` |
| `vite` | `8.4.6` |
| `@vitejs/plugin-react` | `6.4.0` |
| `laravel-vite-plugin` | `3.2.2` |
| `tailwindcss` / `@tailwindcss/vite` | `4.3.5` |
| `motion` | `15.0.3` |
| `lucide-react` | `0.552.0` |
| Radix UI (`dialog`, `label`, `select`, `slot`) | current 1.x/2.x resolved in `package-lock.json` |
| `class-variance-authority` | `0.7.1` |
| `clsx` | `2.1.1` |
| `tailwind-merge` | `3.7.3` |
| `ziggy-js` | `2.7.0` |
| `typescript` | `5.9.3` |
| `eslint` | `8.57.1` |
| `prettier` | `3.10.3` |

**Decisions:**
- Kept the locked stack from `AGENTS.md`; no second API architecture or Node backend.
- `package.json` scripts: `build` (`vite build`), `dev`, `lint` (`eslint resources/js ...`, no `--fix`), `typecheck` (`tsc --noEmit`).
- Radix primitives are wrapped as FamiLiv `components/ui/*` components (shadcn/ui pattern) rather than importing a component kit wholesale.
- `composer audit` reported no vulnerabilities; `npm audit --omit=dev --audit-level=high` reported 0 vulnerabilities.

---

## 4. Routes and Pages

**Route count:** 53 application routes (`php artisan route:list --except-vendor`).

### Public, authentication, and account

| Area | Routes | Frontend |
|---|---|---|
| Landing | `GET /` | `Welcome.tsx` |
| Auth | `register`, `login`, `logout`, `forgot-password`, `reset-password/{token}`, `verify-email`, `confirm-password`, `password` | `Auth/*.tsx` |
| Onboarding | `GET /onboarding` | `Onboarding.tsx` |
| Dashboard | `GET /dashboard`, `GET /households/{household}/dashboard` | `Dashboard.tsx` |
| Profile | `GET/PATCH/DELETE /profile` | `Profile/Edit.tsx` + partials |

### Households, members, and invitations

| Area | Routes | Frontend |
|---|---|---|
| Households | `households.index/create/store/show/edit/update/destroy` | `Household/Index|Create|Show|Edit.tsx` |
| Invitations | `POST households/{household}/invite`, `DELETE households/{household}/invitations/{invitation}/revoke` | `Household/Show.tsx` (owner-only controls) |
| Invitation response | `GET /invitations/{token}`, `POST /invitations/{token}/accept`, `POST /invitations/{token}/reject` | `Invitation/Accept.tsx`, `Invitation/Invalid.tsx` |

### Responsibilities, availability, and dependencies

| Area | Routes | Frontend |
|---|---|---|
| Responsibilities | `households/{household}/responsibilities` (`index/create/store/show/edit/update/destroy`) | `Responsibilities/Index|Create|Show|Edit.tsx` |
| Availability | `households/{household}/availability` (`index/create/store/edit/update/destroy`) | `Availability/Index|Create|Edit.tsx` |
| Dependencies | `households/{household}/dependencies` (`index/create/store/show/destroy/confirm`) | `Dependencies/Index|Create|Show.tsx` |

`Availability/Create.tsx` and `Edit.tsx` share `components/availability-form.tsx`; responsibility create/edit share `components/responsibility-form.tsx`. Date/time display uses household timezone-aware formatting helpers.

---

## 5. Main User Journeys Implemented

### A. Public landing
- `/` renders a polished FamiLiv landing explaining **Understand → Anticipate → Rebalance → Continue**.
- Modules are presented with accurate status language: implemented Phase 2–3 capabilities are described as available, while Ripple Map, Plan B, Smart Handover, RATA, and Household Pulse are clearly not presented as working features.

### B. Authentication
- Branded login/register/forgot/reset/verify/confirm-password pages with accessible field errors and consistent guest layout.
- Registration logs the user in and routes through onboarding; invitation links preserve the intended destination through registration/login.

### C. Onboarding
- New users can create a household (name + timezone) or open/respond to an invitation.
- Users who already belong to a household are redirected away from onboarding.

### D. Dashboard
- `DashboardController@index` sends authenticated users to their household dashboard (or onboarding/household selection as applicable).
- `DashboardController@show` renders household-scoped, factual data: responsibilities, availability, dependencies, and membership context. No invented fairness/health scores.
- Owner-only invitation metadata is included only for owners; tokens are never included in props.

### E. Membership and invitations
- Owners can send email invitations to an address; duplicate pending invitations are rejected.
- Invitation email contains the plain token once; only its SHA-256 hash is persisted.
- Recipients see an acceptance page (or an unavailable page for invalid/revoked/expired tokens), accept or decline, and join the household on acceptance.
- A different signed-in email cannot accept another address's invitation.
- Non-owners cannot invite members or view pending invitations.
- Young-member role restrictions and cross-household isolation are enforced by policies and scoped queries.

### F. Phase 2–3 management flows
- Household create/edit/show with timezone selection and member/invite status feedback.
- Responsibility CRUD with owner/backup selection, schedule/effort fields, and detail view.
- Availability CRUD with window, status, capacity, and broad reason category.
- Dependency create/show/index with explicit confirmation state and user-visible cycle error feedback.
- Profile information, password change (current-password validation), and account deletion flows.

---

## 6. Backend / Frontend Integration Notes

- Laravel controllers remain thin: authorize, validate, invoke actions/services, return Inertia responses/redirects.
- Inertia page resolution lives in `resources/js/app.tsx` using a typed `import.meta.glob` resolver (`page().then(m => m.default)`), with strict TypeScript page props in `resources/js/types/index.ts`.
- Household authorization is server-enforced at every boundary; `household_id`/`user_id` from the browser are never trusted as access proof.
- Multi-step state changes (invitation acceptance, responsibility updates, membership changes) run in transactions; invitation token storage is hash-only.
- Shared UI primitives live in `resources/js/components/ui/*`; layout-level navigation and flash/error states use Inertia props from `HandleInertiaRequests`.
- Design tokens and reduced-motion handling are defined in `resources/css/app.css` using Tailwind 4 `@theme`; motion is used for meaningful transitions only.

---

## 7. Verification Results (actually executed)

All commands were run on the final code state before the report commit.

| Check | Command | Result |
|---|---|---|
| Backend tests (SQLite) | `php artisan test` | **78 passed, 348 assertions** |
| Backend tests (PostgreSQL 16) | `$env:DB_CONNECTION='pgsql'; $env:DB_DATABASE='familiv_test'; php artisan test` | **78 passed, 348 assertions** |
| PHP formatting | `vendor/bin/pint --test` | **Passed** |
| TypeScript strict | `npm run typecheck` (`tsc --noEmit`) | **Passed** |
| ESLint | `npm run lint` | **Passed** |
| Production build | `npm run build` (`vite build`, Vite 8.4.6) | **Passed** — 2815 modules transformed; `public/build/manifest.json` and hashed assets generated |
| Composer audit | `composer audit` | **No vulnerabilities** (previously run on final lockfile) |
| npm audit | `npm audit --omit=dev --audit-level=high` | **0 vulnerabilities** (previously run on final lockfile) |

**PostgreSQL verification details:** `familiv_test` was created on local PostgreSQL 16; the test run migrated cleanly (15 public tables + 9 migration rows verified) and all 78 tests / 348 assertions passed.

**New closure test coverage:** `tests/Feature/PhaseThreeClosureTest.php` adds 23 tests across four groups:
- Public landing and authentication (landing render, dashboard guest redirect, login/logout, registration onboarding redirect, invitation return-after-register).
- Household onboarding and dashboard (onboarding redirect, household creation + factual dashboard, household isolation and owner-only data, pending invitation metadata without tokens).
- Membership invitations (email plain token + stored hash, non-owner restrictions, duplicate rejection, acceptance, wrong-email rejection, decline, invalid/revoked token page).
- Role restrictions and isolation (young member permissions, cross-household responsibility 404/update rejection, availability route-household scoping, Inertia cycle error, household deletion block, profile/password validation).

Existing test suites were preserved and all pass on both SQLite and PostgreSQL.

---

## 8. Known Limitations, Assumptions, and Risks

- **No manual browser/visual QA:** responsive layout, keyboard navigation, screen-reader output, and motion behavior were implemented with accessibility in mind but were not manually verified in a browser in this closure run.
- **FormRequest ordering nuance:** on responsibility/dependency routes, FormRequest validation runs before controller `authorize()`. Persistence is still blocked by policy (valid unauthorized payloads return 403; invalid payloads return 302 validation errors). No automated test currently pins this nuance.
- **Email delivery:** invitation tests assert mail content/behavior via the mail fake; real SMTP delivery was not exercised in this environment.
- **PostgreSQL test database:** `familiv_test` remains on the local PostgreSQL instance for verification and is not part of the repository.
- **Deferred modules:** Ripple Map, Plan B simulation, Smart Handover, RATA Engine, Household Pulse, and Phase 4 features remain intentionally unimplemented.
- **Secrets:** `.env` contains local PostgreSQL credentials and is ignored; no secrets are committed.

---

## 9. Next Steps

1. Perform manual browser/accessibility QA (desktop + mobile, keyboard-only, reduced motion, screen reader spot-check) on the main journey.
2. Exercise real email delivery (or a local mail catcher) for invitation acceptance end-to-end.
3. Consider moving authorization into FormRequest `authorize()` for early denial before validation, and add a regression test.
4. Obtain review/approval before merging `feat/household-core` to `main` and before starting Phase 4.

---

## 10. Commits and Git Status

**Branch:** `feat/household-core` (not merged to `main`)

| Commit | Message |
|---|---|
| `6c31d13` | `chore: align toolchain and design foundation for Phase 3 closure` |
| `3dcefc3` | `feat: complete Phase 3 household, invitation, and continuity UI closure` |
| *(this report)* | `docs: add Phase 3 closure report` (immediately following commit; verify with `git log --oneline -3`) |

Working tree after the report commit: clean (`git status` shows no tracked or untracked changes; `public/build` and local runtime artifacts remain ignored). `database.sqlite` and `.phpunit.result.cache` are no longer tracked. No merge to `main` was performed.
