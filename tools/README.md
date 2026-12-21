# tools/

Scripts run by `.github/workflows/site-extras.yml` (every day at 05:23 UTC, and when an event file changes).
They live here, outside `.github`, so they can be edited like the rest of the site.

| Script | Page | What it writes | Secrets |
|---|---|---|---|
| `project_loved.py` | `loved.html` | `data/loved/current.json`, `data/loved/history.json` | none |
| `mapping_week.py` (Mondays) | `mapping.html` | `data/mapping/week.json` | `OSU_CLIENT_ID`, `OSU_CLIENT_SECRET` |
| `guess_pool.py` | `guess.html` | `data/guess/pool.json` | `OSU_CLIENT_ID`, `OSU_CLIENT_SECRET` |
| `build_calendar.py` | `calendar.html` | `calendar.ics` (subscription feed) | none |

Edit by hand:
- `data/mapping/featured.json`: mappers featured in our episodes (shown from the episode's release, Monday 16:00 GMT).
- `data/calendar-extra.json`: extra dates for the calendar, e.g. `{"date": "2026-12-28", "title": "Osu News #3: Christmas special", "kind": "episode"}`.
  `kind` can be `episode` (renames that day's episode), `match`, `deadline`, `contest`, `loved` or `other`.
