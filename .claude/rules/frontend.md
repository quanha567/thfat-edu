---
paths:
  - "thfat-edu-fe/**"
---

# Frontend rules

Details: `CODING_STANDARDS.md` §5. To scaffold a feature, use the `new-frontend-feature` skill.

- Component tiers: `components/ui/` (shadcn) → `components/` (shared) → `features/<f>/components/`.
- Max 200 lines per component/page; thin pages; static data ≥ 15 lines → `.constants.ts` / `.data.ts`.
- React Query calls live in `features/<f>/hooks/use-<action>.ts`; components never call the API directly.
- State: React Query (server), Zustand (global UI only), `nuqs` (URL params).
- React 19: `ref` as prop (no `forwardRef`); push `"use client"` to leaf components.
- Design standard: `docs/DESIGN_PRINCIPLES.md` (light only, no dark theme; ADR 0008). Mobile-first, min width 360px, page frame = `app-container` (grows with the screen, see DESIGN_PRINCIPLES §4; admin excluded); check at 360 / 768 / 1280.
- Accessibility: WCAG 2.2 AA is mandatory (ADR 0009). Touch targets ≥ 44×44px, visible focus, one `h1` per page, decorative images `alt=""`, never rely on colour alone.
- Motion: animate only `transform`/`opacity`; 150–250 ms for interaction, 400–600 ms for scroll reveal (once); no infinite loops except the hero float; no decorative motion in the exam room.
- Privacy on public pages: guests see abbreviated names and no school (see `GLOSSARY.md`, Bảng vinh danh).
- No arbitrary font sizes (`text-[10px]`); use Tailwind scale or `text-xxs`; readable text ≥ `text-xs`.
