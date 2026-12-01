# Per-Quiz Leaderboard Design Specification

- **Date**: 2026-12-01
- **Status**: Approved
- **Topic**: Bảng vinh danh theo đề (replaces the weekly/monthly/all-time global leaderboard)
- **Supersedes**: [2026-11-16-leaderboard-design.md](./2026-11-16-leaderboard-design.md)

---

## 1. Goal

Honour students per exam instead of by summed weekly/monthly points. The page shows one quiz at a time, chosen from a searchable select.

## 2. Ranking rules (per quiz)

- Eligible quizzes: `status IN ('published', 'archived')` and `deleted_at IS NULL`. Drafts and deleted quizzes are hidden.
- Eligible users: `role = 'student'` and `is_active = true`.
- Eligible attempts: `status = 'submitted'` and `total_answered > 0`.
- One row per student: their best attempt, chosen by score DESC, duration ASC, `submitted_at` ASC. This ignores the quiz's `score_policy`.
- Order: score DESC → duration ASC → `submitted_at` ASC → `user_id` ASC.
- Rank is `ROW_NUMBER()`, so every student has a distinct rank and pagination is stable.
- No time window: all time.

## 3. API (Elysia, `optionalAuth`)

| Route                                         | Purpose                                                                                                                                                                                                        |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /leaderboard/quizzes?page&limit`         | Quizzes for the select. Only eligible quizzes with at least one eligible attempt. Newest first. `limit` ≤ 100 (default 100). Returns `{ items: [{ id, code, title, participantCount }], total, page, limit }`. |
| `GET /leaderboard/quizzes/:quizId?page&limit` | Ranking of one quiz, `limit` ≤ 50 (default 10). Returns `{ items, total, page, limit, myRank }`; `myRank` is set for logged-in students.                                                                       |

Removed: `GET /leaderboard` and the `timeframe` query parameter. `totalExams` is gone from the item shape.

## 4. Frontend

- `/leaderboard?quiz=<id>&page=<n>` (state in `nuqs`). Default quiz is the newest one with participants; an invalid `quiz` falls back to it.
- `LeaderboardQuizSelect` (combobox, client-side filter by title or code), podium (top 3), table (10 per page), pagination and the pinned `myRank` bar.
- Home page "Bảng vinh danh" shows the top 3 of the newest quiz with participants (real data) and links to `/leaderboard`.

## 5. Expired-attempt sweep (Cloudflare Cron Trigger)

Students who close the tab leave attempts `in_progress` forever, which would never reach the leaderboard.

- `wrangler.jsonc`: `triggers.crons = ["*/5 * * * *"]` (UTC).
- `worker.ts` `scheduled` handler calls `AttemptsService.submitExpiredAttempts()`.
- Picks `in_progress` attempts whose `started_at + duration_minutes + 2 min grace` is past, oldest first, up to 50 per run.
- Submits them sequentially (one Hyperdrive connection) via `submitAndGradeAttempt`. Grading uses the answers already synced to the server; `submitted_at` is capped at the deadline. The submit is an atomic `in_progress → submitted` claim, so it is safe to race with the frontend auto-submit.
- A failing attempt is skipped and retried on the next run.

## 6. Testing

- Backend: service SQL shape (role, eligibility, tie-break, `ROW_NUMBER`), routes, models, sweep (sequential, failure isolation, empty).
- Frontend: query keys, constants, table/podium/pinned bar/pagination components.
