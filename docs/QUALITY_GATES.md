# FamiLiv — Quality Gates

## 1. Definition of quality

A feature is ready only when its behavior is correct, authorized, explainable, understandable, responsive, and tested. A visually complete screen is not proof that the underlying mechanism works.

## 2. Competition rubric alignment

| Rubric | Evidence expected |
|---|---|
| Logic (15) | Correct workflows, explicit state transitions, explainable algorithms |
| UI (15) | Consistent design system, responsive screens, meaningful interactions |
| Performance (10) | Efficient queries, bounded graph payload, responsive interaction |
| Basic coding knowledge (10) | Clear explanation of architecture, state, data flow, and algorithms |
| Database (10) | Relational model, constraints, indexes, migrations, transactions |
| Code cleanliness (10) | Naming, modularity, linting, type safety, maintainable boundaries |
| Security (10) | Authentication, authorization, household isolation, validation, safe transitions |
| Ease of development (10) | Reproducible setup, clear README, predictable commands |
| Creativity (10) | Working Ripple Map, Plan B, Smart Handover, RATA linkage |

## 3. Product acceptance gates

### Household and membership
- User can create and access an authorized household.
- Cross-household access is denied.
- Membership roles are enforced server-side.
- Empty and unauthorized states are clear.

### Responsibilities
- Create, view, update, and complete/cancel responsibilities.
- Owner and backup belong to the same household.
- Schedule and status validation work.
- Important edits are reflected in history where required.

### Availability
- Valid time windows are enforced.
- Overlap boundaries are tested.
- Missing availability is treated as unknown, not available.
- Availability does not silently transfer ownership.

### Dependencies and Ripple Map
- Only confirmed edges are used.
- Self-edge/cycle/cross-household edge are rejected.
- Direct impact uses owner and time overlap.
- Downstream impact follows documented edge direction.
- Multiple paths do not duplicate nodes.
- UI explains why a node is affected.
- Accessible list alternative exists.

### Plan B
- Hard constraints are applied before ranking.
- Unavailable/ineligible members are excluded.
- Unknown data is disclosed.
- Ranking is deterministic and explainable.
- No-candidate state is supported.
- Stale simulations cannot be applied silently.

### Smart Handover
- Only authorized actors can propose.
- Only intended recipient can decide.
- Rejection leaves ownership unchanged.
- Acceptance updates owner and audit event atomically.
- Concurrent/stale decisions are safely rejected.
- History shows actor, decision, and timestamp.

### RATA and Pulse
- Formula, period, units, and data coverage are visible.
- Missing dimensions are not silently treated as zero.
- No moral or psychological labels.
- Pulse metrics have documented denominators and definitions.

## 4. Security gates

- Authentication required for private pages/actions.
- Policy authorization for every household-owned resource.
- Queries are scoped to authorized household membership.
- Client-supplied household/user IDs are never trusted.
- Related IDs are checked for same-household ownership.
- Form Requests validate all inputs.
- CSRF/session protections remain enabled.
- No secrets committed.
- Errors do not reveal private records or stack traces in production.
- Handover recipient and proposal state are rechecked at decision time.
- Free-text notes are treated as potentially sensitive.

## 5. Database gates

- Migrations run from a clean database.
- Foreign keys and unique constraints protect invariants.
- Indexes support household/date/status lookups.
- Transactions protect multi-step handover changes.
- Factories/seeders create coherent demo data.
- No production data is required for local setup.
- Deletion behavior is deliberate and documented.

## 6. Frontend and UX gates

- TypeScript strict checks pass.
- ESLint passes.
- Forms show validation errors.
- Loading, empty, error, success, disabled, and permission states exist.
- Keyboard navigation and visible focus work.
- Color is not the only status signal.
- Reduced motion is respected.
- Graph has an accessible text alternative.
- Mobile and desktop layouts are reviewed.
- No fake metrics, dead buttons, or misleading animations.

## 7. Performance gates

- Inspect for N+1 queries on dashboard and graph endpoints.
- Paginate activity/history.
- Bound graph node/edge payload.
- Avoid unnecessary client re-renders and expensive layout recalculation.
- Measure before adding caching.
- Test realistic demo data, not only one record.
- Record Lighthouse/Core Web Vitals observations where available; do not invent scores.

## 8. Test strategy

### Backend — Pest
- Unit tests for impact propagation, feasibility, ranking, RATA calculations, and state transitions.
- Feature tests for authorization, household isolation, validation, and workflows.
- Database tests for constraints and transaction behavior.
- Concurrency/staleness tests for handover decisions where feasible.

### Frontend
- Component tests for status states, forms, candidate explanation, and accessible alternatives.
- End-to-end tests for the core disruption-to-handover journey if tooling/time permits.
- Manual browser verification for responsive behavior and motion.

### Core end-to-end scenario
1. Create household and members.
2. Add responsibilities with owners and schedule.
3. Add confirmed dependencies.
4. Record an availability disruption.
5. Verify Ripple Map direct and downstream impact.
6. Run Plan B and inspect candidate reasons.
7. Propose handover.
8. Recipient accepts.
9. Verify ownership update and audit history.
10. Verify Pulse reflects updated coverage.

## 9. Release checklist

- [ ] Clean install documented and reproducible.
- [ ] Environment variables documented without secrets.
- [ ] Migrations and seeders run.
- [ ] Tests run; results accurately reported.
- [ ] Pint and frontend lint/type checks run.
- [ ] Core demo scenario works.
- [ ] Household isolation manually tested.
- [ ] Mobile and desktop reviewed.
- [ ] Reduced motion and keyboard focus reviewed.
- [ ] Known limitations documented.
- [ ] Demo data is clearly synthetic.
- [ ] No unverified impact/fairness claims in presentation.

## 10. Review report format

Every review should report:
- Severity: Critical / High / Medium / Low.
- File and relevant code location.
- Reproduction or scenario.
- Expected versus actual behavior.
- Risk to users/data/competition rubric.
- Recommended fix.
- Tests missing or actually run.

Do not claim tests, performance, or security verification that did not occur.
