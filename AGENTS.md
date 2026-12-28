# FamiLiv — Agent Operating Instructions

> **Product:** FamiLiv — Family Resilience & Shared Responsibility Platform  
> **Positioning:** Beyond Household Management. Towards Household Resilience.  
> **Product promise:** Saat rencana berubah, rumah tetap berjalan.  
> **Core innovation:** Household Continuity Engine  
> **Primary workflow:** Understand → Anticipate → Rebalance → Continue

## 1. Mission

FamiLiv membantu keluarga mengelola, membagi, dan menjaga kesinambungan tanggung jawab rumah tangga ketika kondisi atau ketersediaan anggota berubah. FamiLiv bukan sekadar aplikasi daftar tugas, kalender, atau pembagian pekerjaan berdasarkan jumlah tugas.

Sistem harus membantu keluarga menjawab:
1. Tanggung jawab apa yang ada dan siapa pemiliknya?
2. Tanggung jawab mana yang terdampak ketika seseorang tidak tersedia?
3. Apa konsekuensi langsung dan lanjutan dari perubahan tersebut?
4. Siapa yang memiliki kapasitas untuk membantu?
5. Alternatif apa yang layak, dan mengapa?
6. Bagaimana tanggung jawab dialihkan dengan persetujuan serta konteks yang utuh?

Tujuan produk adalah membuat tanggung jawab lebih terlihat, lebih siap dialihkan, dan tidak terus-menerus jatuh kepada orang yang sama. Jangan mengubah tujuan ini menjadi optimasi produktivitas tanpa konteks manusia.

## 2. Product principles — non-negotiable

- **Continuity over completion:** keberlanjutan tanggung jawab lebih penting daripada sekadar menghitung tugas selesai.
- **Fairness is contextual:** jumlah tugas yang sama tidak berarti beban yang sama.
- **Human consent:** rekomendasi tidak boleh otomatis mengubah pemilik tanggung jawab. Penerima harus menerima pengalihan.
- **Explainability:** setiap rekomendasi harus menyertakan alasan, faktor yang dipertimbangkan, dan batasan.
- **Family-confirmed dependencies:** Ripple Map hanya menggunakan relasi ketergantungan yang dibuat atau dikonfirmasi keluarga. Jangan mengarang hubungan sebab-akibat.
- **No fake AI:** algoritma deterministik disebut rules/engine/scoring, bukan AI.
- **Privacy by design:** data rumah tangga terisolasi; kumpulkan data minimum yang diperlukan.
- **Respectful language:** hindari menyalahkan, mempermalukan, atau memberi label anggota sebagai malas/tidak adil.
- **Accessible by default:** keyboard, screen reader, kontras, reduced motion, dan ukuran layar kecil harus dipertimbangkan.
- **Evidence over claims:** jangan mengklaim peningkatan fairness, dampak sosial, atau performa tanpa hasil pengujian.

## 3. Locked technology stack

| Layer | Decision |
|---|---|
| Backend | Laravel 13 + PHP |
| Frontend | React 19 + TypeScript |
| Integration | Inertia 3 |
| Database | PostgreSQL |
| Styling | Tailwind CSS 4 |
| UI components | shadcn/ui, customized to FamiLiv |
| Motion | Motion for React |
| Dependency graph | React Flow (`@xyflow/react`) |
| Charts | Recharts, only where they clarify data |
| Backend tests | Pest |
| PHP quality | Laravel Pint |
| Frontend quality | ESLint + TypeScript strict |

Do not introduce Supabase, a separate Node backend, or a second API architecture. Laravel owns business rules, authorization, validation, and persistence. Inertia connects Laravel page responses to React views.

## 4. Source-of-truth documents

Read these before implementing a feature:
- `docs/PRODUCT_BRIEF.md` — product purpose, users, scope, product modules.
- `docs/ARCHITECTURE.md` — application boundaries and technical patterns.
- `docs/WORKFLOW.md` — end-to-end user and system workflows.
- `docs/DOMAIN_MODEL.md` — entities, relationships, invariants, lifecycle states.
- `docs/ALGORITHMS.md` — Ripple propagation, Plan B ranking, RATA calculations.
- `docs/DESIGN_SYSTEM.md` — visual identity, tokens, interaction and motion.
- `docs/QUALITY_GATES.md` — acceptance and review requirements.
- `docs/ROADMAP.md` — implementation order and scope control.

If a document conflicts with this file, stop and report the conflict rather than silently choosing. Record approved changes in a decision note.

## 5. MVP priorities

### Must work
1. Authentication and household onboarding.
2. Household membership and roles.
3. Responsibility creation and management.
4. Availability management.
5. Explicit responsibility dependencies.
6. Ripple Map impact propagation.
7. Plan B simulation with explainable alternatives.
8. Smart Handover proposal, recipient consent, and history.

### Competition MVP, after core works
- Household Pulse dashboard.
- RATA Engine basic workload insights.
- Responsive refinement, motion, accessibility, security and performance checks.

### Later, not MVP blockers
Family Playbooks, Weekly Reflection, Agreement/Decision Memory, PWA/offline, Home Display, Voice, Circle, and broader predictive intelligence.

Do not build future modules before the core continuity scenario works end-to-end.

## 6. Engineering rules

### Backend
- Use Laravel conventions, Form Requests, Policies, Eloquent relationships, Actions/Services where they clarify domain operations, and database transactions for multi-step state changes.
- Controllers remain thin: authorize, validate, invoke an application action, return an Inertia response/redirect.
- Enforce authorization on the server for every read and write.
- Derive the active user from the authenticated session. Never trust browser-supplied `user_id` or `household_id` as proof of access.
- Scope household-owned records through an authorized household context and verify ownership at every relationship boundary.
- Use foreign keys, unique constraints, indexes, and appropriate delete behavior.
- Avoid N+1 queries and unbounded relationship loading.
- Use explicit state transitions; do not allow arbitrary status mutation.

### Frontend
- React 19 + TypeScript strict. Avoid `any`; model domain states with discriminated unions where useful.
- React presents state and gathers user intent; it does not own authoritative business rules.
- Use Inertia forms/navigation patterns consistently.
- Keep components focused and reusable without over-abstracting.
- Handle loading, empty, error, success, disabled, permission-denied, and stale-data states.
- Use React Flow for dependency visualization, not as the source of truth for dependencies.
- Use Motion for meaningful state transitions; respect `prefers-reduced-motion`.

### Database and consistency
- Use migrations as the schema source of truth.
- Use transactions and row locking where concurrent approval or state changes could conflict.
- Preserve handover and responsibility history needed for auditability.
- Store timestamps consistently; display them in the household's chosen/local timezone.
- Never silently overwrite a recipient's rejection or a stale proposal.

## 7. Security and privacy

- Every household query must be authorized and household-scoped.
- A member may access only households to which they belong and records permitted by their role.
- Validate user input server-side; escape/render user content safely.
- Protect state-changing routes with Laravel's standard CSRF/auth protections.
- Do not expose secrets, internal identifiers unnecessarily, or other households' data in props, logs, exports, or errors.
- Minimize sensitive personal information. Availability should capture only what is needed to coordinate responsibilities.
- Do not infer or store medical diagnoses. A user may choose a broad reason such as “unavailable” without disclosing details.
- Log meaningful state changes, not unnecessary personal narratives.

## 8. Multi-agent protocol

Before work:
1. Inspect repository status and relevant files.
2. Read this file and the relevant skill(s).
3. Identify the exact files to change and acceptance criteria.
4. Check whether another agent owns the same files.

During work:
- One agent owns a file or tightly scoped task at a time.
- Other agents may review but should not concurrently edit the same files.
- Do not create a parallel implementation of an existing module.
- Do not modify environment secrets or perform destructive operations.

After work, report:
- Files changed.
- Behavior implemented.
- Commands/tests actually run and their results.
- Known limitations, assumptions, and risks.
- Any required follow-up.

Never claim a test passed if it was not run. Never deploy, upgrade major dependencies, reset databases, or perform destructive Git operations without explicit approval.

## 9. Definition of done

A feature is not done merely because its happy path renders. It must satisfy the relevant product behavior, authorization, validation, persistence, error/empty/loading states, responsive behavior, accessibility, tests, and documentation requirements in `docs/QUALITY_GATES.md`.
