# FamiLiv Core Intelligence Pack

This package is a **draft to copy into the FamiLiv repository**. It does not modify GitHub.

## Files
- `AGENTS.md` — agent rules and locked stack.
- `docs/PRODUCT_BRIEF.md` — product source of truth.
- `docs/ARCHITECTURE.md` — technical architecture.
- `docs/WORKFLOW.md` — user/system workflows.
- `docs/DOMAIN_MODEL.md` — entities, invariants, lifecycle.
- `docs/ALGORITHMS.md` — Ripple, Plan B, RATA and Pulse definitions.
- `docs/DESIGN_SYSTEM.md` — visual and interaction principles.
- `docs/QUALITY_GATES.md` — acceptance, testing and release gates.
- `docs/ROADMAP.md` — four-day delivery plan.
- `docs/DECISIONS.md` — locked decisions and future decision log.

## Existing repository files
Keep `docs/AGENT_SETUP.md` and the existing skill files. The audit found these skill docs already contain FamiLiv-specific guidance:
- `product-thinking`
- `laravel-engineering`
- `react-interface`
- `quality-review`

The generic design/brand/UI skills can remain available, but they are not the product source of truth. Resolve any conflict in favor of `AGENTS.md` and the relevant `docs/*.md` specification.

## Suggested next step
Review the domain decisions in `DOMAIN_MODEL.md` and `ALGORITHMS.md` before scaffolding implementation, especially invitation/member modeling, recurring responsibilities, dependency semantics, and candidate ranking weights.
