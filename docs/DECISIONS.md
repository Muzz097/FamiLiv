# FamiLiv — Product and Technical Decisions

This file records decisions that affect product scope or architecture. Add a dated entry when a decision changes.

## Locked decisions

### D-001 — Product positioning
**Decision:** FamiLiv is a Family Resilience & Shared Responsibility Platform, not a generic household task manager.  
**Rationale:** Its distinctive value is continuity under disruption.  
**Consequence:** Features must support Understand → Anticipate → Rebalance → Continue.

### D-002 — Core innovation
**Decision:** Household Continuity Engine is the central product mechanism.  
**Rationale:** It connects impact analysis, recovery alternatives, and consent-based handover.  
**Consequence:** Ripple Map, Plan B, and Smart Handover are integrated workflows, not isolated demos.

### D-003 — Technology stack
**Decision:** Laravel 13 + PHP, React 19 + TypeScript, Inertia 3, PostgreSQL, Tailwind CSS 4.  
**Supporting UI tools:** shadcn/ui, Motion for React, React Flow, Recharts, Pest.  
**Rationale:** Laravel owns business logic/security/persistence; React supports rich interactions; Inertia keeps the application integrated.  
**Consequence:** Do not substitute Supabase or introduce a separate Node backend.

### D-004 — Human approval
**Decision:** Recommendations never transfer responsibility automatically.  
**Rationale:** Household coordination requires consent and context.  
**Consequence:** Only accepted Smart Handover proposals update ownership.

### D-005 — Explainable deterministic intelligence
**Decision:** MVP uses explicit algorithms and heuristics; do not label them AI.  
**Rationale:** Results must be inspectable and defensible to users and judges.  
**Consequence:** Show inputs, constraints, reasons, missing data, and limitations.

### D-006 — Dependency integrity
**Decision:** Ripple Map traverses only dependencies explicitly created or confirmed by the household.  
**Rationale:** The system must not invent causal relationships.  
**Consequence:** Dependency direction, cycle rules, and confirmation status are domain-level invariants.

### D-007 — Fairness interpretation
**Decision:** Workload estimates support discussion; they are not objective fairness or psychological scores.  
**Rationale:** Equal task counts and even numerical scores do not capture all household circumstances.  
**Consequence:** RATA must show dimensions, units, missing data, and caveats.

## Decision template

### D-XXX — Short title
- **Date:**
- **Status:** Proposed / Accepted / Superseded
- **Context:**
- **Decision:**
- **Alternatives:**
- **Consequences:**
- **Approver:**
