# thfat-edu

Bun monorepo: `thfat-edu-be` (Elysia + Drizzle), `thfat-edu-fe` (Next.js 16 + React 19), `packages/shared`.

@AGENTS.md

## Where things live

- Always-on conventions: `AGENTS.md` (imported above).
- Path-scoped rules (load only when matching files are touched): `.claude/rules/`.
- Full reference: `CODING_STANDARDS.md`, `GLOSSARY.md`, `docs/PRODUCT.md`, `docs/adr/`.
- Project skills: `.claude/skills/` (`new-backend-module`, `new-frontend-feature`).
- Third-party skills installed from `skills-lock.json` live in `.agents/skills/`.

## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), recorded as a `Status:` line. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one root `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.
