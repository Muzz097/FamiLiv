# FamiLiv — Design System

## 1. Design direction

**Direction:** Editorial Contemporary  
**Experience qualities:** warm, composed, intelligent, human, trustworthy, clear.

The interface should feel like a considered family coordination product, not a generic SaaS admin template. Visual sophistication comes from hierarchy, typography, spacing, meaningful information design, and purposeful motion—not decorative effects.

## 2. Brand palette

| Token | Value | Intended use |
|---|---|---|
| Midnight Blue | `#102B46` | Primary text, deep surfaces, navigation |
| Editorial Blue | `#3478D4` | Primary action, selected state, links |
| Forest Green | `#16785F` | Confirmed/healthy/continuity states |
| Mint | `#BDE8D5` | Soft supporting surfaces |
| Paper White | `#F4F2EB` | Warm canvas/background |
| Warm Orange | `#E8A16C` | Attention, caution, highlight |

Define semantic tokens in code rather than scattering raw hex values. Add neutral, border, muted, destructive, focus, and surface tokens with accessible contrast. Do not assume the brand palette alone covers all semantic states.

## 3. Typography

- **Fraunces:** editorial display headlines and selected brand moments.
- **Manrope:** interface, body, labels, navigation, forms.
- **JetBrains Mono:** technical identifiers, timestamps, compact numeric/data labels only.

Use a restrained type scale. Body text must remain highly readable. Do not use display typography for dense data tables or form labels.

## 4. Layout and spacing

- Use a consistent spacing scale based on 4px increments.
- Establish clear content widths and responsive breakpoints.
- Prefer generous whitespace around key decisions, but keep operational information scannable.
- Dashboard hierarchy should prioritize attention and coverage, not decorative KPI cards.
- On mobile, convert complex multi-column layouts into a clear vertical sequence.
- Avoid horizontal scrolling for primary workflows.

## 5. Component principles

Build or customize shadcn/ui primitives for:
- buttons and icon buttons;
- form fields and validation;
- cards and panels;
- dialogs and confirmation flows;
- tabs and segmented controls;
- badges/status labels;
- menus/popovers;
- toasts/alerts;
- tables/lists;
- empty/loading/error states.

Components must have visible focus, disabled, loading, error, and success states. Status must not rely on color alone; pair color with text/icon/shape.

## 6. Product-specific visual language

### Household Pulse
Use a calm overview with:
- Today's Flow as the primary timeline/list;
- Coverage Status as a clear operational summary;
- Needs Attention as a focused action queue;
- Family Capacity as contextual information;
- upcoming changes as time-based events.

Avoid vanity metrics and unsupported readiness scores.

### Ripple Map
- Use clear node types for trigger, direct impact, downstream impact, risk/unknown, and candidate.
- Use consistent edge direction and a visible legend.
- Provide selected-node details and “why affected” explanations.
- Keep graph layout visually stable when possible.
- Provide an accessible list/outline alternative.
- Never encode domain changes through drag-and-drop graph positioning.

### Plan B Simulator
- Present alternatives side by side with clear trade-offs.
- Distinguish feasible, conditional, and infeasible.
- Explain each ranking with human-readable reasons.
- Make “no feasible alternative” a first-class state.
- Do not use a single unexplained score to decide for the family.

### Smart Handover
- Make current owner, proposed recipient, task context, due window, and decision status unmistakable.
- Acceptance and rejection must be deliberate actions.
- Confirm irreversible/important changes.
- Show history and the result of the decision.

### RATA
- Show dimensions separately before any aggregate.
- Explain estimates and missing data.
- Avoid leaderboards, shame language, or competitive family rankings.

## 7. Motion principles

Use Motion for React only when motion communicates state, sequence, hierarchy, or cause/effect.

Good uses:
- Ripple propagation from trigger to affected nodes.
- Candidate comparison entering after simulation.
- Handover state transition from proposed to accepted/rejected.
- Subtle panel transitions and feedback after a confirmed action.

Avoid:
- constant floating/bouncing;
- decorative background blobs;
- long blocking transitions;
- animation that hides important information;
- motion that implies a recommendation has been approved before a human accepts it.

Use transform/opacity where possible. Respect `prefers-reduced-motion`; provide a static equivalent. Keep interaction response immediate and avoid animating large amounts of data unnecessarily.

## 8. Interaction and accessibility

- All primary actions are keyboard accessible.
- Focus order follows visual and task order.
- Inputs have persistent labels and clear validation.
- Status messages are announced appropriately.
- Do not rely on color alone.
- Maintain readable contrast and scalable text.
- Graph content has a text/list alternative.
- Touch targets are comfortable on mobile.
- Destructive or ownership-changing actions require clear confirmation.
- Empty states explain what to do next.
- Error states explain recovery without exposing internals.

## 9. Responsive behavior

Design and verify:
- small mobile;
- large mobile;
- tablet;
- desktop.

On small screens:
- Ripple Map may switch to a vertical dependency list or simplified graph.
- Plan B alternatives should stack.
- Handover details should prioritize decision-critical context.
- Navigation should remain discoverable.
- Avoid dense multi-column tables.

## 10. Content and tone

Use calm, respectful, plain language. Prefer:
- “Needs attention” over “Failed”.
- “No confirmed backup” over “Unprepared family”.
- “Estimated workload” over “Fairness score”.
- “Potentially affected” over “Will fail”.
- “Propose handover” over “Reassign now”.

Avoid blame, guilt, assumptions about gender roles, and claims that one family member contributes more unless the data and context support a careful statement.

## 11. Visual QA checklist

- Consistent typography and spacing.
- Clear page hierarchy and primary action.
- No generic placeholder charts or fake metrics.
- Loading, empty, error, success, disabled, and permission states.
- Keyboard/focus/contrast checks.
- Mobile and desktop layouts.
- Reduced-motion behavior.
- Graph legend and accessible alternative.
- No animation that misrepresents system state.
