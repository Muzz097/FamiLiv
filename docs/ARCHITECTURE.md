# FamiLiv — Application Architecture

## 1. Architecture decision

Use a **Laravel modular monolith** with React pages delivered through Inertia.

| Concern | Technology | Responsibility |
|---|---|---|
| Server application | Laravel 13 / PHP | Domain rules, auth, validation, orchestration, persistence |
| UI | React 19 / TypeScript | Rendering, interaction, local presentation state |
| Server/UI bridge | Inertia 3 | Page props, navigation, form submissions |
| Database | PostgreSQL | Relational source of truth, constraints, transactions |
| Styling | Tailwind CSS 4 | Responsive visual system |
| Components | shadcn/ui | Accessible primitives customized to FamiLiv |
| Motion | Motion for React | Purposeful state transitions |
| Graph | React Flow | Ripple Map visualization |
| Charts | Recharts | Workload/coverage visual summaries |
| Tests | Pest + frontend test tooling | Behavioral and regression confidence |

Do not add a separate Node API or Supabase. The application remains one deployable Laravel codebase unless a documented decision changes this.

## 2. High-level request flow

1. Browser sends request to Laravel route.
2. Middleware authenticates the user and establishes session/security context.
3. Controller authorizes and validates input.
4. Application Action coordinates the use case.
5. Domain service performs business logic.
6. Eloquent repositories/models persist or query data in PostgreSQL.
7. Laravel returns an Inertia page/redirect with only authorized props.
8. React renders the page and collects the next user intent.

React Flow and charts are presentation layers. They must not become authoritative stores of domain relationships or scoring rules.

## 3. Suggested code organization

Adapt to the actual Laravel starter structure; do not create duplicate layers solely to match this example.

```text
app/
  Actions/
    Household/
    Responsibility/
    Availability/
    Ripple/
    Recovery/
    Handover/
  Enums/
  Http/
    Controllers/
    Requests/
  Models/
  Policies/
  Services/
    Ripple/
    Recovery/
    Workload/
  Support/
resources/
  js/
    components/
    features/
      household/
      responsibilities/
      availability/
      ripple-map/
      plan-b/
      handover/
      household-pulse/
    layouts/
    pages/
    types/
    lib/
database/
  migrations/
  factories/
  seeders/
tests/
  Feature/
  Unit/
```

Use Laravel-native conventions first. Introduce a dedicated Domain directory only if the domain complexity warrants it and the team applies it consistently.

## 4. Bounded feature responsibilities

- **Household:** household lifecycle, membership, roles, invitations if included.
- **Responsibility:** task definition, owner, schedule, priority, lifecycle.
- **Availability:** member time windows and availability status.
- **Dependency:** explicit directed relationships between responsibilities.
- **Ripple:** impact analysis over confirmed dependencies; read/compute only.
- **Recovery:** candidate generation, feasibility checks, ranking, explanations.
- **Handover:** proposal lifecycle, recipient decision, ownership transfer, audit.
- **Pulse:** read model/aggregations for coverage and attention indicators.
- **RATA:** workload dimension calculations and summaries.

Avoid circular dependencies between feature modules. Shared domain types should be small and explicit.

## 5. Backend patterns

### Controllers
Controllers should:
- receive HTTP requests;
- invoke authorization;
- use Form Requests for validation;
- call one application action/use case;
- return Inertia responses or redirects.

Controllers should not contain graph traversal, workload scoring, or multi-step handover logic.

### Actions and services
Use Actions for user-facing use cases, e.g. `CreateResponsibility`, `SimulateRecovery`, `ProposeHandover`, `DecideHandover`. Services encapsulate reusable domain calculations such as impact propagation and candidate ranking.

### Policies
Policies enforce access to household, member, responsibility, availability, dependency, and handover records. Query scoping is not a substitute for policy checks, and policy checks are not a substitute for scoped queries.

### Transactions
Use database transactions for:
- accepting a handover and changing the owner;
- recording the decision and audit event;
- preventing double acceptance or stale proposal application;
- multi-record changes that must succeed or fail together.

Use row locks or conditional updates where concurrent requests can race.

## 6. Frontend architecture

- Page components represent Inertia routes.
- Feature components encapsulate domain-specific UI.
- Shared UI components are visual primitives, not places for business policy.
- Define TypeScript types for page props, statuses, and action payloads.
- Keep server-derived state authoritative.
- Use local state for transient UI such as selected graph node, open panel, or unsaved form input.
- Do not calculate final eligibility or ownership transitions only in the browser.
- Keep graph layout state separate from dependency data.

### Inertia props
Send only the fields needed by the page. Never serialize entire models or unrelated household records. Use explicit resource/DTO-style transformations where useful.

## 7. Database architecture

PostgreSQL is the source of truth. Use:
- foreign keys for referential integrity;
- indexes for household-scoped lookups and time-window queries;
- unique constraints for membership and active proposal invariants where appropriate;
- check constraints for valid ranges/values when practical;
- transactions for state transitions;
- explicit timezone handling.

All household-owned data must be traceable to a household boundary. Every query must verify the authenticated user is a member with the required permission.

## 8. Events and audit history

For important state changes, record a domain event/audit entry with:
- household;
- subject type and identifier;
- event type;
- actor;
- timestamp;
- minimal structured before/after or decision metadata.

Do not store unnecessary sensitive narrative in audit logs. The first implementation may use a relational audit table rather than introducing queues/event sourcing.

## 9. Performance strategy

- Eager-load only relationships required by a page.
- Paginate growing activity/history lists.
- Index household ID + commonly filtered status/date columns.
- Limit graph payload to the relevant dependency subgraph.
- Avoid recomputing large graph traversals on every render if the graph grows; measure first.
- Do not introduce caching until correctness and invalidation rules are understood.
- Use database query logging/profiling during development to find N+1 queries.

## 10. Security boundaries

- Authentication identifies the user; household membership authorizes the household context.
- Ignore client claims of ownership or role.
- Verify every related record belongs to the same authorized household.
- Prevent IDOR through policies and scoped route model binding/querying.
- Validate all graph edge endpoints belong to the same household.
- Re-check proposal state and recipient identity at decision time.
- Never let a stale or rejected proposal transfer ownership.

## 11. Architecture decision record template

For significant changes, add a short note under `docs/decisions/`:
- Context/problem.
- Decision.
- Alternatives considered.
- Consequences/trade-offs.
- Date and approver.

Do not silently change the locked stack or product invariants.
