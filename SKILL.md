---
name: bytebytego-diagram
description: >
  Generate ByteByteGo-style technical infographics as self-contained HTML.
  Five hand-written templates cover side-by-side comparisons (REST vs GraphQL),
  request/response flows (JWT auth), pub/sub fan-out (Kafka), layered
  architectures (n-tier, MVC), and before/after redesigns (migrations). Output
  has bright pastel swim lanes, dashed black arrows, numbered solid-color flow
  circles, chunky illustrated icons, and dark code blocks — one consistent
  ByteByteGo aesthetic, no theme variations. Use when the user says
  "bytebytego", "bytebytego diagram", "system design diagram", "architecture
  infographic", "compare REST vs ...", "pub sub diagram", "before after
  diagram", "layered architecture diagram", "technical infographic", or asks
  for a diagram that should look like a ByteByteGo post.
user-invokable: true
argument-hint: "[template] <topic>"
license: MIT
metadata:
  version: "0.1.0"
---

# ByteByteGo-Diagram — Friendly Technical Infographics

This skill produces one HTML file per invocation, styled to read like a ByteByteGo editorial illustration. Open it in a browser, screenshot at 1200px wide, or paste the markup into any web surface. **One consistent look every time** — no themes, no toggles.

## What Claude does in this skill

You are an **infographic editor**, not a designer. The look is already locked in by the templates + style-guide. Your job is:

1. **Classify** the user's request into one of the 5 templates.
2. **Author** a JSON `data` object that fills the template's slots.
3. **Render** it via `node scripts/render.js`.
4. Open the HTML in the browser and confirm it loaded.

Never invent new colors, new fonts, or new template variants. Never add decorative SVG outside what the template provides. If a request doesn't fit a template, propose the closest match and explain the trade-off — don't bend the system.

## Template chooser

| If the user asks for… | Template |
|---|---|
| "compare X vs Y vs Z", "X vs Y" | `comparison-3col` (drop unused lane if 2) |
| "request flow", "client/server", "how a request travels", auth flow | `request-response` |
| "kafka", "pub/sub", "event bus", "fan-out", "message broker" | `pubsub-flow` |
| "layered architecture", "n-tier", "MVC", "frontend/backend/data" | `layered-arch` |
| "before vs after", "old vs new", "migration", "v1 vs v2" | `before-after` |

If ambiguous, ask one short clarifying question (max 1) before picking.

Full classification logic with examples: `references/classify.md`.

## Workflow

### 1. Classify

Read the user's request. Pick exactly one template name.

### 2. Read the template

`templates/<name>.html` is the source of truth for slot names. Read it before authoring data so you know which slots exist and which `<!--EACH:foo-->...<!--/EACH-->` and `<!--IF:flag-->...<!--/IF-->` blocks expect what shape.

### 3. Author data.json

- Every icon reference must be a valid catalog entry — see `references/icon-catalog.md`. Use `"icon": "icon:web-globe"` syntax. If no catalog match exists, pick the closest and note the substitution to the user.
- Colors must be one of: `green`, `blue`, `purple`, `red`, `peach` (red ONLY for "old way" in before-after).
- Respect visual budgets (max 4 steps/lane, 6 endpoints/group, 6-line code blocks, 14-word captions). `schema.js` will reject overflows.
- Save data to `/tmp/bbg-<slug>.json`.

### 4. Render

```bash
node ~/.claude/skills/bytebytego-diagram/scripts/render.js \
  <template-name> \
  /tmp/bbg-<slug>.json \
  /tmp/bbg-<slug>.html
```

`render.js` will write the HTML and open it in the default browser.

### 5. Confirm + offer follow-ups

Tell the user where the file is. Offer specific follow-ups: "want to swap an icon? recolor a lane? add a step?"

## Templating DSL

Three constructs only (parsed by `scripts/lib/template.js`):

| Syntax | Meaning |
|---|---|
| `{{key}}` / `{{a.b.c}}` | scalar slot, HTML-escaped; supports dot paths |
| `{{key_raw}}` | minimally escaped (only `<` and `&`) — for code blocks |
| `<!--EACH:items-->…<!--/EACH-->` | iterate over an array; inner scope exposes item fields and `{{$index}}`, `{{$index1}}`, `{{$first}}`, `{{$last}}` |
| `<!--IF:flag-->…<!--/IF-->` | render only if truthy |

No expressions, no helpers, no partials. EACH and IF nest.

Limits (`scripts/lib/template.js:22`): no array indexing (`{{items[0].name}}` is not supported), no helpers (`{{upper(name)}}`), no partials (`{{> header}}`). Slot regex is `\{\{\s*([\w.$]+)\s*\}\}` — accepts dot paths and the `$index` / `$index1` / `$first` / `$last` variables exposed inside EACH, nothing else.

## Color tokens

| Token | Pastel fill | Accent | Use |
|---|---|---|---|
| `green`  | `#D5F5E3` | `#16A34A` | hero lane, "new way", REST, success |
| `blue`   | `#DBF1FF` | `#0EA5E9` | secondary lane, GraphQL, broker |
| `purple` | `#E2DAFF` | `#7C3AED` | tertiary lane, gRPC |
| `red`    | `#FCE7E7` | `#DC2626` | ONLY "old way" in before-after |
| `peach`  | `#FFE4D0` | `#F97316` | warnings, optional 4th lane |

## Visual budgets

`scripts/lib/schema.js` enforces these — over-budget data fails before render:

- comparison-3col: 2-3 lanes, ≤4 clients/lane, ≤2 microservice groups × ≤6 endpoints, ≤4 steps/lane
- code block: ≤6 lines, ≤60 cols per line
- captions: ≤14 words
- layered-arch: ≤5 layers × ≤6 items
- pubsub: ≤4 publishers, ≤4 subscribers, ≤4 topics
- before-after: ≤5 items per side

## Icon catalog

80 icons declared in 8 categories; 72 delivered today (3 pending generation, plus the `connectors/` category lives as inline SVG in templates rather than as files). Full list in `references/icon-catalog.md`. Quick map:

- **devices** (8): web-globe, mobile-ui, desktop-pc, laptop, tablet, smart-tv, iot-sensor, smartwatch
- **services** (16): api-gateway, load-balancer, reverse-proxy, web-server, app-server, microservice, monolith, cdn, dns, firewall, container, kubernetes-pod, lambda, cron-worker, websocket-server, graphql-server
- **data** (10): sql-db, nosql-db, key-value, document-db, vector-db, cache, object-storage, data-warehouse, replica-db, queue
- **people** (6): dev-avatar-1, dev-avatar-2, ops-avatar, pm-avatar *(pending)*, end-user, ai-agent-avatar
- **actions** (10): request-arrow, response-arrow, retry, encrypt *(pending)*, decrypt *(pending)*, validate-check, error-x, success-check, hash, sign
- **connectors** (6, inline SVG, no files): arrow-right-dashed, arrow-left-dashed, arrow-bidir, arrow-curve, fanout, junction-dot
- **brands** (15, Simple Icons CC0 + 2 Gemini fallbacks): postgres, mysql, mongodb, redis, kafka, rabbitmq, nginx, docker, kubernetes, aws-lambda, github, grpc, graphql, openapi, prometheus
- **abstract** (10): gear-cog, lock, key, clock, brain-node, lightbulb, cloud, magnifier, dashboard-meter, clipboard-checks

To regenerate icons (style drift, new additions): see `references/style-guide.md` §2 for the canonical Gemini preamble. Use Pro model, `conversation_id: bbgo-icons`, `use_image_history: true`.

## What this skill is NOT

- Not dark-mode capable (one consistent look, white bg).
- Not a generic diagramming tool (5 specific templates).
- Not theme-able (5 color tokens, no overrides).
- Not built on `visual-explainer:generate-web-diagram`.

## Trigger phrases

bytebytego, bytebytego diagram, system design diagram, architecture infographic, compare REST vs, pub sub diagram, before after diagram, layered architecture diagram, technical infographic, friendly system diagram, illustrated tech diagram.
