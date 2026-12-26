---
name: familiv-laravel-engineering
description: Use for FamiLiv Laravel, PostgreSQL, authorization, validation, and backend logic.
---
# FamiLiv Laravel Engineering
- Follow Laravel conventions.
- Use thin controllers, Form Requests, Policies, Eloquent relations, focused Actions/Services.
- Business rules and authorization stay server-side.
- Scope every query to authenticated household membership; never trust browser-supplied owner/household IDs.
- Use migrations, explicit constraints, factories, and Pest tests.
- Use transactions for multi-record handover changes.
- Only the intended recipient can accept/reject; acceptance records actor and timestamp.
- Reject stale proposals if responsibility or availability changed materially.
- Review authentication, authorization, validation, mass assignment, CSRF, rate limits, and Inertia data leakage.
- Inspect installed versions/docs rather than guessing framework APIs.
