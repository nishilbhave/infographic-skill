# ByteByteGo-diagram — style guide

The visual system for every diagram this skill produces. One consistent look across all 5 templates, no themes, no toggles.

## 1. Aesthetic identity

Inspired by ByteByteGo's editorial infographics and the Streamline Plump illustration set. Friendly, chunky, illustrated — **not** corporate vector, not editorial blueprint, not minimal line-icon.

Hallmarks:
- Bright pastel swim-lane containers (mint / sky / lavender / peach / red).
- Solid black outlines with consistent 2.5px stroke weight.
- Chunky, illustrated icons with rounded geometry and (for characters) dot eyes + a small smile.
- Numbered solid-colored circles riding directly on flow arrows.
- Dashed black arrows for request/response paths.
- Dark navy code blocks (`#0B1220`) with light pastel syntax colors.
- White background. ByteByteGo wordmark top-right.

## 2. Canonical Gemini preamble (icon generation)

This is the prompt verbatim used to anchor the 80-icon set. Re-use it when regenerating any icon:

> "You are generating icons in a unified visual system inspired by Streamline Plump and ByteByteGo's editorial illustration style. Every icon: single subject, centered, square canvas, FULLY TRANSPARENT background. Soft pastel fills from this palette only: mint `#D5F5E3`, sky blue `#DBF1FF`, lavender `#E2DAFF`, peach `#FFE4D0`, white `#FFFFFF`. Solid black outline at consistent 2.5px stroke weight, smooth and rounded. Friendly chunky geometry with rounded corners. NO gradients. NO shadows. NO text. NO UI chrome. When faces appear, use two simple black dot eyes and a small smile."

**Generation discipline:**
1. Use Gemini Pro (`gemini-3-pro-image-preview`) — Flash drifts in stroke weight.
2. One Gemini chat session per batch (`conversation_id: bbgo-icons`) with `use_image_history: true` for every call after the first.
3. Aspect ratio always `1:1`.
4. Save to `~/.claude/skills/bytebytego-diagram/icons/<category>/<name>.png`.
5. Spot-check after each batch of 5. If drift appears, ask Gemini to "redo X — match the stroke weight of #1" inside the same session.

## 3. Color tokens

| Token | Pastel fill | Saturated accent | Primary use |
|---|---|---|---|
| green  | `#D5F5E3` | `#16A34A` | hero lane, "new way" in before/after, REST, success |
| blue   | `#DBF1FF` | `#0EA5E9` | secondary lane, GraphQL, broker container |
| purple | `#E2DAFF` | `#7C3AED` | tertiary lane, gRPC, advanced concepts |
| red    | `#FCE7E7` | `#DC2626` | ONLY for "old way" in before/after, errors |
| peach  | `#FFE4D0` | `#F97316` | warnings, optional fourth lane, warm accents |

Neutrals:
- ink `#0F172A` — body text, outlines, dashed borders
- ink-soft `#475569` — captions, secondary text
- code bg `#0B1220` — code blocks
- code text `#E2E8F0`, with `#93C5FD` (keys), `#A7F3D0` (strings), `#FCD34D` (numbers)

## 4. Typography

- Body & headings: `Inter, system-ui, sans-serif`.
- Code blocks: `JetBrains Mono, ui-monospace, Menlo, Consolas, monospace`.
- Title size: 44px / weight 900 / letter-spacing -0.02em.
- Lane pill: 18px / weight 800 / white text on saturated accent.
- Endpoint pills: 11px monospace / weight 700.
- Captions: 13.5px italic / ink-soft.

## 5. Composition rules

- Canvas width: **1200px** fixed (height auto via flex).
- Lane container radius: **24px**.
- Sub-box (Client / Microservices): white fill, **2px dashed `#0F172A` border**, **18px** radius.
- Numbered circles: **26px**, lane-accent fill, **2px white border**.
- Arrows: **2px** stroke, `stroke-dasharray="6 6"`, black, with `marker-end` arrow head.

## 6. Visual budgets (enforced by `scripts/lib/schema.js`)

| Constraint | Max |
|---|---|
| lanes in comparison-3col | 2 or 3 |
| clients per lane | 4 |
| microservices per lane | 2 groups, 6 endpoint pills each |
| steps per lane | 4 |
| code-block lines × cols | 6 × 60 |
| caption | 14 words |
| layers in layered-arch | 5 |
| items per layer | 6 |
| publishers / subscribers in pubsub | 4 each |
| broker topics | 4 |
| before/after items per side | 5 |

Over budget → `schema.validate` fails fast with a field path before render.

## 7. What this skill is NOT

- Not dark-mode capable (white bg only).
- Not theme-able beyond the 5 color tokens.
- Not a generic diagramming tool.
- Not based on `visual-explainer:generate-web-diagram`.
