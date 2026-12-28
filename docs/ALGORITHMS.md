# FamiLiv — Continuity Algorithms

## 1. Purpose and guardrails

This document defines explainable, deterministic MVP algorithms for Ripple Map, Plan B, and RATA. They are decision-support mechanisms, not autonomous agents and not proof of fairness.

Rules:
- Use only user-provided or household-confirmed data.
- Never invent dependencies.
- Separate feasibility from preference/ranking.
- Show why a candidate was included, excluded, or ranked.
- Preserve human choice and consent.
- Handle missing data explicitly; do not silently treat missing as zero.
- Keep algorithms deterministic for the same input snapshot.

## 2. Shared input model

A simulation snapshot should contain:
- household and timezone;
- disruption member and unavailable time window;
- relevant responsibilities and their time windows;
- current owners and backup members;
- confirmed dependency edges;
- active memberships and role eligibility;
- availability windows for affected period;
- workload estimates, if available;
- simulation timestamp and source record versions/updated timestamps.

The snapshot is used to explain the result and detect stale proposals. Do not persist unnecessary personal data.

## 3. Time overlap

Two intervals overlap when:

`A.start < B.end AND B.start < A.end`

Use half-open intervals `[start, end)` to avoid boundary ambiguity. Convert/compare timestamps consistently and display in household timezone.

A responsibility is directly impacted by a disruption if:
- its current owner is the disrupted member; and
- its scheduled interval overlaps the unavailable interval.

If a responsibility has no schedule, do not assume it overlaps. Mark it as requiring review if the owner is unavailable for an applicable period that cannot be determined.

## 4. Ripple Map — impact propagation

### Graph definition
- Node: responsibility.
- Directed edge `A → B`: B depends on A, using one documented direction everywhere.
- Only confirmed edges participate.
- MVP graph should be a directed acyclic graph (DAG). Reject cycles at dependency creation.

### Algorithm
1. Find direct impact nodes using owner + time overlap.
2. Initialize a queue with those nodes.
3. Traverse outgoing confirmed edges breadth-first.
4. Mark newly reached nodes as downstream impacted.
5. Record predecessor/path information so the UI can explain why each node is affected.
6. Deduplicate nodes reached through multiple paths.
7. Stop at a configurable safety bound and report truncation if exceeded.

Pseudocode:

```text
queue = directImpactNodes
visited = set(directImpactNodes)
while queue not empty:
    current = queue.pop_front()
    for dependent in confirmedOutgoing(current):
        if dependent not in visited:
            visited.add(dependent)
            impactReason[dependent] = current
            queue.push_back(dependent)
```

### Output labels
- `direct`: owner/time overlap.
- `downstream`: reachable through a confirmed dependency.
- `at_risk`: impacted and no confirmed continuity/backup path.
- `unknown`: data is insufficient to determine timing or consequence.
- `candidate`: proposed recovery option, never an approved assignment.

Impact is not the same as impossibility. UI copy must say “potentially affected” where the dependency only indicates risk.

### Complexity
For a relevant subgraph with V nodes and E edges, BFS is `O(V + E)`.

## 5. Plan B — feasibility before ranking

### Candidate generation
For each impacted responsibility:
1. Start with active household members.
2. Exclude the current owner if unavailable for the required time.
3. Exclude members not eligible under household permissions.
4. Exclude candidates with explicit unavailable overlap.
5. Check schedule overlap and known commitments where data exists.
6. Respect responsibility-specific constraints, if explicitly recorded.
7. Preserve “unknown” when availability data is missing; do not label unknown as available.

A candidate is:
- `feasible` when all required constraints are satisfied;
- `conditional` when a key fact is unknown and confirmation is required;
- `infeasible` when a hard constraint is violated.

Only feasible candidates should be ranked as ready options. Conditional candidates may be shown separately with a confirmation requirement.

### Capacity model
A simple MVP capacity check may use available time in the relevant window minus already committed estimated task duration. This is approximate. If duration estimates are missing, mark capacity as unknown rather than assuming zero load.

Do not count the same overlapping commitment twice. Define whether recurring events are expanded into occurrences before capacity calculation.

## 6. Candidate ranking — transparent heuristic

Use a configurable weighted score only after feasibility filtering. Example dimensions:
- `availability_fit`: how well the candidate's available window covers the responsibility.
- `capacity_fit`: estimated remaining time/capacity.
- `workload_balance`: whether assigning this task would worsen an already high estimated burden.
- `continuity_fit`: whether the candidate is already involved in related responsibilities and can preserve context, where this is known.
- `preference_fit`: explicit member preference/eligibility, only if captured.

Normalize each known dimension to `[0, 1]`. Example:

`score = 0.30 * availability_fit + 0.25 * capacity_fit + 0.20 * workload_balance + 0.15 * continuity_fit + 0.10 * preference_fit`

This is an initial heuristic, not a scientifically validated fairness formula. Weights must be configurable and documented. If a dimension is missing, do not silently assign it a perfect score. Either renormalize across known dimensions and show coverage, or mark the candidate conditional. Choose one implementation rule and test it consistently.

### Explanation output
For every candidate, return structured reasons such as:
- “Available during the required window.”
- “Estimated remaining capacity is sufficient.”
- “This option adds less estimated workload than the next-ranked option.”
- “Availability is unknown; confirmation is required.”

Also return caveats:
- estimated duration missing;
- availability not recorded;
- workload dimensions incomplete;
- schedule may have changed since simulation.

Never display a bare opaque score as the only explanation.

## 7. RATA Engine — workload dimensions

RATA stands for Adaptive Household Responsibility Balancing.

### Dimensions
- **Time Load:** estimated duration required.
- **Effort Load:** physical effort or task complexity.
- **Planning Load:** remembering, preparing, and anticipating.
- **Coordination Load:** arranging people, timing, and dependencies.
- **Availability:** time/capacity constraints relevant to the period.

### MVP representation
Keep raw values and units visible:
- time: estimated minutes per occurrence;
- effort: small ordinal scale with a written definition;
- planning: ordinal scale with a written definition;
- coordination: ordinal scale with a written definition;
- availability: available minutes or a categorical time-window fit.

Do not combine incomparable units without normalization and disclosure.

### Optional normalized workload index
If an aggregate is needed for an experimental prototype:
1. Normalize each dimension to a documented `[0,1]` range within a defined period.
2. Show which dimensions have data.
3. Use explicit weights, e.g. time 0.30, effort 0.20, planning 0.20, coordination 0.15, availability pressure 0.15.
4. Calculate only when minimum data coverage is met.
5. Label result “estimated workload indicator”, not “fairness score”.

Weights are provisional design choices and must be reviewed with users. Do not compare households or make moral judgments from this index.

### Fairness interpretation
- Equal task count is not equal burden.
- Equal estimated workload is not necessarily fair due to preferences, ability, paid work, care needs, and changing circumstances.
- Show trends and discussion prompts, not rankings of “best” or “worst” family members.
- Availability is a constraint, not a contribution score.

## 8. Household Pulse calculations

Define metrics precisely:
- **Coverage Rate:** important active responsibilities with a confirmed current owner and a valid continuity path, divided by all important active responsibilities in the selected period.
- **Needs Attention:** count of responsibilities that are overdue, uncovered, directly/downstream at risk, or have unresolved handover decisions. Avoid double-counting in the displayed count.
- **Family Capacity:** known available time and estimated commitments per member for the selected window. Show unknown data.
- **Upcoming Changes:** recorded availability changes that overlap or may overlap responsibility windows.
- **Family Snapshot:** completed/remaining/at-risk counts for a defined period.

Do not fabricate a “readiness score” unless its formula is explicit and validated.

## 9. Staleness and recomputation

A simulation becomes stale if relevant inputs change, including:
- responsibility owner, schedule, status, or dependency;
- confirmed dependency edge added/removed;
- candidate membership/eligibility changes;
- relevant availability changes;
- material workload/capacity inputs.

Store a snapshot/version fingerprint or compare relevant updated timestamps before proposing and again before accepting. If stale, require re-simulation or explicit review. Never apply an outdated recommendation silently.

## 10. Test cases

Minimum tests:
- direct impact with overlapping interval;
- no impact at exact non-overlapping boundary;
- downstream propagation across multiple levels;
- multiple paths do not duplicate nodes;
- unconfirmed edge is ignored;
- cycle is rejected;
- unavailable candidate excluded;
- unknown availability is conditional, not feasible by assumption;
- insufficient capacity excluded or conditional according to defined rule;
- deterministic tie-breaking;
- missing workload dimensions disclosed;
- stale simulation cannot be accepted;
- empty candidate set produces an honest no-plan state.
