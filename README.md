# bytebytego-diagram

A Claude skill that produces ByteByteGo-style technical infographics as self-contained HTML.

## Quick test

```bash
cd ~/.claude/skills/bytebytego-diagram
node scripts/render.js comparison-3col  references/examples/rest-vs-graphql-vs-grpc.json
node scripts/render.js request-response references/examples/jwt-auth.json
node scripts/render.js pubsub-flow      references/examples/kafka-pubsub.json
```

Each command writes `bbg-<slug>.html` to the current directory and opens it in the default browser.

Add `--no-open` to suppress the browser launch (useful in CI / screenshots).

## How Claude uses this skill

`SKILL.md` instructs Claude to:
1. Classify the user's request into one of five templates (see `references/classify.md`).
2. Read the matching `templates/<name>.html` to learn its slot schema.
3. Author a `data.json` with valid icon refs (from `references/icon-catalog.md`).
4. Run `node scripts/render.js <template> <data.json>`.

## Layout

```
SKILL.md
README.md
templates/                  hand-written HTML + slot placeholders
  comparison-3col.html        hero (matches the reference)
  request-response.html
  pubsub-flow.html
  layered-arch.html
  before-after.html
styles/
  base.css                  palette tokens, pill, dashed sub-box, code block
icons/
  devices/  services/  data/  people/  actions/  abstract/   ← Gemini-generated PNG
  brands/                                                    ← Simple Icons (CC0) SVG
references/
  style-guide.md            the canonical Gemini preamble + color tokens
  icon-catalog.md           80 icon names with one-line semantics
  classify.md               symptom → template chooser
  examples/
    rest-vs-graphql-vs-grpc.json
    jwt-auth.json
    kafka-pubsub.json
scripts/
  render.js                 CLI entrypoint (Node, zero deps)
  package.json              {"type":"module"}
  lib/
    template.js  template.test.js   {{slot}} + EACH + IF
    icons.js     icons.test.js      icon: token resolver
    schema.js    schema.test.js     validate(templateName, data)
    io.js                            FS reads/writes, browser open
  fetch_simple_icons.mjs    refresh brand SVGs from the Simple Icons CDN
out/                        rendered HTMLs (gitignored in a real repo)
```

## Templating DSL

Three constructs only — no expressions, no helpers.

| Syntax | Meaning |
|---|---|
| `{{key}}` / `{{a.b.c}}` | scalar slot, HTML-escaped, supports dot paths |
| `{{key_raw}}` | minimally escaped (only `<` and `&`); used for icon refs and code blocks |
| `<!--EACH:items-->…<!--/EACH-->` | iterate; inner scope exposes item fields + `{{$index}}`, `{{$index1}}`, `{{$first}}`, `{{$last}}` |
| `<!--IF:flag-->…<!--/IF-->` | render only when truthy |

EACH and IF nest. Iterating an array of primitives wraps each item as `{ value: item }`, so `{{value}}` works for string arrays.

## Visual budgets

`scripts/lib/schema.js` enforces:

- comparison-3col: 2–3 lanes, ≤4 clients/lane, ≤2 microservice groups × ≤6 endpoints, ≤4 steps/lane
- code block: ≤6 lines, ≤60 cols per line
- captions: ≤14 words
- layered-arch: ≤5 layers × ≤6 items
- pubsub: ≤4 publishers, ≤4 subscribers, ≤4 topics
- before-after: ≤5 items per side

Over budget → render fails fast with a field path.

## Tests

```bash
cd ~/.claude/skills/bytebytego-diagram/scripts
node --test lib/*.test.js
```

38 unit tests covering the templating DSL, icon resolution, schema validation, and HTML-shell escaping. All green at last run.

## Icon set

72 files on disk across 8 category folders. Catalog declares 80 — see `references/icon-catalog.md` for the design-intent list and the small "(pending)" subset that hasn't been generated yet.

Breakdown of what's delivered:

- **Gemini-generated PNG** (59 icons): every category except `brands` (57 icons) plus 2 brand fallbacks (`grpc.png`, `openapi.png`). Generated via `mcp__nanobanana-mcp__gemini_generate_image` with the canonical preamble in `references/style-guide.md` §2. Session ID `bbgo-icons`, model `gemini-3-pro-image-preview`, aspect ratio `1:1`, image history enabled for style anchoring.
- **Simple Icons SVG** (13): `postgres, mysql, mongodb, redis, kafka, rabbitmq, nginx, docker, kubernetes, aws-lambda, github, graphql, prometheus`. Fetched from `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/`.
- **Brand fallbacks** (2 PNG): `grpc` and `openapi` are Gemini-rendered because Simple Icons no longer hosts those slugs.
- **Pending** (3 icons): `actions/encrypt`, `actions/decrypt`, `people/pm-avatar` — declared in the catalog but not yet generated. No template or example references them, so they're safe gaps; generate them via the regen recipe below if a future use case needs them.
- **`connectors/`** is intentionally empty on disk: templates draw arrows as inline SVG. The 6 names in the catalog document the design vocabulary, not files.

### Regenerating icons

Use the canonical preamble from `references/style-guide.md` §2 with `conversation_id: bbgo-icons` and `use_image_history: true` so style anchors to the existing set. Pro model only — Flash drifts on stroke weight.

### Refreshing brand logos

```bash
node scripts/fetch_simple_icons.mjs
```

Pulls all 15 brand slugs from the Simple Icons CDN into `icons/brands/`. Fails silently per icon — rerun if the network blips.

## Phase 2 work (not built)

- **GIF / PNG export.** Currently only HTML output. A future pass could:
  1. Spawn `puppeteer` or `playwright` headless.
  2. Open the HTML at 1200×N viewport.
  3. Capture `page.screenshot({ fullPage: true, type: 'png' })`.
  4. Optionally `gifenc` a step-through animation by iterating the `steps[]` array.

  Document only — not implemented in v0.1.0.

- **The 3 pending Gemini icons.** `actions/encrypt`, `actions/decrypt`, `people/pm-avatar` — generate via the recipe above when a future template or scenario needs them. The catalog index picks them up automatically once the PNGs land in their category folder.

- **`grpc.svg` and `openapi.svg`.** Currently shipping as Gemini PNG fallbacks. Replace with hand-authored SVG or use the next Simple Icons release if those slugs come back.

## License

MIT. Generated brand logos are under their respective owners. Simple Icons SVGs are CC0.
