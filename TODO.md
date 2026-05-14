# TODO — bytebytego-diagram

Picking-up doc for the next session. Reflects state at commit `3d5b81c`.

## Where things stand

- Repo: `~/Documents/work/infographic-skill/` (main, clean tree)
- Skill loader path: `~/.claude/skills/bytebytego-diagram` → symlink → this repo
- Tests: `38/38 pass` (`node --test scripts/lib/*.test.js`)
- Templates: all 5 have rendered samples in `out/` (gitignored, regenerate via `node scripts/render.js <template> references/examples/<file>.json`)
- Reference GIF: `end-goal/byte.gif`
- Audit report: `~/.claude/plans/image-1-i-built-a-peppy-fairy.md`

## Done this session

P0 only, in audit order.

- [x] **P0 #1** XSS in `<title>` — `scripts/lib/io.js:67` now wraps `escape(title)`. 4 new tests in `scripts/lib/io.test.js`.
- [x] **P0 #2** End-to-end renders for the two untested templates — `references/examples/layered-arch-mvc.json` and `references/examples/before-after-monolith-microservices.json`, both render cleanly.
- [x] **P0 #3** Icon-count truth reconciled across `README.md`, `SKILL.md`, `references/icon-catalog.md`. 80 declared / 72 delivered / 3 pending (`encrypt`, `decrypt`, `pm-avatar`). `connectors/` documented as inline-SVG-only.
- [x] **Edge-case verification** (predictions all held): empty pubsub topics, layered-arch end-to-end, 2-lane comparison.
- [x] **Repo setup** — moved skill into work dir, symlinked, `git init`, initial commit (101 files).

## Pending — P1 (next session)

In rough priority order.

- [ ] **P1 #6** Live browser visual diff vs `end-goal/byte.gif`. Open `out/rest-vs-graphql-vs-grpc.html` side-by-side. Score 1–10 per axis. Likely real gaps to look at:
  - code-block syntax colors (output uses blue keys `#93C5FD`; reference reads pink/purple)
  - arrow marching direction for `dir: "left"` response steps
  - ByteByteGo wordmark accent square — renders correctly or just text?
  - icon size lock-in inside sub-boxes (no explicit dimensions in CSS)
  - lane density / vertical padding
- [ ] **P1 #7** Windows `file://` URL bug in `scripts/lib/io.js:81-85`. Use `pathToFileURL` from `node:url` instead of string concat. ~2 lines.
- [ ] **P1 #8** Document templating DSL limits in `SKILL.md` §"Templating DSL": no array indexing (`{{items[0]}}` unsupported), no helpers, no partials. Two lines.

## Pending — P2 (later)

- [ ] Mention `--help` in README (the flag already exists in `render.js`, README just doesn't reference it).
- [ ] `references/data-shapes.md` consolidating per-template slot schemas so humans don't have to grep templates.
- [ ] Improve `scripts/render.js:24` error message when the data file is missing (currently bare `ENOENT`).
- [ ] Add 4–6 trigger phrases to `SKILL.md` description and §"Trigger phrases": `pub/sub` (slash form), `REST vs gRPC`, `auth flow diagram`, `system design illustration`, plain `infographic`.
- [ ] Add a "regenerate icon set from scratch" recipe to `references/style-guide.md` — what to do if the icon set is ever lost.
- [ ] Decide whether to generate the 3 pending icons (`encrypt`, `decrypt`, `pm-avatar`) or remove them from the catalog. Currently marked `*(pending)*` in `icon-catalog.md`.

## Audit findings that turned out to be wrong (no action needed)

- Icons **do** have alt text (`alt="mobile-ui"` etc.) — original P2 #14 ARIA finding was incorrect.
- `node scripts/render.js --help` already exists — the gap is only that README doesn't mention it.
- The "missing ops-avatar" assumption from your original prompt was wrong; `ops-avatar.png` exists. The actually-missing avatar is `pm-avatar`.

## Quick commands for next session

```bash
cd ~/Documents/work/infographic-skill
git log --oneline
node --test scripts/lib/*.test.js
node scripts/render.js comparison-3col references/examples/rest-vs-graphql-vs-grpc.json
open end-goal/byte.gif out/rest-vs-graphql-vs-grpc.html   # P1 #6 side-by-side
```
