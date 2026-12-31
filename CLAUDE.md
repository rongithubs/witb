# WITB Golf

WITB ("What's In The Bag") tracks the equipment pro golfers carry. Scrapers fill
Postgres with players and their bag items, a FastAPI backend serves them, and a
Next.js frontend shows them. Pricing comes from eBay; tournament winners from ESPN.

## Working with me

- Ask clarifying questions before coding when the ask is ambiguous. For complex
  work, propose an approach first; if there are 2+ real options, give pros and cons.
- TDD: stub, failing test, then implement.
- Commits: Conventional Commits. Don't mention Claude or Anthropic in commit messages.
- Slash commands in `.claude/commands/`: `/qplan`, `/qcode`, `/qcheck`, `/qux`, `/qgit`.

## Run it

Backend (Python 3.11), from `witb-backend/`:
- Setup: `pip install -r ../requirements.txt -r requirements-dev.txt` (venv in `witb-backend/venv`)
- Serve: `make run` (uvicorn on :8000, reload on)
- Gates: `make test`, `make lint` (ruff), `make typecheck` (mypy), `make format` (black)

Frontend, from `witb-frontend/`:
- `npm install` first. A fresh worktree has no `node_modules`; don't use `npx vitest`
  instead, it pulls a different major version and fails on unrelated errors.
- `npm run dev` (:3000). Needs the backend running at `NEXT_PUBLIC_API_URL`.
- Tests: `npm test -- --run`. Bare `npm test` watches forever and hangs a script.

Env vars (names only; values live in untracked `.env` files):
- Backend: `DATABASE_URL` (Supabase Postgres, asyncpg), `LOCAL_DATABASE_URL` (SQLite
  fallback), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
  `SUPABASE_JWT_SECRET`, `EBAY_CLIENT_ID`, `EBAY_CLIENT_SECRET`, `EBAY_ENVIRONMENT`,
  `SCRAPINGBEE_API_KEY`, `CORS_ORIGINS`
- Frontend: `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`),
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Layout

- `witb-backend/` FastAPI. Request path: `routes/` → `services/` → `repositories/` →
  `models.py` (SQLAlchemy). `schemas.py` is Pydantic v2; `custom_types.py` holds branded
  ID types (`PlayerId = NewType(...)`), use them for IDs. Auth in `auth/`.
- `witb-backend/scraper/cli.py` is the live bag scraper. `populate_ogwr_players.py`
  refreshes the OWGR top 50.
- `scraper/` (repo root) holds older standalone scraping scripts and JSON dumps.
- `witb-frontend/` Next.js 15 App Router, React 19. Pages: `/`, `/changes`, `/my-bag`,
  `/profile`. Server state lives in SWR hooks in `hooks/`; add a hook rather than
  fetching inside a component. Shared state in `providers/`. Backend calls go through
  `lib/api.ts` and `lib/fetcher.ts`; `lib/supabase.ts` issues the JWT.
- `.github/workflows/weekly-update.yml` runs the OWGR refresh and top-50 bag scrape every
  Monday 14:00 UTC against prod (`DATABASE_URL` secret). There is no test CI.

## Conventions

- Keep route handlers thin; logic in services, DB access in repositories.
- Get DB sessions with `db: AsyncSession = Depends(get_db)`, never the module `engine`.
- Async throughout. Pydantic response models on every endpoint, `HTTPException` for errors.
- Backend tests: pure logic in `tests/unit/`, anything touching the DB or an endpoint in
  `tests/integration/` (TestClient). Frontend tests are Vitest in `__tests__/` beside the code.
- Keep helpers next to their only caller. There is no `shared/` package; don't add one.

## Gotchas

- Tests must never touch the prod DB. `conftest.py` swaps the app lifespan for a no-op
  because the real one runs `create_all` against `DATABASE_URL`. Don't remove it.
- `patch("auth.dependencies.get_current_user_from_db")` does nothing (FastAPI binds deps at
  route definition). Use `app.dependency_overrides[...]`. Some old tests still get this wrong.
- `services/tournament_scraper_service.py` imports `engine` and runs raw SQL. Known wart;
  don't copy it.
- `witb-backend/scraper/__init__.py` must exist. Without it mypy sees the scraper under two
  module names and silently stops type checking.
- Committed by mistake, ignore them: root `node_modules/`, `__pycache__/`, `.DS_Store`,
  `witb-backend/*.db`.
- Gates aren't green. Baseline as of 2026-08: pytest ~24 failed / 168 passed / 2 skipped;
  mypy ~393 errors; ruff ~77; black 2 files. Run before and after and compare counts.
  `test_get_user_favorites_returns_ordered_list` is flaky (~1 in 3), so ±1 failure is noise.
- `contextlog.md` and `OPT-CONTEXTLOG.md` are 2025-09 notes that predate `user_bag`,
  `bag_change` and `witb_sync`. Where they disagree with the code, the code wins.
