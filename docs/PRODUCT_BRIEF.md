# FamiLiv — Product Brief

## 1. Product identity

**Name:** FamiLiv  
**Category:** Family Resilience & Shared Responsibility Platform  
**Positioning:** Beyond Household Management. Towards Household Resilience.  
**Core promise:** Saat rencana berubah, rumah tetap berjalan.  
**International tagline:** “When life changes, home keeps going.”  
**Core innovation:** Household Continuity Engine.

FamiLiv membantu keluarga mengelola, membagi, dan menjaga kesinambungan tanggung jawab rumah tangga ketika kehidupan berubah secara tidak terduga.

FamiLiv bukan sekadar task manager, shared calendar, atau aplikasi pembagian tugas. Nilai utamanya adalah kemampuan memahami dampak perubahan, menyusun alternatif pemulihan, dan memfasilitasi pengalihan tanggung jawab dengan persetujuan anggota.

## 2. Problem

Tanggung jawab rumah tangga sering kali:
- tersebar di banyak orang dan tidak terlihat secara utuh;
- bergantung pada satu orang tanpa cadangan;
- memiliki hubungan ketergantungan yang tidak terdokumentasi;
- membutuhkan kerja mengingat, merencanakan, dan mengoordinasikan selain waktu pengerjaan;
- sulit dialihkan ketika seseorang sakit, lembur, bepergian, atau mengalami perubahan jadwal.

Akibatnya, satu perubahan kecil dapat memicu pekerjaan terlewat, jadwal lain terganggu, dan beban tambahan jatuh kepada anggota yang sama.

Masalah ini berhubungan dengan kesejahteraan, produktivitas, kesempatan bekerja, dan kesetaraan sosial. Namun FamiLiv tidak boleh menyimpulkan kondisi sosial atau psikologis suatu keluarga hanya dari data tugas.

## 3. Target users

- Keluarga dengan anak.
- Pasangan yang berbagi tanggung jawab.
- Rumah tangga multigenerasi.
- Rumah tangga dengan caregiver atau dukungan pengasuhan.
- Anggota keluarga yang mengoordinasikan tanggung jawab bersama.

### User needs
- Melihat tanggung jawab keluarga dalam satu konteks.
- Mengetahui tanggung jawab mana yang tidak memiliki backup.
- Memahami dampak perubahan ketersediaan seseorang.
- Mendapat beberapa alternatif yang realistis.
- Mengetahui alasan suatu alternatif direkomendasikan.
- Mengalihkan tugas tanpa kehilangan konteks dan tanpa pemaksaan.
- Meninjau perubahan dan pembagian beban secara konstruktif.

## 4. Product principles

1. Continuity over completion.
2. Fairness is contextual; equal task count is not equal burden.
3. Recommendations are advisory; people decide.
4. Dependencies must be explicit and family-confirmed.
5. Workload estimates are conversation aids, not objective judgments.
6. Explainability before automation.
7. Privacy and household isolation by design.
8. Respectful, non-judgmental language.
9. Build demonstrable mechanisms, not decorative feature lists.

## 5. Core innovation: Household Continuity Engine

The engine connects four stages:

### Understand
Capture responsibilities, owners, schedules, estimated effort, planning/coordination burden, dependencies, and member availability.

### Anticipate
When a member or schedule changes, identify directly affected responsibilities and propagate impact through confirmed dependencies.

### Rebalance
Generate feasible recovery alternatives using availability, capacity, eligibility, workload context, deadlines, and household constraints. Rank alternatives transparently.

### Continue
Create a handover proposal containing context and proposed owner. The recipient accepts or rejects. Only accepted proposals change responsibility ownership. Preserve history.

## 6. Product modules

### 6.1 Household Pulse — core dashboard
Answers: “Apakah rumah tangga kita siap menjalani hari ini dan minggu ini?”

Elements:
- Today's Flow: today's scheduled responsibilities and status.
- Coverage Status: important responsibilities with confirmed owner and backup.
- Needs Attention: at-risk, uncovered, or unresolved responsibilities.
- Family Capacity: availability and committed workload by member.
- Upcoming Changes: known schedule changes that may affect coverage.
- Family Snapshot: weekly completion and responsibility overview.

Do not use fabricated metrics. Every number must be derived from stored data and have a clear definition.

### 6.2 RATA Engine — signature balancing capability
Adaptive Household Responsibility Balancing. It considers:
- Time Load: estimated time required.
- Effort Load: physical effort or complexity.
- Planning Load: remembering, preparing, and anticipating.
- Coordination Load: arranging people, timing, and dependencies.
- Availability: actual available time/capacity.

RATA is not a moral score, psychological diagnosis, or proof of fairness. It is a contextual signal to support discussion and Plan B ranking. Show data coverage and uncertainty.

### 6.3 Ripple Map — flagship innovation
Visualizes responsibility dependencies and propagated impact after a disruption. It must distinguish:
- Trigger: the changed availability or event.
- Direct impact: responsibilities assigned to the unavailable member or overlapping time.
- Downstream impact: responsibilities dependent on impacted responsibilities.
- Risk/unknown: effects that require family confirmation.
- Recovery candidate: a proposed alternative, not an automatic reassignment.

Only explicit, confirmed dependency edges are traversed. Users can inspect why each node is affected.

### 6.4 What Changed? / Plan B Simulator
A user reports a disruption such as overtime, illness, travel, or schedule change. The system:
1. reads the affected availability window;
2. finds responsibilities overlapping that window;
3. traverses confirmed dependencies;
4. identifies uncovered or at-risk responsibilities;
5. generates feasible alternatives;
6. ranks and explains candidates;
7. asks the user to select a proposal for handover.

The simulator must show “no feasible alternative” honestly rather than inventing a candidate.

### 6.5 Smart Handover
A consent-based responsibility transfer:
- proposal includes responsibility, current owner, proposed recipient, due time, context, and reason;
- recipient can accept or reject;
- accepted handover updates ownership transactionally;
- rejected/expired/cancelled proposals do not change ownership;
- preserve status history and actor/timestamp.

### 6.6 Supporting modules
- Household and membership.
- Responsibilities and schedules.
- Member availability.
- Dependency management.
- Activity and change history.

## 7. MVP scope

### Required for competition prototype
- Authentication.
- Household creation and membership.
- Responsibilities CRUD and assignment.
- Availability records.
- Explicit dependencies.
- Ripple Map.
- Plan B simulation and explainable ranking.
- Smart Handover with recipient consent and history.

### High priority if core is stable
- Household Pulse.
- Basic RATA workload indicators.
- Responsive polish, accessibility, motion, security/performance checks.

### Future, not MVP
- Family Playbooks.
- Weekly Reflection.
- Agreement/Decision Memory.
- PWA/offline.
- Home Display.
- Voice capture.
- FamiLiv Circle.
- Broader predictive intelligence or AI assistant.

## 8. Success measures

For exploratory validation with 5–10 households, measure:
- **Coverage Rate:** proportion of important responsibilities with an approved owner and, where needed, backup.
- **Recovery Time:** time from disruption report to an approved recovery plan.
- **Handover Acceptance:** accepted proposals divided by decided proposals; report sample size.
- **Unresolved Commitments:** affected responsibilities still without an approved path.
- **Perceived Fairness:** member-reported experience before/after; do not infer from task counts alone.

These are evaluation measures, not guaranteed product outcomes. Report limitations and sample size.

## 9. Non-goals

- Automatically deciding who should do domestic work.
- Diagnosing mental load, health, or family relationships.
- Claiming equal contribution is always fair.
- Replacing family discussion or professional care.
- Building a chatbot as the main innovation.
- Inferring unconfirmed dependencies.
- Predicting behavior from insufficient data.

## 10. Demo narrative

A compelling demo should show:
1. A household with members, responsibilities, availability, and confirmed dependencies.
2. One member becomes unavailable.
3. Ripple Map explains direct and downstream impact.
4. Plan B offers feasible alternatives with transparent reasons.
5. A member receives a handover proposal and accepts or rejects.
6. The system updates responsibility ownership only after acceptance and records the history.
7. Household Pulse reflects the resulting coverage state.
