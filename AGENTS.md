# FamiLiv — Shared Agent Instructions

Read this file before every task. It is the single source of truth for all AI coding agents.

## Product
FamiLiv helps households coordinate responsibilities and recover when a member becomes unavailable. Core workflow: responsibilities + availability → dependency impact (Ripple Map) → explainable recovery options (Plan B) → recipient-approved Smart Handover.

It is not merely a chores checklist, calendar, chat app, or chatbot.

## Locked stack
- Laravel 13 + PHP
- React 19 + TypeScript
- Inertia 3
- PostgreSQL
- Tailwind CSS 4 + shadcn/ui
- Motion for React
- React Flow (`@xyflow/react`) when dependency mapping is implemented
- Pest, Laravel Pint, ESLint, TypeScript strict mode

Do not introduce another framework, database, or infrastructure dependency without explaining why and asking the owner.

## Product principles
1. Human approval is required before a handover is confirmed.
2. Explain why each recovery option is suggested.
3. Fairness is contextual; equal task counts do not mean equal burden.
4. Minimize personal data and isolate each household's records.
5. Separate facts, assumptions, hypotheses, and future ideas.
6. Never claim global novelty, impact, or performance without evidence.
7. Do not call deterministic rules AI.

## MVP order
1. Household setup and membership
2. Responsibility CRUD and scheduling
3. Member availability
4. Responsibility dependencies
5. Ripple Map impact analysis
6. Plan B recovery suggestions
7. Consent-based Smart Handover and event history

Later: RATA insights, Household Pulse, Playbooks, Agreement/Decision Memory, Weekly Reflection, PWA enhancements.

## Visual identity
Editorial Contemporary: distinctive, human, premium.
- Midnight Blue `#102B46`
- Editorial Blue `#3478D4`
- Forest Green `#16785F`
- Mint `#BDE8D5`
- Paper White `#F4F2EB`
- Warm Orange `#E8A16C`

Use semantic, contrast-safe tokens. Avoid generic SaaS dashboards, gradient-heavy hero sections, glassmorphism, decorative blobs, fake metrics, emoji icons, and purposeless animation. Respect reduced-motion settings. Desktop and mobile are first-class.

UI UX Pro Max is a design assistant, not the authority on FamiLiv's brand. Apply its UX/accessibility guidance while preserving the product's locked visual direction.

## Engineering rules
- Modular monolith. Laravel owns business rules, validation, authorization, and persistence.
- Thin controllers; use Form Requests, Policies, Eloquent relationships, focused Actions/Services.
- Use migrations, explicit constraints, and transactions for multi-record state changes.
- Keep React components typed; avoid `any`.
- Keep business logic out of React.
- Never trust household/user IDs supplied by the browser.
- Add/update tests for meaningful behavior.
- Handle loading, empty, error, success, and permission-denied states.
- Explain decisions in beginner-friendly language.

## Multi-agent protocol
Before editing:
1. Inspect repository tree, git status, and relevant files.
2. Read this file and the relevant skill in `.agents/skills/`.
3. State intended files and acceptance criteria.
4. Check for conflicting agent work.

After editing:
1. Summarize files changed and rationale.
2. List commands actually run and exact results.
3. List tests not run and why.
4. Identify assumptions, risks, and follow-up work.

One task = one bounded change set. Do not perform unrelated refactors. Ask before destructive commands, dependency upgrades, database resets, deployment, or broad rewrites. Never claim a test passed unless it was actually run.

## Skills index
- Product planning: `.agents/skills/product-thinking/SKILL.md`
- Laravel/backend/database: `.agents/skills/laravel-engineering/SKILL.md`
- React/UI/accessibility: `.agents/skills/react-interface/SKILL.md`
- Code review: `.agents/skills/quality-review/SKILL.md`
- UI UX Pro Max: `.agents/skills/ui-ux-pro-max/` (installed separately using its official CLI)

Agents that do not automatically discover `.agents/skills/` must open the relevant skill file explicitly. Do not create duplicate skill directories.
