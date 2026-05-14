# Icon catalog

80 icons declared in 8 categories. 72 are delivered as files today; 3 are marked *(pending)* below (`encrypt`, `decrypt`, `pm-avatar`) and the 6 `connectors/` entries live as inline SVG in templates rather than as PNG files. Reference by kebab-case name with the `icon:` prefix in template data:

```json
{ "icon": "icon:web-globe", "label": "Web" }
```

`scripts/lib/icons.js` resolves the category from `icons/index.json` (generated at build time) and emits `<img src="icons/<category>/<name>.png" alt="<name>" class="bbg-icon">`.

If a needed concept isn't in the catalog, pick the closest substitute and note it to the user. Don't invent unlisted icon names.

## devices (8)

| name | one-line semantics |
|---|---|
| `web-globe` | browser / web client / public internet |
| `mobile-ui` | smartphone with app screen |
| `desktop-pc` | desktop computer with monitor |
| `laptop` | laptop computer, portable |
| `tablet` | tablet / iPad |
| `smart-tv` | TV / large display surface |
| `iot-sensor` | small IoT device, embedded |
| `smartwatch` | wearable, watch face |

## services (16)

| name | one-line semantics |
|---|---|
| `api-gateway` | API gateway, routing / auth front door |
| `load-balancer` | distributes traffic across backends |
| `reverse-proxy` | nginx-style proxy, TLS termination |
| `web-server` | static or dynamic web server |
| `app-server` | application server (rack icon) |
| `microservice` | hex-shaped service node |
| `monolith` | single big application block |
| `cdn` | content delivery network, edge cache |
| `dns` | DNS resolution / name server |
| `firewall` | security perimeter, wall icon |
| `container` | docker-style container |
| `kubernetes-pod` | k8s pod / orchestrated unit |
| `lambda` | serverless function |
| `cron-worker` | scheduled job |
| `websocket-server` | bidirectional WebSocket server |
| `graphql-server` | GraphQL endpoint |

## data (10)

| name | one-line semantics |
|---|---|
| `sql-db` | relational database (cylinder) |
| `nosql-db` | document/wide-column DB |
| `key-value` | KV store (Redis-style) |
| `document-db` | document store (Mongo-style) |
| `vector-db` | vector embeddings store |
| `cache` | in-memory cache layer |
| `object-storage` | S3-style blob storage |
| `data-warehouse` | analytical warehouse |
| `replica-db` | DB replica / read replica |
| `queue` | message queue (FIFO) |

## people (6)

| name | one-line semantics |
|---|---|
| `dev-avatar-1` | developer character, short hair, blue sweater |
| `dev-avatar-2` | developer variant, bun hair, purple sweater |
| `ops-avatar` | operations engineer |
| `pm-avatar` *(pending)* | product manager character — not yet generated |
| `end-user` | end-user, long hair, mint sweater |
| `ai-agent-avatar` | AI agent / bot character |

## actions (10)

| name | one-line semantics |
|---|---|
| `request-arrow` | outgoing request indicator |
| `response-arrow` | incoming response indicator |
| `retry` | retry / circular arrow |
| `encrypt` *(pending)* | encryption / lock+arrow — not yet generated |
| `decrypt` *(pending)* | decryption / unlock+arrow — not yet generated |
| `validate-check` | validation passed |
| `error-x` | error / failure |
| `success-check` | success / OK |
| `hash` | hashing / fingerprint |
| `sign` | digital signature |

## connectors (6)

Inline visual connectors. These are used inside HTML, not as standalone icons. Most arrow rendering is done by inline `<svg>` paths inside templates rather than these PNGs, but they exist for layout-heavy templates.

| name | one-line semantics |
|---|---|
| `arrow-right-dashed` | dashed arrow pointing right |
| `arrow-left-dashed` | dashed arrow pointing left |
| `arrow-bidir` | bidirectional arrow |
| `arrow-curve` | curving arrow |
| `fanout` | one-to-many splay |
| `junction-dot` | connection point |

## brands (15) — Simple Icons CC0 + 2 Gemini fallbacks

Authentic brand logos, pulled from the public `simple-icons` repo (CC0). `grpc.png` and `openapi.png` are Gemini-rendered fallbacks in our visual system because Simple Icons no longer hosts those slugs.

| name | brand |
|---|---|
| `postgres` | PostgreSQL |
| `mysql` | MySQL |
| `mongodb` | MongoDB |
| `redis` | Redis |
| `kafka` | Apache Kafka |
| `rabbitmq` | RabbitMQ |
| `nginx` | NGINX |
| `docker` | Docker |
| `kubernetes` | Kubernetes |
| `aws-lambda` | AWS Lambda |
| `github` | GitHub |
| `grpc` | gRPC |
| `graphql` | GraphQL |
| `openapi` | OpenAPI Initiative |
| `prometheus` | Prometheus |

## abstract (10)

| name | one-line semantics |
|---|---|
| `gear-cog` | configuration / settings |
| `lock` | secure / authenticated |
| `key` | secret / credential |
| `clock` | timing / scheduled / TTL |
| `brain-node` | AI / ML / reasoning |
| `lightbulb` | idea / hint |
| `cloud` | cloud / managed service |
| `magnifier` | search / inspection |
| `dashboard-meter` | metrics / monitoring |
| `clipboard-checks` | checklist / validation results |
