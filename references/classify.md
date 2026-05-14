# Classification — symptom → template

Five templates. Pick exactly one. If a request doesn't fit, propose the closest with a one-line note about the substitution.

## Quick rules

| Symptom in the user's request | Template |
|---|---|
| "compare X vs Y", "X vs Y vs Z", "differences between X and Y" | `comparison-3col` |
| "how does a request flow", "client makes a request", "auth flow", "JWT", "OAuth handshake", "HTTPS handshake" | `request-response` |
| "Kafka", "pub/sub", "event-driven", "broker", "topic", "fan-out", "fan-in", "message queue diagram" | `pubsub-flow` |
| "n-tier", "layered architecture", "presentation/application/data", "MVC", "frontend/backend/database stack" | `layered-arch` |
| "before vs after", "old vs new", "monolith to microservices migration", "v1 vs v2", "what changed" | `before-after` |

## Detailed selection

### comparison-3col

Use when the user wants a **side-by-side feature comparison** of 2-3 named technologies, protocols, patterns, or designs. Each lane represents one option; the columns inside the lane show the same dimensions (client, server, flow, code sample, caption) for direct visual comparison.

Triggers: "REST vs GraphQL", "monolith vs microservices vs serverless", "SQL vs NoSQL", "WebSocket vs Server-Sent Events", "compare {pattern A} and {pattern B}".

Note: if the user has only 2 options, render 2 lanes — `schema.js` accepts `lanes.length` in `[2,3]`.

### request-response

Use when the request is about **a single end-to-end interaction** — one client speaking to one server (or server cluster), with a sequence of numbered request/response steps. Strong fit for auth flows, handshake protocols, single API call lifecycles.

Triggers: "JWT auth flow", "OAuth flow", "TLS handshake", "show how a REST call works", "trace a request from browser to database".

If the flow has fan-out (one publisher, many subscribers), use `pubsub-flow` instead.

### pubsub-flow

Use when the topology is **one or many producers → broker → many consumers**, often with topics or partitions in the middle. Strong fit for event-driven systems, message buses, real-time data pipelines.

Triggers: "Kafka", "RabbitMQ", "SNS/SQS", "Redis pub/sub", "event bus", "domain events", "webhook fan-out".

### layered-arch

Use when the user is describing a **vertically stacked architecture** with named tiers — each tier contains components, and there's a top-to-bottom dependency direction. Common for n-tier web apps, hexagonal architecture diagrams, OS stacks.

Triggers: "presentation/application/data", "MVC layers", "frontend / backend / database / cache", "OSI layers", "clean architecture rings".

### before-after

Use when comparing **two versions of the same system across time** — a migration story, a redesign, a v1→v2 evolution. Two columns: old (red lane) and new (green lane), with parallel items showing what was removed/added/changed.

Triggers: "migration", "rewrite", "old way vs new way", "before we adopted X / after we adopted X", "monolith to microservices".

## Tie-breaker

When a request could be more than one template:

1. **comparison-3col vs before-after** — if comparing across **time** (we used to do X, now we do Y), pick `before-after`. If comparing **alternatives at the same point in time** (REST or GraphQL), pick `comparison-3col`.
2. **request-response vs pubsub-flow** — if there's fan-out or topics, always pick `pubsub-flow`.
3. **layered-arch vs comparison-3col** — if the user names tiers / vertical stack, pick `layered-arch`.

## When NOT to use this skill at all

- The user wants a wireframe → suggest `frontend-design` skill.
- The user wants a sequence diagram (UML-style with lifelines) → render-response handles most cases, but if true UML is needed, decline and suggest mermaid.
- The user wants a generic flowchart with shape-based logic gates → out of scope.
- The user wants a data chart (bar, donut, line) → use `blog-chart` skill instead.

If declining, tell the user which skill to use instead.
