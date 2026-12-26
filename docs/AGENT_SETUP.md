# Shared AI Agent Setup

## Canonical structure
```text
FamiLiv/
├── AGENTS.md
├── README.md
├── docs/
│   └── AGENT_SETUP.md
└── .agents/
    └── skills/
        ├── product-thinking/SKILL.md
        ├── laravel-engineering/SKILL.md
        ├── react-interface/SKILL.md
        ├── quality-review/SKILL.md
        └── ui-ux-pro-max/   # installed using official CLI
```

## Install UI UX Pro Max
```powershell
npm install -g ui-ux-pro-max-cli
cd D:\Projects\FamiLiv
uipro init --ai universal
```

Use the official repository instructions if the CLI syntax changes:
https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

## Agent discovery
Antigravity and OpenCode can use `.agents/skills/`. Other clients may have native discovery directories. To keep one physical source of truth, instruct Cursor and Copilot to read the relevant `.agents/skills/<skill-name>/SKILL.md` file explicitly through `AGENTS.md` or the task prompt. Do not duplicate skill folders.

## Per-task agent prompt prefix
Before you start, read the repository-root `AGENTS.md` and the relevant skill under `.agents/skills/`. Inspect the current repository and git status before editing. State the files you intend to change and the acceptance criteria. Make only the requested bounded change. Do not run destructive commands, reset databases, upgrade dependencies, or deploy without asking. At the end, report exact files changed, commands actually run, test results, unrun tests, assumptions, and risks.
