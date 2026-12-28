# FamiLiv — Product and System Workflows

## 1. Main journey

**Understand → Anticipate → Rebalance → Continue**

The workflow begins with household context and ends with an approved continuity plan. A simulation is advisory until a human accepts the handover.

## 2. Household onboarding

1. Authenticated user creates a household.
2. User provides a household name and timezone (or accepts a clear default).
3. Creator becomes household owner/admin.
4. Creator adds/invites members or creates member profiles according to the implemented invitation model.
5. Roles and permissions are explained.
6. Household starts with an empty state and a guided next step.

Acceptance:
- A user cannot see another household without membership.
- Duplicate membership is prevented.
- Empty states guide the user without inventing sample metrics.

## 3. Responsibility setup

A responsibility should capture, as applicable:
- title and description;
- household;
- primary owner;
- schedule/due window;
- estimated duration;
- effort level;
- planning and coordination estimate;
- priority/criticality;
- status;
- optional backup;
- dependencies.

The UI should distinguish required fields from optional estimates. Avoid forcing users to estimate every dimension before they can use the core product.

Lifecycle suggestion:
`planned → active → completed`
with additional explicit states such as `cancelled` or `skipped` only if the use cases require them.

Acceptance:
- Owner must be an eligible household member.
- Due/schedule values are validated.
- A responsibility cannot reference a member or dependency in another household.
- Edits preserve meaningful history where required.

## 4. Availability management

A member can record a time window and a broad availability state, for example:
- available;
- limited;
- unavailable.

Optional reason categories may include overtime, travel, illness, or schedule change. Detailed medical or personal information is not required.

Rules:
- Availability windows must have valid start/end values.
- Overlapping records need a deterministic resolution rule (prefer validation/normalization rather than ambiguous precedence).
- The UI should make timezone and time-window interpretation clear.
- Availability does not automatically reassign responsibilities.

## 5. Dependency management

A dependency expresses that one responsibility relies on another or that completion/availability of one affects another.

Each edge should capture:
- source responsibility;
- dependent responsibility;
- relationship type or short explanation;
- confirmation state/creator if the product supports review.

Rules:
- Both endpoints must belong to the same household.
- No self-edge.
- Prevent cycles in the MVP unless cycle semantics are explicitly designed.
- Users must understand direction: “A must happen before B” or “B is affected by A”.
- Only confirmed edges participate in Ripple Map propagation.

## 6. What Changed? / disruption flow

1. User chooses a member and unavailable time window, or records a schedule change.
2. User confirms the disruption.
3. System snapshots the relevant context for simulation.
4. System finds responsibilities owned by that member that overlap the disruption window.
5. System traverses confirmed dependencies to identify downstream impact.
6. System labels direct impact, downstream impact, and unresolved/unknown risk.
7. User inspects the Ripple Map and can correct input/context.
8. User proceeds to Plan B.

The system must not imply a responsibility is impossible merely because it has an impact edge. It should distinguish “affected” from “blocked” or “at risk”.

## 7. Ripple Map workflow

Visual states:
- Trigger: disruption source.
- Directly affected: owner/time overlap.
- Downstream affected: reachable through confirmed edges.
- At risk/uncovered: no confirmed continuity path.
- Candidate: possible recovery option, not yet approved.

Interactions:
- Selecting a node opens a detail panel with “why affected”.
- Selecting an edge explains the confirmed relationship.
- The map has a readable list/alternative representation for accessibility and small screens.
- Layout changes do not mutate domain dependencies.

## 8. Plan B simulation

1. Determine affected responsibilities.
2. Build candidate recipients from active household members.
3. Exclude current owner if unavailable for the relevant window.
4. Check candidate availability, role eligibility, time overlap, and capacity constraints.
5. Calculate contextual workload impact.
6. Rank feasible candidates and generate explanations.
7. Present alternatives and trade-offs.
8. User chooses a candidate or marks no feasible plan.
9. User initiates Smart Handover proposal.

The simulator should display:
- proposed recipient;
- affected responsibility and deadline;
- feasibility status;
- reason(s) for ranking;
- workload impact and caveats;
- unresolved constraints.

Do not promise optimality. Describe ranking as a heuristic unless a formally proven optimizer is implemented.

## 9. Smart Handover lifecycle

`draft → proposed → accepted`
`proposed → rejected`
`draft/proposed → cancelled`
`proposed → expired` (only if expiry is implemented)

Rules:
- Only an authorized current owner or permitted household coordinator can propose.
- Only the intended recipient can accept/reject.
- Acceptance must re-check recipient membership, permissions, availability, and proposal freshness.
- Ownership transfer and audit recording occur in one transaction.
- Rejection never changes ownership.
- A proposal must become stale/invalid if the underlying responsibility has materially changed.
- Do not permit two conflicting active proposals for the same responsibility unless explicitly supported.

Handover context should include:
- what needs doing;
- due time/window;
- current status;
- relevant instructions;
- dependency context;
- reason for transfer;
- proposed recipient;
- decision and timestamp.

## 10. Household Pulse

Pulse summarizes current continuity:
- Today's Flow.
- Coverage Status.
- Needs Attention.
- Family Capacity.
- Upcoming Changes.
- Family Snapshot.

Each metric must have a documented formula. A missing backup is not automatically a failure if the responsibility does not require one. Distinguish unknown from zero.

## 11. Failure and edge cases

Design explicit behavior for:
- no candidate available;
- recipient rejects;
- member leaves household;
- responsibility cancelled/completed while proposal is pending;
- overlapping disruptions;
- dependency removed after simulation;
- schedule changes after simulation;
- concurrent acceptance attempts;
- network failure during decision;
- unauthorized user opening a deep link.

The user should receive a clear next step without exposing private household data.
