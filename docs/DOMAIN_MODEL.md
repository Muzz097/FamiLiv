# FamiLiv — Domain Model

## 1. Modeling principles

- Household is the primary data isolation boundary.
- A responsibility is a commitment, not merely a checkbox.
- Availability is time-bounded context, not a permanent judgment about a person.
- Dependencies are explicit directed relationships confirmed by household members.
- A recovery recommendation is not an assignment.
- Handover acceptance is the only event that transfers ownership in the MVP.
- Preserve enough history to explain how the current state was reached.

Names below are conceptual. Adapt naming to the existing Laravel schema and conventions; do not duplicate entities if equivalent models already exist.

## 2. Core entities

### User
Represents an authenticated account.
- id
- name
- email and authentication fields
- timestamps

A user may belong to multiple households.

### Household
Represents a shared household space.
- id
- name
- timezone
- created_by
- timestamps

### HouseholdMembership
Associates a user with a household.
- id
- household_id
- user_id
- role (`owner`, `admin`, `member`, or a smaller approved set)
- status (`active`, `invited`, `removed`, if invitations are implemented)
- joined_at / timestamps

Invariant: one active membership per user per household.

### Responsibility
A household commitment.
- id
- household_id
- title
- description (nullable)
- owner_membership_id
- backup_membership_id (nullable)
- scheduled_start_at / due_at (nullable as appropriate)
- estimated_duration_minutes (nullable)
- effort_level (nullable)
- planning_load (nullable)
- coordination_load (nullable)
- priority/criticality
- status
- created_by
- timestamps

Keep the first version small. Do not add every possible scoring field if the UI cannot explain or users cannot reasonably supply it.

### Availability
A member's availability for a bounded time window.
- id
- household_id
- membership_id
- starts_at
- ends_at
- status (`available`, `limited`, `unavailable`)
- reason_category (nullable, broad category only)
- note (optional, minimal)
- created_by
- timestamps

Invariant: `ends_at > starts_at`. Define overlap behavior explicitly.

### ResponsibilityDependency
A directed relationship between two responsibilities.
- id
- household_id
- source_responsibility_id
- dependent_responsibility_id
- relation_type (if multiple semantics are supported)
- explanation
- confirmed_by
- confirmed_at
- timestamps

Invariant: endpoints belong to the same household; no self-edge; no cycle in the initial DAG model.

### Handover
A proposed transfer of responsibility.
- id
- household_id
- responsibility_id
- from_membership_id
- to_membership_id
- proposed_by
- status (`draft`, `proposed`, `accepted`, `rejected`, `cancelled`, optionally `expired`)
- reason
- context_snapshot (structured, minimal)
- proposed_at
- decided_at
- timestamps

Invariant: recipient must be an active eligible member at decision time.

### ResponsibilityEvent / AuditEvent
Records meaningful changes.
- id
- household_id
- subject_type / subject_id
- event_type
- actor_membership_id (nullable for system event)
- metadata (structured and minimal)
- occurred_at

Use a polymorphic subject only if it remains maintainable; otherwise use explicit event tables.

## 3. Relationships

- User has many HouseholdMemberships.
- Household has many HouseholdMemberships.
- Household has many Responsibilities.
- Household has many Availabilities.
- Responsibility belongs to one Household and one current owner membership.
- Responsibility may have one backup membership.
- Responsibility has outgoing and incoming dependencies.
- Responsibility may have many Handovers.
- Handover belongs to one Responsibility and two household memberships.
- Household has many audit events.

All cross-entity references must be validated against the same household.

## 4. Suggested database constraints and indexes

- Unique `(household_id, user_id)` on membership, adjusted if historical membership rows are retained.
- Index membership `(user_id, status)` and `(household_id, status)`.
- Index responsibilities `(household_id, status)` and `(household_id, due_at)`.
- Index availability `(household_id, membership_id, starts_at, ends_at)`.
- Unique dependency `(source_responsibility_id, dependent_responsibility_id)`.
- Check dependency endpoints differ.
- Index handovers `(household_id, status, proposed_at)` and `(responsibility_id, status)`.
- Index audit `(household_id, occurred_at)`.

Use composite foreign keys or application-level validation plus robust database constraints to prevent cross-household references. Prefer database-enforced integrity where practical.

## 5. Domain invariants

1. Every household-owned record belongs to exactly one household.
2. An owner/backup/recipient membership must belong to that same household.
3. Only active members can own or receive a responsibility.
4. Only confirmed dependencies affect impact propagation.
5. Dependency direction has one consistent meaning throughout UI and code.
6. A responsibility cannot be transferred by a rejected/cancelled/stale handover.
7. Only the intended recipient can accept/reject a proposed handover.
8. Handover acceptance and ownership update are atomic.
9. A proposal is invalidated when material source state changes.
10. Workload metrics are estimates and must retain their meaning/units.

## 6. State machines

### Responsibility
Initial MVP:
- `planned`
- `active`
- `completed`
- `cancelled`

Transitions should be explicit and authorized. A completed/cancelled responsibility cannot be handed over without a deliberate reopen flow.

### Handover
- `draft → proposed`
- `proposed → accepted`
- `proposed → rejected`
- `draft → cancelled`
- `proposed → cancelled`
- optionally `proposed → expired`

No transition from `rejected` to `accepted`. A new proposal is created if the user wants to try another recipient.

## 7. Data classification

- **Operational:** responsibility title, schedule, status, assignment.
- **Coordination:** availability window, broad reason category, handover note.
- **Sensitive by context:** free-text notes may contain personal details. Minimize, restrict access, and avoid using them in analytics.
- **Derived:** impact labels, candidate ranks, workload summaries. Recomputable and explainable; do not treat as immutable facts.

## 8. Open modeling decisions

Document before implementation if needed:
- Invitation flow versus admin-created member profiles.
- Whether a household can have multiple owners/admins.
- Recurring responsibilities and occurrence generation.
- Dependency relation semantics beyond “must happen before”.
- Whether backups are reserved capacity or merely suggested alternatives.
- Retention/deletion policy for removed members and audit history.
