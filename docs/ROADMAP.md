# FamiLiv — Delivery Roadmap

## 1. Delivery objective

Build a working competition prototype that demonstrates the Household Continuity Engine end-to-end. The target schedule is four focused development days. Scope must be reduced before the continuity workflow is compromised.

## 2. Priority tiers

### Critical
- Authentication.
- Household and membership.
- Responsibility management.
- Availability.
- Explicit dependencies.
- Ripple Map.
- Plan B simulation.
- Smart Handover with consent and history.

### High
- Household Pulse.
- Basic RATA workload insights.
- Responsive polish, accessibility, security/performance review.

### Deferred
- Full RATA optimization.
- Playbooks and reflection.
- PWA/offline.
- Voice, Home Display, Circle.
- AI assistant or predictive automation.

## 3. Four-day plan

### Day 1 — Foundation and design
- Verify Laravel 13 + React 19 + Inertia 3 + PostgreSQL environment.
- Authentication baseline.
- Database connection and migrations.
- Household onboarding skeleton.
- Design tokens, typography, layout shell, responsive navigation.
- Core reusable form and status components.

**Exit criteria:** app boots reliably; user can authenticate; visual foundation is recognizable as FamiLiv; database setup is reproducible.

### Day 2 — Core household system
- Household and membership.
- Responsibility CRUD and assignment.
- Availability management.
- Dependency CRUD and validation.
- Household isolation and authorization.
- Factories/seeders for realistic demo household.

**Exit criteria:** users can model a household with members, responsibilities, availability, and confirmed dependencies; unauthorized cross-household access is blocked.

### Day 3 — Signature innovation
- Ripple impact propagation service and tests.
- Ripple Map visualization with explanation panel.
- Plan B candidate feasibility.
- Explainable ranking.
- Smart Handover proposal and recipient decision.
- Transactional ownership update and audit history.

**Exit criteria:** full disruption → impact → alternative → recipient acceptance flow works. No automatic ownership transfer.

### Day 4 — Competition readiness
- Household Pulse.
- Basic RATA dimensions/indicators.
- Responsive refinement and purposeful motion.
- Accessibility, security, query/performance review.
- End-to-end demo scenario and synthetic seed data.
- README/setup documentation and presentation narrative.

**Exit criteria:** demo is repeatable, core tests pass, limitations are known, and no unsupported claims are made.

## 4. Suggested implementation sequence

1. Schema and authorization boundaries.
2. Household and membership.
3. Responsibility and availability.
4. Dependency model and validation.
5. Ripple service with unit tests before graph UI.
6. Plan B service with deterministic fixtures.
7. Handover state machine and transaction tests.
8. UI integration.
9. Pulse and RATA summary.
10. Polish and demo.

Do not build graph animation before impact propagation is correct.

## 5. Scope-control rules

- If behind schedule, reduce decorative animation before reducing correctness.
- If Plan B is too broad, support one clear disruption window and one responsibility at a time.
- If RATA is incomplete, show separate transparent dimensions rather than an unvalidated aggregate score.
- If recurring schedules threaten delivery, use one-off scheduled responsibilities for the competition MVP.
- If invitations are complex, use a controlled demo membership setup while documenting the limitation.
- Never fake a successful handover or simulated impact for presentation.

## 6. Demo scenario

Create a synthetic household with:
- three members with distinct availability windows;
- several responsibilities with different durations and priorities;
- a confirmed dependency chain such as school pickup → extracurricular attendance;
- one member who becomes unavailable during a scheduled responsibility.

Demonstrate:
1. Household Pulse identifies a commitment without backup.
2. User reports a disruption.
3. Ripple Map shows direct and downstream impacts with explanation.
4. Plan B excludes unavailable candidates and ranks remaining feasible candidates.
5. User proposes a handover.
6. Recipient accepts.
7. Ownership and audit history update.
8. Pulse reflects the new coverage state.

The demo must use clearly labeled synthetic data and must not imply that the scenario is a real household.

## 7. Post-prototype roadmap

- Validate with 5–10 households in an exploratory study.
- Improve RATA definitions using user feedback.
- Add recurring responsibilities and more nuanced dependencies.
- Add Family Playbooks and Weekly Reflection.
- Evaluate PWA/offline needs.
- Explore Voice, Home Display, and Circle only after privacy and consent models are defined.
- Consider predictive intelligence only with sufficient data, evaluation, and explainability.
