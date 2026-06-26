# trade-maxxin — UI/UX Design & Build Plan (v1, single-operator)

> **Status: RATIFIED** by jack@terrene.foundation (founder) on 2026-06-26 — Decision Packet D1–D13 approved as recommended; this plan is the binding UI/UX input to `/todos`. This plan synthesizes five adversarially-reviewed design lenses into one coherent contract. All reviewer findings (critical/high/medium/low) have been applied to the body below, not appended.

---

## Design Thesis

> **trade-maxxin is a dense, dark-first professional instrument where every pixel of color carries exactly one meaning — risk-state, conviction, direction, gate-verdict, or disclosure-warning — and the chrome recedes so the decision, the book, and the verifiable audit record are what the eye lands on.** It reads like a Bloomberg terminal disciplined by Linear's typographic restraint and the immutability of an audit ledger — never a SaaS landing page. Density is a feature the founder wants; honesty (citations, named verdicts, proactive warnings, a verifiable chain) is enforced as *layout and structure*, not copy. The "discuss with me" channel reasons over the real proposal via an LLM call and can never place a trade.

### What already exists vs. what this plan adds

**Flow 07 is the IA + interaction contract** (the persistent 70/30 frame, the canonical component vocabulary B1–B7, the trust/disclosure patterns, the 5-state risk encoding D1, the conviction-meter rule D2, symmetric supports/risks D3, the anti-slop prohibition D4, and the seven named FLOW-GAPs). **This plan does not replace or contradict Flow 07 — it builds on it.** What this plan adds:

1. **Visual direction + a complete named-value design system** (the token spec Flow 07 D deliberately deferred).
2. **A concrete buildable frontend stack** (React + Vite SPA over the Nexus HITL contract).
3. **A 9-screen inventory with low-fidelity wireframes** mapping B1–B7 to the journeys.
4. **The behavioral/real-time UX contract** (discuss turns, stream-of-thought, citation drill-down, per-surface live-state sets).
5. **Accessibility, responsive posture, and the standing anti-slop guardrail loop.**
6. **The consolidated founder Decision Packet** (all open decisions, one pick each) and the **V1 UI build-wave sequence** for `/todos`.

### Persona scheme pin (load-bearing — read before any persona tag below)

Persona letters follow **Flow 01's canonical header** (normalized 2026-06-26, single source of truth = `specs/10-product-value.md §5`):

**A**=Crypto-Native/Active Trader · **B**=Systematic Intraday Quant · **C**=Active Swing Trader · **D**=Macro/Thematic Discretionary · **E**=Conservative ETF/Asset Allocator · **F**=Fund LP. **The Founder** is a *named role* (the v1 single-operator who embodies all six at once).

> **Brief correction for `/todos` (carry forward):** Flow 07's body and Flow 01's persona→flow map-table both still carry the **stale pre-2026-06-26 lettering** (B=Crypto, C=Quant, D=Swing…, plus a phantom "G"=Fund LP). Two specific inherited bugs were corrected in this plan and should be fixed at their source so the artifacts converge:
> - **Flow 07 line 218** misattributes the cross-session thesis-journal to "Persona-E"; it belongs to **Persona D (Macro)** — confirmed by Flow 01 line 400 ("a thesis journal with AI memory") and line 669 ("Thesis journal + AI memory persistence (Persona D)").
> - The "AI-hypotheses-consistently-wrong / visible-hit-rate" churn defense belongs to **Persona C (Swing)**, not "Persona D"; "it got smarter without me coding it" is the **Founder's** happiness #3.

---

## 1. Visual Direction & Design System

This is a **token specification**, not a mockup. It produces the design-token file (`tokens.json` / CSS custom properties) and the Tailwind `@theme` the React SPA consumes. The Nexus contract is unchanged — these are presentation tokens over the same handler/websocket surface.

### 1.0 Art direction & anti-slop posture

**Three reference points:** (1) **Bloomberg / a professional EMS** — information density as a feature (Founder + Persona A/B want terminal-style density, `specs/10 §5.1/§5.2`); (2) **Linear / Vercel-dashboard restraint** — typographic discipline, calm chrome, density without 1990s noise; (3) **A printed risk report / audit ledger** — the trust surface (the Audit Anchor B5, the gate-verdict row C1, the leakage/decay banners C4) reads as an immutable financial record. Persona F's "I could independently audit that the strategy executed exactly as described" is the north star for the audit surface.

**Anti-slop, answered fingerprint-by-fingerprint (Flow 07 D4):**

| Slop fingerprint | What we do instead |
|---|---|
| Purple→blue gradients, neon-as-chrome | **Zero gradients in chrome.** A near-monochrome ink ramp carries 100% of the surface; the only saturated color is *semantic* (risk / conviction / direction / verdict / warning). |
| Uniform `rounded-2xl` on every card | **2px / 4px radii only**; Book table rows have **0px** radius. Sharp, instrument-grade. No `rounded-2xl` token exists. |
| `shadow-lg` everywhere | **Elevation by 1px border + bg-step.** Exactly **one** real shadow value exists, used on ≤4 component types (slide-over, modal, KILL menu, chain-verify popover). |
| `transition-all 300ms` | Motion **allowlisted to 4 moments** (§1.5); everything else `transition: none`. No `transition-all` token. |
| Everything-centered marketing layout | **Left-aligned, grid-anchored, top-down.** 70/30 frame is law; numbers right-align with tabular figures; only empty-states and modals center. |
| Inter at `600` everywhere, no scale | A **defined modular scale** (§1.2), a tabular/mono family for numerics, weight used *semantically* (600 reserved for exactly two things). |

**Verdict against the slop detector: 0 of 6 fingerprints present by construction.**

### 1.1 Color system

**Posture: dark-first; light is a [PHASE-2+] theme-map addition.** Dark-first because the founder lives in terminal-style dense surfaces, a dark ground maximizes semantic-color signal against minimum chrome, and it suppresses the marketing-bright look D4 forbids. Tokens are **theme-keyed and density-tier-keyed** so light + per-persona density are config additions, never rebuilds (the "data-driven, not hard-coded" mandate, FLOW-GAP 07-7).

**Contrast: WCAG 2.2 AA floor.** All text ≥4.5:1 (≥3:1 for ≥18px/bold and non-text state indicators). The two safety-bearing semantic colors (risk-breaker, direction/P&L) MUST hit **≥4.5:1 against `ink.000` AND ≥3:1 against `ink.050`**, verified at token-build time. **Color is never the sole encoding** — every risk state pairs color + text label + shape; every P&L sign pairs color + `+/−` + ▲/▼ glyph; conviction pairs neutral pips + numeral.

#### 1.1a Neutral / ink ramp (carries the whole non-semantic surface)

Cool-neutral (~220° hue, low chroma) so warm semantic colors pop. 12 steps:

| Token | Hex (dark) | Use |
|---|---|---|
| `ink.000` | `#0B0E14` | App background (deepest ground) |
| `ink.050` | `#11151D` | Panel/card bg (the +1 step that replaces shadow) |
| `ink.100` | `#161B24` | Row bg, input wells, static skeleton blocks |
| `ink.150` | `#1C2430` | Hover row, table header, chart zero-baseline |
| `ink.200` | `#26303D` | Borders, 1px hairlines |
| `ink.300` | `#374350` | Stronger border / disabled fill |
| `ink.400` | `#4C5A69` | Disabled text, faint glyphs, **empty conviction pip** (see 1.1b) |
| `ink.500` | `#697787` | Tertiary text, timestamps, flat/zero direction |
| `ink.600` | `#8A97A6` | Secondary text, labels |
| `ink.700` | `#AEB9C6` | Body text (default) |
| `ink.800` | `#D2DAE3` | Emphasis text, numbers, filled conviction pip |
| `ink.900` | `#F0F3F7` | Headings, single brightest text |

**Rule:** chrome uses `ink.*` only. "Standing out" steps the neutral bg or adds a 1px `ink.200` border — never a colored glow, never a shadow.

#### 1.1b Semantic colors (the ONLY place hue carries meaning)

**Risk-breaker 5-state (D1 — fixed encoding, renders identically in top bar, B7 banner, every Book section):**

| State | Token | Hex | Shape | Label (verbatim) |
|---|---|---|---|---|
| `NORMAL` | `risk.normal` | `#3FB57A` | ● dot | "Normal" |
| `CAUTIOUS` | `risk.cautious` | `#E0B341` | ◐ half | "Cautious" |
| `RESTRICTED` | `risk.restricted` | `#E5893D` | ▲ triangle | "Restricted — close-only" |
| `HALTED` | `risk.halted` | `#E5484D` | ■ square | "Halted" |
| `RESUME_PENDING` | `risk.resume` | `#7A8290` | ⏸ pause | "Resume pending" |

> **Asymmetry made legible (D1):** downward transitions (auto-tightening) animate amber→orange→red; the upward `RESUME_PENDING → CAUTIOUS` transition is a deliberate user ceremony in the on-hold neutral, never auto-greening to `NORMAL`. The desk tightens itself; only you resume.

**Direction / P&L (the Book, B3):**

| Concept | Token | Hex | Non-color encoding |
|---|---|---|---|
| Long / positive | `dir.long` | `#3FB57A` | `+` prefix, ▲ |
| Short / negative | `dir.short` | `#E5484D` | `−` prefix, ▼ |
| Flat / zero | `dir.flat` | `ink.500` | `0` / `—`, no glyph |

**Gate verdict (C1 — always named, never silent):**

| Verdict | Token | Hex | Treatment |
|---|---|---|---|
| `PASS` | `verdict.pass` | `#3FB57A` | green + disposition string (`PASS (downsized 2.4%→1.8% by stress-correlation cap)`) |
| `HELD` | `verdict.held` | `#E0B341` | amber — "awaiting your approval" |
| `REJECT` | `verdict.reject` | `#E5484D` | red + **named failing gate** (`Failing gate: asset_class_cap`) — a bare REJECT is structurally forbidden (`specs/07 §9`) |

**Conviction (D2 — 0.0–1.0, NEVER a price target):** a **neutral 5-pip meter** + numeral (`●●●●○ 0.72`). Per the reviewer fix: **color MAY tint the pip fill** (per D2/D4 conviction *is* a sanctioned semantic-color carrier), **but the discrete pip-count AND the numeral are the load-bearing non-color channels — color is never the sole encoding.** Deliberately **NOT a red→green gradient** (which would falsely imply directional certainty, the confusion D2 forbids). **Empty pips are pinned at `ink.400`, not `ink.300`** (the reviewer fix: `ink.300` on `ink.050` fails the ≥3:1 non-text-indicator floor; `ink.400` clears it), and the **numeral is the guaranteed-legible fallback** so conviction never depends on pip contrast alone. Filled `ink.800` / empty `ink.400` are added to the token-build-time contrast-verification list alongside risk/direction.

**Warning / disclosure (C4 — proactive, plain-language, pause-first):**

| Warning | Token | Hex | Pairing |
|---|---|---|---|
| Leakage self-flag | `warn.leakage` | `#C065C8` (the ONE violet — semantic warning only, never chrome/gradient) | icon + plain-language DCLR translation |
| Alpha-decay | `warn.decay` | `#E5893D` | shows the auto-de-risk already taken |
| Stale data | `warn.stale` | `#E0B341` | last-known value + timestamp + clock glyph |
| Dead-man's / unknown | `warn.unknown` | `ink.500` | "Leakage status: UNKNOWN. Retrying" — errored probe ≠ green pass (`specs/06b §4`) |

The single violet for leakage is deliberate — it is the moat-made-visible (C4), the rarest/highest-trust signal, so it gets a hue appearing nowhere else. It satisfies D4 because it carries meaning and never appears as decoration or gradient.

**Shared-hue collisions — resolved by the non-sole-encoding rule, NOT by "never co-occupy"** *(reviewer fix applied)*:

- **Green/red region-separation holds:** `risk.normal`/`dir.long` share green and `risk.halted`/`dir.short` share red *by convention* (green=good/risk-on, red=loss/stop). Risk lives in the top-bar/banner; direction lives in Book rows — structurally separate frame regions, so the shared hue is reinforcement.
- **Amber/orange DO co-occur — and are resolved by label+shape, not non-co-occurrence.** `risk.cautious` == `verdict.held` == `warn.stale` all use `#E0B341`, and a HELD verdict row + a CAUTIOUS breaker banner + a stale-data flag **can all be on one Decision Packet at once.** Likewise `warn.decay` == `risk.restricted` (`#E5893D`) can co-render. **Resolution (the rule already mandated for risk-states, extended verbatim):** every amber/orange instance MUST carry its distinguishing **label + shape** so the shared hue is never the sole differentiator — CAUTIOUS = ◐ + "Cautious"; HELD = "awaiting your approval" + verdict tag; stale = clock glyph + timestamp; decay = "de-risk already taken" text. The shared amber/orange is **reinforced-by-label, not relied-on-alone.**

**One functional accent (`accent.primary` `#4D8FD6`, desaturated steel-blue):** used **only** for the single primary action (APPROVE fill), active-nav indicator, focus ring, and selected-row marker. Not a brand gradient, not multi-card, not neon. **`accent.primary` means exactly one thing: "interactive affordance."**

#### 1.1c Attribution layer (CRITICAL-trust, C4) — NO hue collision *(reviewer fix applied)*

AI-generated content must be distinguishable from system facts. The earlier draft reused `accent.primary` as the AI-attribution register, colliding with its interactive meaning. **Resolved (Option A):** AI reasoning is distinguished **structurally with zero hue** —

- **LLM reasoning ("the desk's" thesis, discuss answers):** a **2px neutral `ink.300` left-rule (hairline, no hue)** + a "desk" tag + a subtly distinct well (`ink.050`). Three encodings (container step + label + neutral rule), zero collision with `accent.primary`.
- **Computed classical signals** (quant alignment, sizing): neutral `ink.*`, a "computed" tag.
- **Deterministic gate verdict:** the verdict color + a "gate" tag; visually the most authoritative.

The user always knows which layer is speaking, and `accent.primary` stays the sole interactive color.

### 1.2 Typography

**Two variable families, both with tabular figures.** **[V1] ships the open pair:** **Inter** configured with `font-feature-settings: "cv05","cv08","ss01"` + forced `"tnum" 1` (UI sans), paired with **IBM Plex Mono** (or `JetBrains Mono` fallback) for all numerics — the Book, prices, sizes, the `asset_class::symbol@venue` grammar, the Audit Anchor record, hash-chain output, conviction numeral. **Every numeric context forces `font-variant-numeric: tabular-nums`** even in the sans, so P&L columns align — non-negotiable for a professional P&L book. Configured Inter is NOT the slop fingerprint ("Inter as unconfigured default"); we have a real scale + forced tabular-nums + disciplined weight.

**Type scale (modular ratio ≈1.20, 13px base — density is a feature):**

| Token | Size/LH | Use |
|---|---|---|
| `text.xs` | 11/16 | Timestamps, captions, instrument-ID seam, audit field labels |
| `text.sm` | 12/18 | Book rows, secondary labels, discuss metadata |
| `text.base` | 13/20 | **Body default** — thesis text, discuss answers, packet bullets |
| `text.md` | 15/22 | Packet sub-headers, section titles |
| `text.lg` | 18/26 | Packet instrument header, panel titles |
| `text.xl` | 24/30 | The Book's big numbers (total equity, day P&L) |
| `text.2xl` | 32/38 | The one hero number (total NAV), modal titles |

**Weight discipline:** `400` body, `500` labels/emphasis, **`600` reserved for exactly two things** — the single primary action label and the *active* risk-state label in the top bar. `700` only for `text.2xl` hero numbers. **Density rules:** body line-height ≤1.55; table rows 28px tall with 12px text; no paragraph in the Book region; the Discuss panel relaxes to `text.base`/1.55 (a reading surface).

### 1.3 Spacing / density / grid

**Base unit 4px;** scale `1=4 … 12=48`, no off-scale values. **The 70/30 frame is law (Flow 07 A1):** 70% main (decision/Book), 30% right context panel (Discuss/drill-down, collapsible), left nav = 56px icon rail (expandable 200px), top bar = 44px.

**Two density tiers** (same language, only density changes):

| Tier | Where | Row height | Padding | Body |
|---|---|---|---|---|
| **Dense** | Book (B3), Decision Queue, Audit explorer, gate tables | 28px | 8px V / 12px H | `text.sm` 12px |
| **Roomy** | Discuss (B2), packet thesis, outcome card, banners | prose | 16–24px | `text.base` 13px/1.55 |

**D3 symmetry is a grid invariant:** `key_supports` and `key_risks` render in two equal-width, equal-vertical-weight columns (or stacked with identical styling) — risks are never a collapsed footnote (`recommendation-quality.md` MUST-3 baked into the grid). The instrument-ID seam (`EQUITY::AAPL@ALPACA`) is always present on a position row so "seamless" never means "ambiguous about which engine/venue owns this."

### 1.4 Data-viz language (restrained, honest, no chartjunk)

- **Sparklines:** single 1.5px stroke, no axes/fill/gradient; line is `ink.600`, only the endpoint dot is `dir.*` so 200 sparklines don't become a color riot.
- **P&L curve:** single stroke on a faint `ink.150` zero-baseline; area-fill only as 6%-opacity direction tint, never a gradient. Drawdown breach annotated with a `risk.restricted` marker + plain-dollar label.
- **Per-engine book:** small-multiples — Crypto · FX · Equities/ETFs, *identical chart style across all*, only data differs; a crypto-engine fault renders that panel stale/error without touching the others (separation made visible).
- **Conviction meter (D2):** the 5-pip discrete meter — NOT a continuous gauge or price-target dial. Discreteness is the honesty.
- **Autonomy gauge (B6):** a horizontal 0→4 **rung ladder** (not a speedometer — momentum/auto-advance is forbidden; advance is human-only). Gate-progress rows render `current | threshold | met?`; unmet shows the shortfall with **no override affordance**.
- **Audit chain (B5):** a vertical ledger of monospace records; "Verify chain integrity" runs `chain.verify_chain_integrity()` → `Chain intact — N anchors verified, zero mismatches` (`verdict.pass`) or names the tampered anchor (`verdict.reject`). No decorative "blockchain" viz.
- **Chartjunk prohibitions:** no 3D, no drop-shadows on data, no meaning-bearing gradient fills, no >2 series without a legend, no animated chart entrances, chart color is `dir.*`/`risk.*`/`ink.*` only.

### 1.5 Motion (allowlisted to 4 moments; everywhere else `transition: none`)

1. **Stream-of-thought progress** (decision cycle): sequential reveal of step lines, ≤150ms each, ease-out. NOT a spinner.
2. **Risk-banner / top-bar state transition:** color+label cross-fade 200ms ease-out + a *single* attention pulse (not a loop). Upward `RESUME_PENDING→CAUTIOUS` gets the same single transition.
3. **Live fills / position deltas:** affected Book row flashes bg *once* to `dir.long`/`dir.short` at 12% opacity, decaying over 400ms. One flash, not a loop.
4. **Right-panel slide-over:** 180ms ease-out slide (the one component carrying a real shadow).

**Prohibited:** `transition-all`, global hover-scale, bounce/elastic/spring easing, looping animations (except a single "live" heartbeat dot on the ws-connected indicator), skeleton-shimmer gradients (skeletons are static `ink.100` blocks), page-transition animations. **`prefers-reduced-motion` collapses moments 2/3/4 to instant; moment 1 becomes a static step list** (the information survives). Easing tokens: `ease.out = cubic-bezier(0.16,1,0.3,1)`, `ease.inout = cubic-bezier(0.4,0,0.2,1)`. No spring, no bounce.

### 1.6 Iconography + elevation

**Iconography:** minimal single-weight line icons (1.5px stroke, 16/20px grid — Lucide/Phosphor line). Nav rail: one icon per destination. State icons pair with every color (the non-sole-encoding rule).

**The KILL control** (top bar, always reachable — Flow 07 A2/F3): a `⏻` power glyph, strongly containered (filled well + divider + the power glyph), findable in <1s. **On the red-reuse question** *(reviewer fix, Option (b) chosen):* the KILL control keeps red but is **unmistakably a CONTROL, not a STATE**, by its container treatment (filled well + divider + power glyph) — and we **explicitly document that the KILL red and `risk.halted` red are the intentional same hue** because "red = stop/danger" is the shared trading-desk convention (the same argument as `dir.short`/`risk.halted`). The container treatment is what disambiguates control-from-state at a glance.

**Elevation — 3 levels, almost shadow-free:**

| Level | Mechanism | Used by |
|---|---|---|
| `elev.0` | `ink.000`, no border | App ground |
| `elev.1` | `ink.050` + 1px `ink.200` | Panels, cards, Book, packets — **border + bg-step, NOT shadow** |
| `elev.2` | `ink.100` + 1px `ink.300` + the **one** shadow (`0 8px 24px rgba(0,0,0,0.45)`) | Slide-over, modals, KILL menu, chain-verify popover only |

Exactly one shadow value, ≤4 component types — the structural inverse of "shadow-lg on every card."

### 1.7 Token delivery & the [V1]/[PHASE-2+] boundary

**[V1] ships:** the dark theme; full `ink.*` ramp; all semantic tokens (`risk.*`, `dir.*`, `verdict.*`, conviction, `warn.*`, `accent.primary`, the neutral attribution layer); both type families + scale; 4px spacing; two density tiers; data-viz set; 4 motion moments; icon set + 3-level elevation.

**[PHASE-2+] (designed-for, NOT built):** the light theme token-map; per-persona density/feature scoping (Persona E "extreme simplicity" vs Persona A full crypto density). Tokens are theme-keyed + density-tier-keyed so both are config additions. **`/todos` MUST NOT build multi-tenant render scoping in v1.**

> **[V1] verification-scope note** *(reviewer fix applied):* v1 verifies WCAG-AA on the **dark ground only.** The Persona-E "extreme simplicity" surface and its light-theme contrast pass are **[PHASE-2+] and unverified in v1** — the semantic hues (shared green/red, leakage violet) **WILL need re-tuning for a near-white ground** before the light theme ships (some may not hold 4.5:1 on `#FFF`), tracked as a PHASE-2+ token-map task. The founder *does* exercise the conservative-ETF facet in v1 on the same dense dark terminal (which is correct for the founder-who-is-also-the-degen), so the Persona-E surface is genuinely untested until PHASE-2+.

**CLI/MCP channel note (Flow 07 G):** *(reviewer fix — contract-pinned, not "nearest")* the CLI renders these tokens as ANSI via an **explicit pinned token→ANSI map** that **guarantees the 5 risk states, the 3 verdicts, and the warn family each get a distinct ANSI index** — NOT "nearest ANSI" (which could collapse `risk.restricted` orange and `risk.halted` red, or the amber family, to one index and silently drop a semantic distinction the web preserves). Where two web hues would collide to one ANSI index, **the label + shape is the load-bearing differentiator** (the same non-sole-encoding rule, applied to the channel-parity-on-disclosure contract). MCP returns the semantic *values* as structured fields, not styling. The design system's job for those channels is to guarantee the semantic encodings survive on all three surfaces.

---

## 2. Frontend Architecture & Tech Stack

The whole surface consumes the Nexus HITL contract (`04-nexus-api-ux.md`): one handler registration → API + WebSocket, with the Decision Packet / verdict / audit anchor as one typed contract. **v1 = single-operator (founder).** We build the web surface + the Nexus HITL channel contract; CLI/MCP ride the same contract and follow; mobile is the minimal kill-switch surface only. We make the nav/panel/packet set data-driven by a render-scope config (so Phase-2 is a config addition) but **do not build the scoping itself.**

### 2.1 Framework — React 19 + Vite SPA (not Next.js) [V1]

**Pick: React 19 + Vite, a pure client-rendered SPA** behind Nexus's JWT auth, served as static assets from the same origin as the Nexus API/WebSocket port.

**Why Vite, in business terms:** Next.js exists to make *public, SEO-indexed* pages render fast server-side. trade-maxxin is the opposite — one logged-in person's private instrument: no page Google should index, no anonymous first paint, no SEO; every screen needs the JWT session before it shows a real number. Adopting Next.js means operating a **second server runtime** (Node + RSC + its own auth-on-server story) alongside the Nexus Python server that already owns auth, sessions, and the WebSocket — two backends to keep in parity for zero first-paint benefit. **Nexus owns the server; the frontend is a static SPA it serves. One backend, one auth surface, one deploy.**

**This buys:** a single auth boundary (`NexusAuthPlugin.basic_auth` is the only place a session is minted/validated); a first-class persistent WebSocket (an SPA owns one long-lived client connection cleanly; Next.js's server-component model fights it); fast, boring local dev/build (fewer cross-file invariants to hold, per the capacity budget).

**Honest con:** no SSR, so the *first* load shows app-shell + skeletons while JS boots. For a daily-use instrument the founder keeps open, this is the right trade — but **TTI discipline is on us** (§2.7 budgets): route-level code-splitting + an instant app-shell render (top bar + nav + KILL paint before any data).

**Routing: TanStack Router** (type-safe, first-class search-param state) — Flow 07's drill-downs (which audit anchor / engine section / packet) are naturally URL state; TanStack types those params end-to-end so a deep-link to an audit anchor is typed, shareable, reload-survivable (Flow 07 B5 + C3 "reachable from every trade"). [V1]

### 2.2 Language / styling — TypeScript strict + Tailwind v4 behind a constrained semantic-token layer [V1]

**TypeScript strict, no `any`** — the Nexus contract is a typed contract rendered three ways (§2.8); strict TS is what makes that safe.

**Tailwind v4 — but NOT raw utility soup.** A thin **semantic design-token layer** sits between Tailwind and every component — the explicit anti-slop defense. The slop fingerprints *are literally Tailwind defaults reached for by reflex*; we disarm them at the token layer:

- **Color carries meaning only.** The Tailwind theme is stripped to the `ink.*` chrome scale + exactly the §1.1b semantic tokens. **No decorative accent, no gradient utility, no neon** exists in the theme — color-as-decoration becomes *impossible by construction*.
- **Density tokens, not rounded-marketing tokens.** Tight spacing/type scale; radius capped at the small instrument radius (no `rounded-2xl` token); elevation as hairline borders + one surface tier; motion tokens reserved for meaning-bearing state changes (no global `transition-all`).
- **Components consume tokens, never raw utilities for semantic things.** A risk badge reads `riskState→token`, never a hand-picked hex — so the encoding renders *identically* in the top bar, the Risk banner, and every Book section (D1).

**Enforcement:** a lint rule banning arbitrary color hexes + the gradient / `shadow-lg` / `rounded-[3-9]xl` utilities in component files. The discipline lives in the theme config (one reviewable file) + the lint rule, not in 200 component files. **Honest con:** Tailwind's reputation *is* the slop signature, so the mitigation only works if the lint rule is mechanical, not aspirational — it ships as part of the styling shard.

### 2.3 Component library — Radix Primitives + shadcn-as-source (own the components) [V1]

**Pick: Radix UI primitives for behavior; shadcn/ui as a *starting-point source copy* we then own and density-tune.** No packaged kit (MUI/Chakra/Ant), and shadcn is **not** an upstream dependency.

Flow 07 demands bespoke components with no off-the-shelf equivalent — the Decision Packet (B1), Sourced-Evidence Expansion (B4), Audit Anchor with chain-verify (B5), Autonomy gauge (B6), Risk banner (B7). A packaged kit carries the rounded-2xl/shadow aesthetic we ban and resists deep restyling. Radix gives the hard part free — accessible, keyboard-navigable, focus-trapped primitives (dialog for KILL confirm, popover for evidence drill-down, tooltip for staleness, tabs for engine sections). Because the components are *our source*, the slop signature never enters (we delete the default `rounded-2xl`/`shadow` on paste).

**Critical-trust components are build-your-own on Radix:** the KILL switch (Radix Dialog for confirm; the 4-level menu + latency guarantee are our logic) and the Audit Anchor "Verify chain integrity" (runs `chain.verify_chain_integrity()` via a Nexus handler). **Honest con:** owning the components means maintaining them — but a kit means fighting its aesthetic forever *and* still building the five bespoke trust components anyway. Owning is lower total cost.

### 2.4 Charting + data grid — TradingView lightweight-charts + TanStack Table/Virtual [V1]

**Charting: TradingView `lightweight-charts`** — canvas-based financial chart engine built for fast pan/zoom over dense series and live streaming (`pnl.mark`/`position.delta`). visx (SVG/D3) is beautiful for bespoke statistical viz but SVG node counts make dense streaming sluggish; uPlot is faster but bare (no native candle/crosshair/price-scale). The desk has **no price target** (`specs/04 §2` C-LLM-FIRST-3), so we draw *observed facts* (price, fills, the bracket stop level) — never an AI prediction; the honesty constraint is satisfied naturally. **[V1] minimal** — price + fills + stop; richer indicator overlays are [PHASE-2+]. **Caveat:** lightweight-charts is permissively licensed but carries a TradingView attribution requirement (a small mark) — a non-issue for a single-operator instrument, flagged for Phase-2 productization.

**Data grid: TanStack Table (headless) + TanStack Virtual** — not AG-Grid. The Book (B3) needs custom cell rendering (risk-state coloring, stale tag, venue-offline, per-venue worst-case loss), virtualization for many rows, and identical design language across engine sections. AG-Grid ships a heavy foreign theme + an enterprise license we don't need; headless TanStack owns sorting/grouping/column logic while *we* own every pixel — the Book renders in our token layer at the exact density and semantic coloring Flow 07 mandates. The bespoke cell states make custom rendering inevitable anyway.

### 2.5 Data & state layer — TanStack Query + a typed WebSocket that writes into the cache [V1]

**Server state: TanStack Query.** Every Nexus read handler is a `useQuery`. **One API call per component** — the Book's top-line, each engine section, the audit explorer, the evidence drill-down are *separate* components with *separate* queries and *separate* skeletons, never one mega-fetch. Every data component renders a skeleton (the "Desk is working…" stream-of-thought, Book skeleton rows, audit "loading record…").

**Real-time: a single typed WebSocket client mapping Nexus events → Query cache mutations** (the load-bearing integration; we patch, never refetch):

| Nexus event | Cache action | UI effect |
|---|---|---|
| `position.delta` | patch the position row | live book row updates in place |
| `pnl.mark` | patch total + per-engine P&L | live P&L tick, no flicker |
| `fill.received` | patch position + append fill; clear "submitting" | sub-second fill confirmation (A/B churn defense) |
| `proposal.created` | prepend the Decision Queue | "new proposal" surfaces at top |
| `proposal.executed`/`.rejected` | resolve optimistic state on the packet | confirmation, no surprise |
| `regime.changed` | patch Risk banner + macro context | regime tag updates; may trigger a disclosure banner |

**Optimistic vs confirmed (the trust-critical decision):** **APPROVE/MODIFY/REJECT are CONFIRMED, never optimistically applied to the book.** The single most permanent churn trigger (Persona C surprise trade) means we **never show a position as live before the server confirms the fill.** On APPROVE we optimistically flip *the packet's own UI* to "submitting…" (immediate feedback, no double-press) — but the **Book and P&L only change when `fill.received` arrives.** Optimism is scoped to the action's local affordance, never to portfolio reality.

**MODIFY re-validates server-side before sending:** a modified `OrderIntent` round-trips through the gate's `dispose()` and the **new verdict renders before submission**; a MODIFY that breaches a cap renders the named failing gate, never a silent clamp. This is `03-daily-desk-and-discuss-loop.md` **FLOW-GAP-2** (MODIFY re-validation round-trip) territory — referenced, backend not re-spec'd here.

**The Discuss channel routes to an LLM call, never a cache lookup or intent table (LLM-FIRST invariant).** "discuss with me" posts to the Nexus `discuss` handler relaying to the Kaizen desk — no client-side keyword routing, no intent classification, no canned dispatch. Variant proposals carry a "Promote to a decision packet" affordance — the channel renders proposals but **never executes**.

**Local UI state** (panel collapsed, active tab, discuss draft): `useState` + URL state. **No Zustand/Redux in v1** — there is no global app state a single-operator desk needs beyond server state + URL state + ws-connection status (a tiny context, §2.6). [PHASE-2+]: a small Zustand store for "active persona mode" is the natural home if multi-mode render-scoping lands — designed-for, not built.

### 2.6 Real-time architecture [V1]

The WebSocket is the desk's nervous system; its failure modes are trust events, not glitches.

- **Reconnection: bounded exponential backoff + jitter** (1→2→4→8s cap), **re-subscribe** on reconnect. Connection status is a small React context (`live`/`reconnecting`/`offline`) consumed by a persistent top-bar indicator.
- **SSE/polling fallback — Nexus event-broadcast maturity is VERIFY-AT-BUILD (marked inference).** `04-nexus-api-ux §4.2/§10-gap-1` flag (honestly, as inference) that some Nexus builds *log* events to bounded history while real-time fan-out is the newer transport; the installed-build behavior is unverified. **Disposition:** one `LiveFeed` interface with two implementations — primary `WebSocketFeed`, fallback `PollingFeed` over `app.get_events(session_id)`. **At `/implement` the FIRST real-time shard MUST pin `kailash-nexus` and run the Tier-2 latency test** (open a ws client, write a Position row, assert `position.delta` within budget). Components consume `LiveFeed`, not the socket directly, so this is a wiring choice, not a redesign risk.
- **Dead-man's-switch surfacing** (`specs/10 §8.3` C6): a *backend* heartbeat that reduces exposure when a dependency dies — the UI MUST surface its state proactively in plain language ("a data dependency went dark; the desk paused new entries — this is your safety switch, not a malfunction"), KILL remains reachable. The frontend renders state; it does not implement the switch.
- **Stale-data tagging (never silent).** If `pnl.mark`/`position.delta` stops past a threshold, OR the socket is reconnecting/offline, affected surfaces render the **stale state**: last-known value + timestamp + a visible "data may be stale" tag. Per-venue `venue-offline` and `breaker-restricted` states render distinctly. Discuss answers citing a stale source carry the staleness flag inline. **A confidently-rendered stale number is a trust violation; the tag is mandatory.**

### 2.7 Performance budgets — the lag-is-churn discipline [V1]

Persona A/B abandon on execution-lag/stale data; these are trust requirements.

- **TTI (authenticated shell interactive): < 2.0s.** App shell (top bar + nav + KILL reachable + skeletons) paints **< 800ms**; the **KILL switch is interactive in the first paint** (never waits on data).
- **Dense-Book render: 60fps** scroll (~16ms frame); initial Book paint (skeleton→data) **< 500ms** after the query resolves. Virtualization keeps DOM node count flat.
- **WebSocket → paint latency: < 100ms** from socket receipt — we patch single rows (not refetch) and the React Compiler memoizes so only changed nodes re-render.
- **Bundle:** route-level code-splitting (Audit explorer, Evolve, charting all lazy-load via `React.lazy`); initial bundle = desk shell + Decision Queue + Book only; target initial JS **< 250KB gzipped**.

### 2.8 How it consumes the Nexus contract — one typed contract, rendered (eventually) three ways [V1 web; CLI/MCP PHASE-2+]

The IA principle: **one underlying contract, three renderings.** The Decision Packet, gate verdict, and audit anchor are **one typed contract** (`specs/04 §9.2` packet + `specs/07 §2` verdict + `specs/09 §6.1` anchor).

- **The typed contract is a build OBLIGATION this plan creates** *(reviewer fix — no phantom codegen):* we define the `DecisionPacket` as **ONE hand-authored TypeScript type co-located with, and asserted against, the Nexus handler return shape via a contract test** (the handler's dict keys must match the TS type at CI). v1 builds the TS type + the contract test; **automatic schema-gen from handler signatures is [PHASE-2+] hardening, not a v1 dependency.** The type carries header (instrument/asset-class/horizon/conviction), the gate-disposed size (post-clip, never the raw LLM ask), thesis (**no `price_target` field** — it literally cannot render one), `key_supports[]` and `key_risks[]` *with equal weight* (D3 is a type-and-layout invariant), each bullet carrying `evidence_refs` (FLOW-GAP 07-2), the `RiskVerdict` row (**a `REJECT` with no `failing_gate` is a type error we forbid**), the quant-alignment row, and the debate row.
- **Channel parity on disclosure is a contract guarantee:** citations, gate verdict, conviction, leakage/decay warnings, and the audit anchor render on every channel because they're *fields on the typed contract* — a channel physically cannot drop them without dropping a typed field.
- **Execution is NEVER on the MCP surface — and the frontend respects the same boundary.** `submit_order` is not an MCP tool. The web frontend's only path to capital is the HITL APPROVE on a packet → `approve_proposal` → PACT `evaluate` → governed execution. The Discuss channel cannot execute (only "promote to a decision packet"). There is no frontend code path from chat, MCP, or any side channel to `submit_order`.
- **AI output is attributed and distinguishable:** the contract tags each field's source layer — LLM `reasoning_trace` → "the desk's reasoning"; classical values → "computed"; gate verdict → "deterministic" — a rendering rule driven off source-tagging, not per-component judgment.

---

## 3. Screen Inventory & Wireframes (v1)

Every screen renders inside the persistent frame (drawn once, then assumed). **AI-authored text is marked DESK and visually distinct from system facts** (the attribution invariant). Conventions: `◉` rung · `●` live/filled · `○` empty · `⏻` KILL · conviction `●●●●○ 0.72` · `[BUTTON]` primary · `(button)` secondary · `·link·` tertiary.

### The persistent frame [V1]

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ trade-maxxin   │ ◉ Autonomy: Rung 2 · HITL │ ● Risk: NORMAL │              [ ⏻ KILL ▾ ]     │ ← top bar (always-on globals)
├──────────┬───────────────────────────────────────────────────────────────┬─────────────────┤
│ LEFT RAIL│  MAIN REGION (70% — context-dependent per screen)              │ DISCUSS / DETAIL │
│ ▸ Desk   │                                                                 │ (30%, collapses) │
│ ▸ Book   │                                                                 │  💬 binds to the │
│ ▸ Discuss│                                                                 │  packet/record   │
│ ▸ Evolve │                                                                 │  in main; slides │
│ ▸ Autonomy                                                                 │  in on drill.    │
│ ▸ Audit  │                                                                 │                  │
│ ─────────│                                                                 │                  │
│ ● 1 new  │                                                                 │                  │
└──────────┴───────────────────────────────────────────────────────────────┴─────────────────┘
```

The three top-bar facts (rung · risk · KILL) are persistent because every journey depends on them being one glance away (Flow 07 A1). KILL is a top-bar dropdown (4-level menu, Screen 9). The rail bottom carries the single ambient signal — "N new packets."

### SCREEN 1 — Desk / Decision Queue (default landing) [V1]
- **Serves:** the **Founder (Persona C-swing facet)**. Happiness: *"It found the trade I'd have half-noticed and already shows me the downside and the size."* Avoids: high-volume low-precision noise. **Journey:** Flow 03 Step 1. **Composes:** B1 (queue form), B7 (top bar), stream-of-thought.

```
┌─ MAIN: DECISION QUEUE ───────────────────────────────────────────────┐
│  Today · 3 proposals ranked by conviction × edge          ⟳ 06:41    │
│ ┌───────────────────────────────────────────────────────────────┐   │
│ │ ① EQUITY::NVDA@ALPACA · swing        conviction ●●●●○  0.72    │   │
│ │   LONG · 1.8% NAV ($X) · 3–5 days                              │   │
│ │   DESK: NVDA reports Thu. 3/5 supply-chain partners beat;      │   │
│ │         implied vol 32% rich vs 21% realized earnings move.    │   │
│ │   Gate: PASS (downsized 2.4%→1.8%, stress-corr cap)            │   │
│ │   Quant: CONFIRMS    Debate: bull prevailed (2 rds)           │   │
│ │   [ APPROVE ]  [ REJECT ]  [ MODIFY ]  [ DEFER ]  (💬 Discuss) │   │
│ └───────────────────────────────────────────────────────────────┘   │
│  ② CRYPTO::SOL-USDT-PERP@BYBIT · swing   ●●●○○ 0.61   ⚠ gate-blocked │
│  ③ ETF::XLE@ALPACA · position            ●●●●○ 0.70                  │
└───────────────────────────────────────────────────────────────────────┘
```
**States:** *loading* = stream-of-thought (not spinner); *empty* = "No proposals — the desk is watching. Nothing crosses the precision bar right now." (a state, not an error); *error* = typed + (retry); *blocked row* = ⚠ inline → opens the Screen-2 blocked variant.

### SCREEN 2 — Decision Packet expanded + Discuss panel (the core loop) [V1]
- **Serves:** the **Founder (Persona C-swing / D-macro facets)**. Happiness: *in control · learning from the desk · it caught what they'd miss.* Avoids: surprise trades, false confidence, unexplained blocks. **Journey:** Flow 03 Step 2. **Composes:** B1 (full), B2, B4, B7.

```
┌─ MAIN: PACKET — EQUITY::NVDA@ALPACA ──────────────────┐┌─ DISCUSS (bound to this packet) ──────┐
│ swing · LONG · 1.8% NAV ($X) · 3–5 days  ●●●●○ 0.72   ││ DESK is "the desk" — a tool, not a    │
│ THESIS (why now)                          ‹DESK›      ││ person. Each answer cites a source.   │
│  NVDA reports Thu. Consensus EPS $5.12. 3/5 supply-   ││ YOU  Why not wait until after the     │
│  chain partners beat last week; channel → beat.       ││      print? I hate buying into        │
│  Implied vol 32% rich vs 21% realized earnings move.  ││      earnings.                         │
│  (no price target — by design)                        ││ DESK That's the bear's exact          │
│ WHAT THE DESK LIKES            WHAT COULD GO WRONG     ││  objection — it's why the gate cut us │
│  • supply-chain 3/5 ▸expand     • data-center margin  ││  to 1.8%. The edge IS the pre-print   │
│  • regime: risk-on, semis       • broad risk-off into ││  IV mispricing; wait and it's gone.   │
│  • quant: momentum+drift LONG     the print           ││  ⓘ cite: IV panel · 32% vs 21%        │
│ ── EVIDENCE (drill of "supply-chain 3/5") ──          ││  ⚠ caveat: macro read is 6h old; CPI Fri│
│  • Partner A: Q-beat, raised DC guide                 ││  (Show the DEFER-until-earnings ver.) │
│      ⓘ transcript · 4 days ago · weighted high        ││  (What does macro think?)             │
│  • Partner B: Q-beat networking silicon ⓘ 8-K · 3d    ││  (Show the bear case)                 │
│  • Partner C: in-line, soft China  ⓘ transcript · 2d  ││ ┌───────────────────────────────────┐ │
│ Gate: PASS (downsized 2.4%→1.8%)  Quant: CONFIRMS     ││ │ ask the way you'd ask an analyst… │ │
│ [ APPROVE ] [ REJECT ] [ MODIFY ] [ DEFER ]           ││ └───────────────────────────────────┘ │
│                                                       ││  ⓘ this channel never places an order │
└───────────────────────────────────────────────────────┘└───────────────────────────────────────┘
```
**States:** *Discuss thinking* = `DESK ● reasoning…` streaming; *source-unreachable* = "I couldn't reach [source] — here's what I have without it."; *variant in chat* = inline mini-packet + `(Promote to a decision packet)` (the only chat→action bridge; never executes); *stale citation* = ⚠ inline flag.

### SCREEN 3 — Unified Book [V1]
- **Serves:** the **Founder** *(reviewer fix — whole-portfolio owner; need = "single unified portfolio + risk view across all four asset classes" per Flow 01 founder-needs, NOT Persona A)*. The **Persona B (quant) execution-attribution density on drill-down is [PHASE-2+]**. **Journey:** Flow 02 Step 3; Flow 06 Flow-2 (per-venue worst-case loss). **Composes:** B3, B7.

```
┌─ MAIN: THE BOOK ─────────────────────────────────────────────────────┐
│  TOTAL EQUITY  $X,XXX,XXX   ·   DAY P&L  +$X,XXX (+0.74%)             │ ← seamless layer
│  OPEN RISK (VaR 95)  $XX,XXX   ·   Risk: ● NORMAL                     │
│  Worst-case if any single venue is lost:  BYBIT −$XX,XXX  ·  ⌄more   │ ← Flow 06 Flow-2 (venue_cap)
│  ────────────────────────────────────────────────────────────────   │
│  ▾ CRYPTO            +$X,XXX   ● live          venue: BYBIT, HYPERLIQ │
│    CRYPTO::BTC-USDT-PERP@BYBIT   LONG 0.4    +1.2%   stop ✓           │
│    CRYPTO::SOL-USDT-PERP@BYBIT   close-only  ⚠ breaker-restricted     │
│  ▾ FX               −$XXX      ⚠ stale (last 14:02)   venue: OANDA    │
│    FX::EUR-USD@OANDA            SHORT 50k    last-known px 1.0832      │
│  ▾ EQUITIES / ETF   +$X,XXX    ● live          venue: ALPACA          │
│    EQUITY::NVDA@ALPACA          LONG (HITL)  +1.4%   stop ✓           │
│    ETF::XLE@ALPACA              LONG         −0.2%                    │
│  ▾ OFFLINE          ⊘ venue-offline: KRAKEN — partial desk, valid    │
└───────────────────────────────────────────────────────────────────────┘
```
**States:** *live* (●) · *stale* (⚠ last-known + timestamp, never silently live) · *venue-offline* (⊘, rest of book valid) · *breaker-restricted* (close-only badge). Loading = skeleton rows; empty = "No open positions."

### SCREEN 4 — Autonomy Ladder [V1] (per-LP envelope [PHASE-2+])
- **Serves:** the **Founder** (sole approver; owner+approver+beneficiary). Avoids: a system that self-advances. **Journey:** Flow 04. **Composes:** B6, gate-criterion table, envelope editor.

```
┌─ MAIN: AUTONOMY LADDER ──────────────────────────────────────────────┐
│  RUNG  0 ── 1 ── ◉2 ── 3 ── 4      You are at Rung 2 (HITL · SUPERVISED)
│  GATE TO RUNG 3 (Bounded Autonomy)                                    │
│   criterion              current      threshold     met?             │
│   live-paper Sharpe CI-low   0.78        ≥ 0.80     ✗ short by 0.02   │
│   forward live trades         62          ≥ 50      ✓                 │
│   override-quality score     +0.4        ≥ 0.0      ✓                 │
│   max drawdown (rolling)    −6.1%       ≥ −10%      ✓                 │
│   [ Advance to Rung 3 ]  ⊘ disabled — Sharpe CI-low below threshold   │
│   The system cannot self-advance. Advancing is your deliberate act.   │
│  ── ENVELOPE (editable at Rung 3) ──                  [Phase-2+ per-LP]│
│   max trade size 2.0% NAV  · daily trades 8 · daily-loss-halt 3%      │
│   ⓘ You may tighten freely. Widening requires the signed-envelope     │
│     ceremony — typing a bigger number here is rejected.              │
└───────────────────────────────────────────────────────────────────────┘
```
**States:** *gate-not-met* = failing criterion named, advance disabled, no override path; *downward auto-demotion* = banner ("Model upgraded → demoted to Rung 1, post-cutoff clock reset, size cap re-tightened to floor"); *manifest-signature error* = typed block.

### SCREEN 5 — Audit Anchor / Explorer (the first-trust aha) [V1] (NL-query [PHASE-2+])
- **Serves:** the **Founder** (maximum-transparency bar; the Persona-F fund-pitch trail accumulating). Avoids: opacity anywhere is a build defect. **Journey:** Flow 02 The Aha; Flow 06 Flow-4. **Composes:** B5.

```
┌─ MAIN: AUDIT — anchor for EQUITY::NVDA@ALPACA (approved 3d ago) ─────┐
│  [ Verify chain integrity ]  → ✓ Chain intact — 1,284 anchors, 0     │
│                                  mismatches.                          │
│  triggering_input      catalyst: NVDA earnings Thu + 3/5 partners    │
│  decision_rationale ‹DESK›  pre-print IV mispricing + supply-chain   │
│  classical_signals     momentum +, earnings-drift +, quant CONFIRMS  │
│  proposed_action       LONG 2.4% NAV → gate-disposed 1.8%            │
│  approval_event        approved by founder · 2026-06-23 14:32:07 UTC │
│  execution_confirmation fill @ $X · venue ALPACA · client_order_id…  │
│  post_trade_attribution +1.4% · thesis held · exited at bracket TP   │
│  override_rationale    (none — approved as proposed)                 │
│  ◀ prev anchor   ·   next anchor ▶   ·   ⟲ this is a BLOCK anchor?   │
└───────────────────────────────────────────────────────────────────────┘
```
**States:** *verify pass* = "Chain intact — N anchors, 0 mismatches"; *verify fail* = names the tampered anchor; *honest unavailability* = "Audit records are syncing. No query available until sync completes." (never fabricates); *block anchor* = a pre-trade REJECT is itself a full anchor.

### SCREEN 6 — Evolve [V1 minimal] *(open decision below)*
- **Serves:** the **Founder** *(reviewer fix — self-evolving-loop happiness #3 "it got smarter without me coding it")* + the **Persona C (swing) hit-rate-defense facet** (the visible win-rate on surfaced ideas is the defense against C's consistently-wrong-hypotheses churn). **Journey:** Flow 05; Flow 03 Step 4. **Composes:** B1 (Evolve variant) + hypothesis scoreboard.

```
┌─ MAIN: EVOLVE ───────────────────────────────────────────────────────┐
│  ⚠ BACKTEST IS A FILTER, NOT A PROOF. Strategies earn rungs on        │
│    forward live-paper only. No promotion on backtest performance.     │
│  DESK'S HIT-RATE ON YOUR WATCHLIST (last 90d)                        │
│   surfaced ideas 41 · win-rate 63% · avg return +1.1% · precision ▲  │
│  HYPOTHESIS — funding-rate mean-reversion (crypto intraday) ‹DESK›   │
│   testability: live-paper 30d · expiry: 2026-08-01                   │
│   failure_modes: regime shift to trending; liquidity thinning        │
│   what the desk learned from past failures:                          │
│     • a prior variant over-fit to a single funding spike (embargoed) │
│   status: PAPER (forward) ─ 12 of 30 days ─ not yet promotable       │
│   [ View live-paper curve ]   (💬 Discuss this hypothesis)           │
└───────────────────────────────────────────────────────────────────────┘
```
**States:** *PAPER (in-progress)* · *promotable* (→ still routes through HITL) · *expired* · *leakage-flagged* (paused, links to Screen 9). Empty = "The desk has no live hypotheses — it's mining outcomes."

### SCREEN 7 — Outcome Review card [V1]
- **Serves:** the **Founder (Persona C-swing / D-macro facets)**. Happiness: *"The desk remembers, and it's honest about luck."* **Journey:** Flow 03 Step 4. **Composes:** Outcome card + B5 link.

```
┌─ MAIN: OUTCOME REVIEW (shown before today's queue) ──────────────────┐
│  EQUITY::NVDA@ALPACA · LONG · approved 3d ago, closed today          │
│  RESULT  +1.4% on the position                                       │
│  Thesis was ‹DESK›:  pre-print IV mispricing + supply-chain beat.    │
│  What happened:      EPS beat, in-line guide; +6% post-print; you    │
│                      exited into strength at the bracket take-profit.│
│  What the desk got right:  the supply-chain read and the IV richness.│
│  What to watch ‹DESK›:  the margin-miss risk the bear flagged did    │
│                      NOT bite this time — don't over-update on one win.│
│  (View full audit anchor)   (Dismiss → go to today's queue)         │
└───────────────────────────────────────────────────────────────────────┘
```
**States:** *win/loss/scratch* (signed result; symmetric calibration — a loss gets "the thesis was sound, the regime turned," not blame); *embargo note* = `ⓘ recorded with embargo`; empty = no card if no trade closed.

### SCREEN 8 — Onboarding / First-Run [V1] (persona-gating [PHASE-2+])
- **Serves:** the **Founder**. Explicitly does NOT build multi-tenant persona-gating (FLOW-GAP 07-7). **Journey:** Flow 02.

```
┌─ MAIN: FIRST RUN ────────────────────────────────────────────────────┐
│  Welcome. This is your desk. You run all four asset classes and all   │
│  three horizons — single operator, your own capital.                  │
│  ✓ All modes active (crypto · FX · equities · ETFs)                  │
│  ✓ Autonomy starts at Rung 2 (HITL) — every trade you approve.       │
│  ✓ KILL is always top-right. Find it now: [ ⏻ KILL ▾ ]  ← try it.    │
│  THE ONE THING TO SEE FIRST:                                         │
│   Every decision the desk makes is recorded before the outcome is    │
│   known, and the record can't be altered.                            │
│   [ Open a sample audit anchor → verify the chain ]                  │
│  Then: [ Go to the Desk ]                                            │
└───────────────────────────────────────────────────────────────────────┘
```
The all-modes frame is data-driven by a render-scope config so PHASE-2 per-persona scoping is a config addition, not a rebuild — but `/todos` builds only the founder's all-modes path in v1.

### SCREEN 9 — Incident / Risk: KILL menu + breaker-restricted + leakage/decay banner + minimal/mobile [V1]
- **Serves:** the **Founder**. Avoids: opaque blocks, unexplained loss, leaked backtest blowing up live (existential). **Journey:** Flow 06; Flow 03 E4. **Composes:** F3 KILL, B7, D1, resume ceremony, minimal mobile.

```
[ ⏻ KILL ▾ ]
 ┌───────────────────────────────────────────────┐
 │ KILL — choose scope (venue-native stops stay   │
 │ active; audited with your identity + timestamp)│
 │  ○ Strategy      halt one strategy             │
 │  ○ Asset-class   halt e.g. all crypto          │
 │  ○ Portfolio     close-only, no new positions  │
 │  ● Nuclear       suspend ALL execution now     │
 │  [ Confirm KILL: Nuclear ]   (cancel)          │ ← single confirm; effect <5s
 └───────────────────────────────────────────────┘
```
```
┌─ RISK / INCIDENT ────────────────────────────────────────────────────┐
│ ⛔ LEAKAGE SELF-FLAG — LLM entries PAUSED                             │
│   More than a third of what the desk thought it knew turned out to be │
│   information it wasn't supposed to have yet (Shapley-DCLR 0.34 >0.3).│
│   The classical layer keeps running. No contaminated trade was placed.│
│   ⓘ Status from the no-news control probe (a real run, not a keyword  │
│      scan). If the probe errors: status UNKNOWN, retrying — never     │
│      silently "clear."                                                │
│ ⚠ ALPHA-DECAY — size auto-reduced 50%                                │
│   Rolling Sharpe fell ≥2σ below baseline. DESK: the on-chain edge is  │
│   crowding. Already de-risked; you didn't have to be watching.        │
│ ◷ MODEL UPGRADED — clock reset                                       │
│   New LLM version → post-cutoff clock reset to zero, size cap         │
│   re-tightened to floor. Three months of paper progress, off the     │
│   clock. The rule holds.                                             │
└───────────────────────────────────────────────────────────────────────┘
```
```
┌─ RISK STATE: ● RESTRICTED — close-only ──────────────────────────────┐
│ Portfolio down 3% today. Desk moved to close-only — no new positions. │
│ This is your pre-set 3% daily limit doing its job, not a malfunction. │
│ Resume returns you to CAUTIOUS (not straight to NORMAL) and requires  │
│ your signed envelope. The desk will not self-resume.                  │
│  [ Sign resume → CAUTIOUS ]   (stay restricted)                      │
└───────────────────────────────────────────────────────────────────────┘
```
```
┌─ MOBILE (minimal — KILL + glance ONLY) ──┐
│  trade-maxxin                            │
│  Risk: ● NORMAL                          │ ← load-bearing globals
│  Equity $X · P&L +0.7%   (top-line only) │
│   [   ⏻  KILL ALL   ]                     │ ← one tap → confirm → Nuclear
│   (4-level menu ▸)                        │
│  Audit chain: ✓ intact                   │
└──────────────────────────────────────────┘
```
> **Mobile v1 scope (reviewer fix — tightened):** the mobile surface is the **FLOW-GAP 07-6 [V1] core ONLY** — the persistent KILL (44px AAA target) + the Risk banner (B7) + the **single book TOP-LINE glance** (total capital / P&L / risk, the "see before you kill") + audit-chain status. The **four per-engine drill-downs are [PHASE-2+]** (that is "the desk on a small screen," the retail mobile surface per `specs/10 §10`, not the panic-button-and-glance). FLOW-GAP 07-6 authorizes the kill-switch minimal surface + glance as [V1]; engine drill-downs are not [V1].

### Screen → component → persona → journey traceability

*(Persona column reconciled to the canonical scheme; authority = Flow 01 line 13.)*

| # | Screen | B-components | Serves (founder facet) | Journey | Tag |
|---|--------|--------------|------------------------|---------|-----|
| 1 | Desk / Decision Queue | B1, B7, stream-of-thought | Founder (C-swing) | Flow 03 S1 | V1 |
| 2 | Packet + Discuss | B1, B2, B4, B7 | Founder (C-swing / D-macro) | Flow 03 S2 | V1 |
| 3 | Unified Book | B3, B7 | **Founder (whole-book)** + B-quant drill [PHASE-2+] | Flow 02 S3 · 06 F2 | V1 |
| 4 | Autonomy Ladder | B6 | Founder (sole approver) | Flow 04 | V1 (per-LP envelope PHASE-2+) |
| 5 | Audit Anchor/Explorer | B5 | Founder | Flow 02 Aha · 06 F4 | V1 (NL-query PHASE-2+) |
| 6 | Evolve | B1 (evolve variant) | **Founder + C-swing** | Flow 05 | V1 minimal (open decision) |
| 7 | Outcome Review | Outcome card + B5 | Founder (C-swing / D-macro) | Flow 03 S4 | V1 |
| 8 | Onboarding/First-Run | all-modes entry + B5 | Founder | Flow 02 | V1 (persona-gating PHASE-2+) |
| 9 | Incident / KILL / banners / mobile | F3, B7, D1, resume | Founder | Flow 06 · 03 E4 | V1 |

---

## 4. AI-UX Interaction & Real-Time Behavior

The render contract over data the specs already produce. Where the IA needs a not-yet-built surface, this references the FLOW-GAP Flow 07 already named — it does not invent endpoints. *(Flow-file citations normalized to real filenames per reviewer fix.)*

### 4.1 The "Discuss With Me" conversational UX (the named core loop)

The **B2 Conversational Channel** in the right context panel, bound to the live `ThesisRecord` + `SharedMemoryPool` of the packet under discussion.

**Turn model (hard constraint).** Every user turn routes to an **LLM reasoning call** over the proposal context — `kaizen_desk.run(account_id, mode, message)` (the `discuss` handler, `04-nexus-api-ux.md §7`). **Never** a keyword/intent dispatch table. The Nexus handler is a pure relay — Nexus carries the bytes, the Kaizen team reasons. Load-bearing, not stylistic: a dispatch table produces confident-but-templated answers — exactly the false-confidence churn trigger for Personas C/D/E.

**Turn anatomy (renders in this order):** (1) **plain language** — "ask the way you'd ask a sharp analyst"; no price target ever renders; (2) **inline citation** — every factual claim carries a superscript to source + date (the B4 surface); a claim with no citable source renders *as* the desk's reasoning (the `◆ DESK` attribution, neutral rule), never as system fact; (3) **honest caveat** — staleness/regime-mismatch/thin-evidence surface *in the answer body* ("that read is 6h old; CPI Friday"); the desk argues against itself; (4) **tie-back** — every answer connects to *why the size/verdict are what they are* ("← this is why size is 1.8%").

**Suggested follow-up chips** (wayfinding — "no blank canvas"): 2–3 LLM-derived chips per answer, never a fixed menu. Defends the Persona-C/D dead-end-conversation churn.

**The variant-proposal affordance (the channel never executes).** "Show the DEFER version" → the desk *re-derives* a variant **without re-running the full workflow and without touching execution** (C-LLM-FIRST-5). It renders as a mini-packet preview carrying a single bridge: `[Promote to a decision packet]` — the **only** chat→action boundary. It does NOT execute; it materializes a fresh B1 packet (which runs the real gate `dispose()`, gets its own verdict row, presents primary actions). The user must leave the channel and hit a primary action on the new packet. The channel can *think up* a trade, it cannot *place* one.
- **[V1]** — FLOW-GAP 07-1, the single highest-value IA gap. Backend home: `specs/04 §9.5` *(proposed — FLOW-GAP 07-1)*.

**Memory.** Session-scoped retention [V1] — the conversation is part of the audit context (`06-incident-and-trust-flows.md` Flow-4 reconstructs "why did the desk trade AAPL at 14:32" *including the discussion*). Cross-session "what did we discuss about NVDA last week" is the **Persona-D (Macro) thesis-journal surface, [PHASE-2+]** *(reviewer fix — D, not E; confirmed by Flow 01 line 400/669; Flow 07 line 218 carries the same misattribution and should be corrected at source)*. v1 retains turn history on the live `X-Session-ID` session; it does not build the cross-session belief-recall product.

### 4.2 Stream-of-Thought (multi-second cycle renders as progress, not a spinner)

The swing cycle (`specs/04 §8`: fan-out → synthesis → debate → risk gate → size) takes multiple seconds. A spinner reads as "is it broken?"; the **Stream-of-thought** pattern renders the agent's actual work as named, advancing stages:

```
┌─ THE DESK IS WORKING ─────────────────────────────────────────────────┐
│ ✓ Reading news, filings, on-chain  (4 sources)            1.2s        │
│ ✓ Fundamentals + macro regime synthesized                0.8s        │
│ ◐ Bull / bear debating …  round 2 of 3                   ███▌·· 2.1s  │
│ ○ Risk gate (quarter-Kelly · stress-correlation · caps)              │
│ ○ Sizing                                          [ usually ~6–9s ]   │
└────────────────────────────────────────────────────────────────────────┘
```
Stages are the **real workflow nodes** streamed from the running graph (each flips ✓ on node complete; the debate stage shows the live round counter, `specs/04 §4.3` ConvergenceDetectorNode, max 3 rounds). An expected-duration hint sets the patience envelope. If a stage stalls past its budget it surfaces a typed "this stage is slow because [source X not responding]; the desk is proceeding with what it has" — degraded, not silent. **[V1]** — renders existing nodes, no new backend.

### 4.3 Citation / Sourced-Evidence drill-down (B4)

Any `key_supports[i]`/`key_risks[i]` bullet is expandable, sliding the **B4 surface** into the right panel showing each chunk as **source → date → the desk's weighting rationale**:

```
What the desk likes ▸ Supply-chain confirmation (3/5 partners beat)   [▾ expand]
  └─ ● Partner A — Q-beat, raised data-center guide
       transcript · 4 days ago · weighted HIGH (upstream of NVDA data-center)
     ● Partner B — Q-beat on networking silicon   8-K · 3 days ago · weighted HIGH
     ● Partner C — in-line, soft China commentary  transcript · 2d · weighted LOW
     3 of 5 beat; the desk weighted A+B higher because they're upstream of
     NVDA's data-center line specifically.
```
Source + date on every chunk; **weighting rationale shown** (not just what but *why the desk trusted it more/less* — the difference between "citing obvious sources," Persona D churn, and real analytic value); **a claim with no resolvable evidence_ref does not render as a support** (no phantom citations). **[V1]** — FLOW-GAP 07-2: needs `key_supports[i].evidence_refs`/`key_risks[i].evidence_refs` on the packet schema + a Nexus expansion handler; backend home `specs/04 §9.2 extended` + `specs/02 §12` *(proposed — FLOW-GAP 07-2)*.

### 4.4 Disclosure & trust (honesty enforced as layout)

**(a) Gate-verdict always named, every packet, every block.** PASS shows its disposition (`PASS (downsized 2.4%→1.8% by stress-correlation cap)`); REJECT names the failing gate plainly (`BLOCKED BY RISK GATE — adding this pushes crypto exposure to 54%, over your 50% cap. Failing gate: asset_class_cap. The desk will NOT size around the cap.`). A bare REJECT with no `failing_gate` is structurally forbidden. **The user cannot type a bigger number to widen a hard limit** — a MODIFY that breaches a cap re-renders the named REJECT, not a clamp. [V1]
**(b) Symmetric supports/risks — equal visual weight.** Side-by-side or equal-height columns; risks never a collapsed footnote (D3 + `recommendation-quality.md` MUST-3 as a layout invariant). A low-conviction packet *leads with* its uncertainty (`●●○○○ 0.34` → the no-trade state). [V1]
**(c) AI-attributed vs system-fact labeling.** Three layers render distinguishably: LLM `reasoning_trace` → **the desk's reasoning** (`◆ DESK` glyph + neutral rule); classical → **computed**; gate → **deterministic**. **No anthropomorphism** — the desk is "the desk," a citing *tool*: no avatar, no first-person-human framing, no personality warmth implying a person. [V1]
**(d) Proactive leakage/decay/clock-reset banners (B7)** — proactive, plain-language, pause-first (the user didn't have to be watching): **leakage self-flag** (Shapley-DCLR > 0.3 → pause LLM entries + notify *before* a contaminated trade; classical layer keeps running; **an errored control run is UNKNOWN/retrying, never a pass**); **alpha-decay** (rolling Sharpe ≥2σ below baseline → shows the de-risking already taken + the mechanistic why); **model-version clock-reset** (LLM upgrade → post-cutoff clock reset to zero + size cap re-tightened to floor — frustrating but honest). [V1] founder; polished retail render [PHASE-2+].

### 4.5 Real-time state UX (the hard part, per live surface)

**Governing rule:** an errored or empty read is **zero evidence — "UNKNOWN / retrying," never a confirmation or all-clear** (`evidence-first-claims.md` MUST-3; `probe-driven-verification.md`). **Verify-at-build caveat (inference):** `04-nexus-api-ux §4.2/§10` flag that real-time fan-out maturity is a verify-first item — if a build only logs events, the fallback is SSE/polling over `app.get_events()`. **The state contract below is identical either way** — it assumes the data *can* be stale, true under both transports.

**B3 — Unified Book:** *optimistic* (APPROVE → row appears as `submitting…`, greyed/italic, gate-disposed size + bracket stop, distinguished from confirmed) → *confirmed* (`fill.received` HMAC-verified → row solidifies, actual fill + slippage, P&L ticks; **persisted to DataFlow before surfaced**) · *loading* (skeleton rows) · *empty* ("No open positions") · **STALE** (last-known + explicit timestamp, "as of 14:32, reconnecting" — shown because needed, never as live) · *error per-venue* (typed, scoped — **the rest of the book stays valid**) · *venue-offline* (per-venue worst-case loss surfaced plainly; section degraded) · *breaker-restricted* (close-only, no new-position affordances, B7 banner explains). The `asset_class::symbol@venue` seam stays visible so "seamless" never means "ambiguous which engine/venue owns this."

**B1 — Decision Packet:** *loading* (§4.2 stream-of-thought) · *empty* ("No proposals — the desk is watching") · *error* (typed + which stage failed) · *low-conviction/no-trade (E2)* (leads with uncertainty: `LOW-CONVICTION FLAG — conviction 0.34. Quant DISAGREES. Recommendation: NO trade. Here's what would raise conviction…`) · *blocked-by-gate (E3)* (conviction + named failing gate + value-vs-limit + "will NOT size around the cap"; widening is not an option).

**Leakage-control run (the sharpest zero-evidence instance):** *pass* (banner quiet, "Leakage check: clear") · *trip* (the pause-first banner) · **ERRORED/did-not-run** ("Leakage status: UNKNOWN. Retrying." — does NOT render as a pass; LLM entries stay paused until a real result returns, `specs/06b §4`). A false "clear" here is how leaked alpha reaches real capital — the single most important state to get right.

**B5 — Audit Anchor:** *loading* ("loading record…") · *error/unavailable* (honest unavailability — "Audit records are syncing… no query available until sync completes"; does NOT fabricate) · *verify action* (runs `chain.verify_chain_integrity()` → "Chain intact — N anchors verified, zero mismatches" *or* names the tampered anchor — "Trust me" is not the answer; the hash chain is).

> **Cap distinction preserved (reviewer note):** `asset_class_cap` (50% crypto class, E3) and `venue_cap` (≤30% single-venue Bybit, B3 venue-offline / Flow 06 Flow-2) are **two distinct gates** — do not harmonize into one number.

### 4.6 Notification / attention model (one ranked proposal, not a firehose)

Precision-over-recall as UX. **Proactive alerts (interrupt):** one ranked proposal at the top of the queue; risk-state downward transitions (RESTRICTED/HALTED, safety); leakage/decay/clock-reset banners; **KILL always reachable** (<5s to effect, never buried). **Ambient (do not interrupt):** live P&L ticks, position deltas, fill confirmations (a fill on an *approved* trade is a confirmation, not an alert — no surprise); outcome-review cards at next session start. **Ranking + rate-limit:** proposals are ranked/debated/gate-checked *before* surfacing; a low-conviction idea becomes the E2 no-trade state, not a notification; a rejected idea is **not re-surfaced** next session (the desk does not re-litigate). Downward breaker = proactive alert; upward = the user's deliberate signed resume ceremony, never an auto-notification that it self-resumed. **[V1]** founder single-stream; per-persona digest cadences are [PHASE-2+].

> **Mobile scope reaffirmed (reviewer fix):** the rich notification/state surfaces above are the **WEB build.** Mobile in v1 = the minimal always-reachable KILL surface + top-line glance ONLY (FLOW-GAP 07-6 [V1]); per-persona digest cadences and a full mobile client are [PHASE-2+].

### 4.7 Anti-slop guard (this lens)

These behaviors MUST NOT introduce: a chat UI with bubble-gradient styling, a bouncing typing-indicator, `transition-all 300ms` on every panel slide, a glassmorphic discuss panel, or a friendly anthropomorphic avatar. Color carries meaning only; motion is functional (a stage flipping ✓, a row solidifying optimistic→confirmed), never decorative; the stream-of-thought is a checklist advancing, not a shimmer.

---

## 5. Accessibility, Responsive Posture & Design-Quality Guardrails

**The operator:** the founder — a technical professional managing four asset classes × three horizons, whose scarcest resource is attention, whose trust bar is *maximum* ("opacity anywhere is a build defect"). Density is a feature; the desk is an instrument, not a landing page.

**WCAG target (the pick): WCAG 2.2 Level AA floor, with three AAA carve-ups on the safety surface** (AAA's 7:1 + timing prohibitions would fight the terminal density the founder wants): (1) **KILL switch** target size (2.5.5, ≥44×44) + contrast; (2) **Risk banner** state-text contrast (1.4.6, 7:1 — read RESTRICTED/HALTED at a glance under stress); (3) **no timing-gated dismissal** of any disclosure banner (2.2.3 — a leakage/decay/breaker warning dismisses only on user acknowledgement, never a timer).

### 5.1 Accessibility — keyboard-first, screen-reader-honest, color-never-alone [V1]

**A. Keyboard-first.** Fully operable without a mouse (power-user *and* WCAG 2.1.1). A **`⌘K`/`Ctrl-K` command palette** indexes nav targets, the current packet's actions, and a **typed search of the audit anchor**. *(Reviewer fix — authority honesty):* the **[V1] exact-match/filter palette search is a new wayfinding affordance this lens introduces (not itself a FLOW-GAP)**; the NL-search upgrade is the [PHASE-2+] half of FLOW-GAP 07-6.

**Decision-packet keyboard contract** — a deliberate friction asymmetry mirroring the trust model (the *easy* path is the *safe* path):

| Key | Action | Friction |
|---|---|---|
| `a` | APPROVE | **Two-step**: `a` arms, focus → confirm, `Enter` commits (approve moves real capital) |
| `r` | REJECT | Single key (reject is always safe; never executes) |
| `m` | MODIFY | Opens editor; re-validation re-renders before any commit |
| `d` | DEFER | Single key |
| `/` or `i` | open Discuss | Single key, focus → open input |
| `e` | expand evidence (B4) | Single key |

**Focus order (2.4.3)** follows the load-bearing anatomy: header/conviction → direction/size/horizon → thesis → supports → **risks (never skipped or trapped after supports)** → gate verdict → quant → debate → actions. D3's symmetric-supports/risks invariant is a *focus-order* invariant. **Focus trapping** in exactly two modal moments: the approve-confirm step and the KILL-level menu; everywhere else non-modal (the Discuss panel slides in but does not trap).

**B. Screen-reader posture for the audit/trust surface.** AI output **announced as attributed** (visually-hidden "Desk reasoning:" / "System fact:" / "Computed signal:" / "Deterministic gate verdict:" prefixes — C4 disclosure delivered to audio). Risk banner + any breaker/leakage/decay warning is `aria-live="assertive"` (proactive, must interrupt); P&L ticks are `aria-live="off"` or a polite throttled summary (a reader narrating every tick is unusable). Chain-integrity verification **announces its verdict** through a live region ("Chain intact, N anchors, zero mismatches" / "Tamper detected at anchor X"). The honest-unavailability state is **announced as such** — never silent, never a fabricated empty result.

**C. Color is NEVER the sole encoding (1.4.1) — made concrete:**

| Semantic | Color | Redundant channel |
|---|---|---|
| Risk-breaker state | 5-state palette | always-present text label + shape icon |
| Conviction | *(reviewer fix)* **color MAY tint the pip fill (D2/D4 sanctioned carrier), but pip-count AND numeral are load-bearing** | discrete pip fill + numeral `●●●●○ 0.72` |
| Gate verdict | PASS/REJECT hue | the named verdict word + named failing gate |
| Quant alignment | — | the word `CONFIRMS`/`DISAGREES` + position |
| Supports vs risks | — | distinct labels + icons + equal-weight layout |
| P&L sign | up/down | `+`/`−` + arrow glyph |

> **Made testable (with a named owner — reviewer fix):** the desk MUST render in greyscale and lose *zero* load-bearing meaning. This check is a **line item in the §5.3.C reviewable ship checklist** (the color-axis check) **AND a `/i-harden` "accessibility resilience" assertion** — an executing owner, not free-floating prose. If greyscale loses the risk state, conviction, verdict, or which bullets are risks, that is a P0 (also the failure mode where a stressed founder misreads the breaker).

**D. Focus-visible, reduced-motion, target sizes.** `:focus-visible` mandatory, high-contrast (≥3:1), never `outline: none` without a replacement. `prefers-reduced-motion` respected everywhere (collapses the slide-in + stream-of-thought + state transitions to instant/cross-fade — also enforces "no `transition-all 300ms` survives"). Target sizes: routine controls ≥24×24 (AA 2.2); **KILL meets AAA 2.5.5's 44×44** and is persistent in the top bar; mobile chips/action buttons ≥44px.

### 5.2 Responsive / multi-device — the v1 posture

**Desktop-dense primary.** v1 ships exactly **two** surfaces:
- **Surface 1 — the desk (desktop-dense), [V1] primary.** Full Flow 07 frame, built ≥1280px first; density is a feature.
- **Surface 2 — the minimal KILL + glance (mobile), [V1].** *(Reviewer fix — tightened to FLOW-GAP-07-6-authorized scope):* the persistent KILL (44px AAA) + the Risk banner (B7) + the **single book top-line glance** (total capital / P&L / risk) + audit-chain status. It does NOT carry approve/modify, the Discuss panel, Evolve, the audit explorer, **or the four per-engine drill-downs** (those are "the desk on a small screen" — the retail mobile surface, [PHASE-2+] per `specs/10 §10`). Mobile is the panic button and the glance, nothing more, in v1.

**Breakpoints:**

| Breakpoint | Surface | Behavior |
|---|---|---|
| **≥1280px** | Full desk | Top bar + nav rail + 70/30 main/Discuss |
| **1024–1279** | Compacted | Nav rail → icons-only; Discuss → overlay (packet keeps full width) |
| **768–1023** (tablet) | Single-column | Main full width; Discuss full-height overlay; engine sections stack (still one book); rung/risk/KILL persist |
| **<768** (phone) | **Minimal safety surface only** | Persistent KILL (44px AAA) + book TOP-LINE + Risk banner + audit-chain status. No drill-downs, no packet actions, no Discuss |

**Invariant across every breakpoint:** the three globals (rung · risk · KILL) are always present; **KILL never collapses into a hamburger** at any width — on phone it is the largest persistent affordance.

### 5.3 Design-quality / anti-slop guardrails (the standing gate)

The project ships the tooling: `/design`, `/i-audit`, `/i-polish`, `/i-harden`. The strategy wires them into the build cycle and gates every UI ship behind a short reviewable checklist.

**A. Design-token discipline (design-time defense):** a single tokens file encodes **semantic color tokens only** (no `brand-purple`, no gradient token, no decorative-accent token — color tokens that don't map to a Flow 07 D1–D4 semantic do not exist), a modular type scale (not `600` everywhere), a spacing scale + shadow hierarchy (not `shadow-lg` on every card), and **targeted-property transitions only** (no `transition-all`, no shared 300ms token; all respect `prefers-reduced-motion`).

**B. When each `/i-*` runs:**

| Command | When | Gates |
|---|---|---|
| `/design` | Before UI Wave 1; re-loaded each wave start | Loads design + AI-interaction principles so slop is avoided at authoring time |
| `/i-audit` | End of every UI wave, before merge | 10-dimension audit + AI-slop test; a FAIL (3+ fingerprints) blocks the wave merge |
| `/i-polish` | After `/i-audit` flags dims 1–7 | Applies the concrete typography/color/spacing/motion fixes (only when audit surfaced something) |
| `/i-harden` | Before first ship of any capital/live-data surface, and at v1 release | Production hardening: text resilience, error states, **accessibility resilience (incl. the greyscale check)**, perf under stress |

**C. The reviewable ship checklist** (Flow 07 D4 fingerprints as a pass/fail gate): (1) Typography — real scale + weight contrast? (2) Color — every color maps a semantic token? (3) Layout — density appropriate, rhythm varied? (4) Effects — shadow a hierarchy, radius varied? (5) Motion — targeted + reduced-motion-respecting? (6) Density check — reads as a professional instrument? **(7) Greyscale — does the desk lose zero load-bearing meaning rendered in greyscale?** **Verdict:** 0–2 fingerprints PASS; 3–4 MARGINAL; 5+ FAIL (matches `/i-audit` bands).

### 5.4 Performance & observability — honest states, never a faked response

> **INV — Honest-state-over-fabrication.** When the backend cannot answer (websocket down, audit chain syncing, dead-man's-switch tripped, leakage control errored, data stale), the front-end MUST render the honest state — named, plain-language, with what the system already did — and MUST NOT render a stale value as live, an empty result as "nothing found," or a synthesized placeholder as real. A leakage control that *errored* is "UNKNOWN, retrying" — never a pass.

**Budgets:** navigation/open-a-packet/drill-evidence < 100ms first paint, < 400ms interactive (local read of pushed data); live ticks arrive without refresh, throttled ≤4 visible updates/sec (no flicker, no screen-reader flood); a full decision cycle is multi-second — **show stream-of-thought progress, not a spinner.**

**Honest backend-health surfacing:** (1) **WebSocket disconnect** → persistent non-blocking "Live data disconnected — reconnecting (last update 14:02)" strip; every live number flips to stale-with-timestamp (built regardless of which fan-out wiring lands). (2) **Dead-man's-switch / venue-offline** → B7 announces proactively in plain language; affected Book section shows close-only/venue-offline ("the partial desk is valid"), not a whole-screen crash. (3) **Audit-chain syncing** → "Audit records syncing — no query available until sync completes"; the chain-integrity verifier is *disabled* (not silently passing) until sync completes. **Why trust-load-bearing:** a desk that fakes a number when the feed is down has taught the founder it will fake numbers — the one thing the CRITICAL-trust classification cannot survive.

---

## 6. Founder Decision Packet (RATIFY / OVERRIDE)

> **✅ RATIFIED 2026-06-26 — founder approved all of D1–D13 as recommended (verbatim: "approved"). No overrides.** Each `→ RATIFY / OVERRIDE?` prompt below resolves to RATIFY-as-recommended.

Consolidated and de-duplicated across all five lenses, ordered by impact. Each row: a **pick** (not a menu) + spec/persona basis + an honest con + your prompt.

### D1 — Frontend framework: Vite SPA vs Next.js *(highest impact — sets the whole stack)*
- **RECOMMENDATION:** **Vite SPA.** A static client-rendered SPA served by the Nexus origin — one auth boundary, one backend, a clean home for the persistent WebSocket. Re-evaluate only if a Phase-2 marketing/SEO surface or LP-facing public portal (Persona F portal = a separable Nexus mounted subapp) is brought in-scope.
- **Basis:** `04-nexus-api-ux §0/§8/§4` (single-operator, authenticated, no SEO; Nexus owns auth; WebSocket is the live core); `decisions-ratified` (single-operator v1); `framework-first.md` (don't stand up a second server runtime Nexus already provides).
- **Con:** no SSR — first load shows app-shell + skeletons while JS boots; TTI discipline is on us (the §2.7 budgets). For a daily-use logged-in instrument the founder keeps open, this is the right trade.
- **→ RATIFY / OVERRIDE?**

### D2 — Dark-only v1, or build a light theme too? *(de-duplicated across Lens 1 + Lens 5)*
- **RECOMMENDATION:** **Dark-only for v1.** Build the color system as semantic, theme-keyed tokens so light is a later token-map addition, not a rebuild — but spend zero v1 effort on a second theme.
- **Basis:** Founder-as-A/B works on dense dark terminal; the light theme serves the Persona-E retail "extreme simplicity" surface, explicitly [PHASE-2+] (`specs/10 §5.5/§10`); FLOW-GAP 07-7 ("data-driven, not hard-coded"); D4 (instrument not landing page).
- **Con:** the light theme's WCAG-AA pass is unverified until PHASE-2+; the semantic hues (shared green/red, leakage violet) **will need re-tuning for a near-white ground** (some may not hold 4.5:1 on `#FFF`). The mitigation only holds if no component hard-codes a dark value — token discipline must be enforced from day one.
- **→ RATIFY / OVERRIDE?**

### D3 — WCAG AA across the board, or AA-floor + AAA-on-safety?
- **RECOMMENDATION:** **AA floor + three AAA carve-ups on the safety surface only** (KILL target-size 2.5.5; risk-banner contrast 1.4.6; no-timing-gated-dismissal 2.2.3). AA everywhere else preserves the density the founder wants; AAA-on-safety reflects that those three are life-of-capital, not chrome.
- **Basis:** Founder max-trust bar + Persona B terminal density; Flow 07 A2/C4/D1.
- **Con:** a split target is more work to specify/audit; a future contributor could apply AA contrast to the risk banner and silently regress the carve-up. The §5.3.C checklist absorbs this by naming the three carve-up surfaces explicitly.
- **→ RATIFY / OVERRIDE?**

### D4 — Evolve surface (Screen 6): v1 or PHASE-2+?
- **RECOMMENDATION:** **Build a MINIMAL Evolve surface in v1** — the backtest-is-filter-only banner, the desk's hit-rate scoreboard on the founder's watchlist, and a read-only live-paper hypothesis list. Defer the rich hypothesis-authoring/parameter UI and retail polish to PHASE-2+.
- **Basis:** FLOW-GAP 07-4 tags the hit-rate surface "[V1] as the founder's own hypothesis scoreboard"; D-RT2 makes the self-evolving loop core "at all costs"; Flow 01 **Founder happiness #3 ("it got smarter without me coding it")** + the **Persona-C hit-rate-defense** *(reviewer fix — C/Founder, not D)*.
- **Con:** even minimal, it's the heaviest "V1" screen (adds an evolve-outcome-store read path + leakage-flag plumbing) and the most tempting to cut. If timeline is tight, the scoreboard alone delivers most of the trust value; the live-paper list can slip to the first PHASE-2 increment without breaking the core loop.
- **→ RATIFY / OVERRIDE?**

### D5 — Stand up the `/i-audit` slop gate from UI Wave 1, or defer?
- **RECOMMENDATION:** **From Wave 1.** Run `/i-audit` at the end of the first UI wave (the web Decision Packet) and every wave thereafter, paired with Wave-0 token discipline. The first Decision Packet sets the density/type/color precedent every later component inherits.
- **Basis:** D4 (anti-slop is a standing invariant); the shipped `/i-audit`/`/i-polish`/`/i-harden` commands (the fingerprint list matches D4 exactly); wave-loop verify-and-feed-forward.
- **Con:** ~one audit pass per wave of overhead, and Wave 1 has only one component to audit — the marginal value is lowest exactly when the gate first fires. Counter: slop caught in Wave 4 forces re-polishing Waves 1–3, so the early-gate cost is front-loaded insurance.
- **→ RATIFY / OVERRIDE?**

### D6 — Discuss channel: per-packet slide-in vs always-docked?
- **RECOMMENDATION:** **Per-packet slide-in (collapsed by default).** The packet gets full 70% width while the founder reads; the 30% panel slides in on "Discuss with me" or a sourced-bullet drill.
- **Basis:** Flow 07 A1 ("collapsible so the packet has full width when just reading, slides in when the user interrogates"); Persona-A attention-scarcity favors maximal density at rest.
- **Con:** costs one click to open and momentarily reflows the main region. If dogfooding shows the founder opens Discuss on >80% of packets, an always-docked default would save the click — at the cost of permanently surrendering 30% of reading width. Ship slide-in, measure open-rate during founder dogfooding.
- **→ RATIFY / OVERRIDE?**

### D7 — Left-rail nav vs top-tab nav?
- **RECOMMENDATION:** **Left-rail (icon + label), collapsible to icons-only.** The top bar is load-bearing for the three globals (rung · risk · KILL) and must stay uncluttered; tabs there would compete with the safety controls. A rail also scales cleanly when PHASE-2 per-persona scoping hides/shows nav items.
- **Basis:** Flow 07 A1/A2 (the frame draws a left rail + a top bar carrying only the three globals); Persona-A attention-scarcity favors a stable glanceable nav.
- **Con:** a rail consumes ~10–14% horizontal width a top-tab bar would return to the main region — a real cost on a dense Book. Mitigation: collapsible to icons-only recovers most of it.
- **→ RATIFY / OVERRIDE?**

### D8 — Charting library: lightweight-charts vs visx vs uPlot?
- **RECOMMENDATION:** **TradingView lightweight-charts for v1.** Purpose-built financial chart engine (candles, crosshair, price scale, streaming) at low render cost; honest plain rendering; we draw only observed facts (price, fills, bracket stop), never an AI price prediction.
- **Basis:** D4 (anti-slop) + `specs/04 §2` C-LLM-FIRST-3 (no price_target); Persona A/B latency/density churn; §2.7 (ws→paint <100ms).
- **Con:** carries a TradingView attribution requirement (a small mark) — a non-issue for a single-operator instrument, flagged for Phase-2. If Phase-2 needs heavy custom quant-attribution viz (Persona B), add visx alongside for those specific non-streaming charts.
- **→ RATIFY / OVERRIDE?**

### D9 — Type families: license a paid pair, or ship the open fallback?
- **RECOMMENDATION:** **Ship the open fallback for v1** — Inter (configured + forced tabular-nums) + IBM Plex Mono. License a paid pair (Söhne + Commit Mono) only if/when the retail Persona-E surface (PHASE-2+) needs the brand distinctiveness.
- **Basis:** single-operator v1; Persona A/B tabular-figures requirement; D4 names "Inter as *unconfigured* default" as the fingerprint — a configured Inter with a real scale is not that.
- **Con:** Inter is the most common AI-default font, so even configured it carries a faint "generic" read to a typographically-sensitive eye; the mitigation addresses the *functional* slop test but not the *recognizability* one.
- **→ RATIFY / OVERRIDE?**

### D10 — Variant preview in Discuss: run the real gate `dispose()` at preview, or only on Promote?
- **RECOMMENDATION:** **Defer the real gate `dispose()` until Promote** — render the variant's size as an estimate labeled "pending gate re-dispose," run the binding gate only when the fresh packet is materialized.
- **Basis:** C-LLM-FIRST-5 (the discuss channel never touches the execution path); `03-daily-desk-and-discuss-loop.md` FLOW-GAP-1 (the discuss turn re-derives variants without re-running the workflow); the promote-step is where the real gate lives.
- **Con:** an estimated preview size can differ from the gate-disposed size on promote (a small surprise), mitigated by the "pending gate re-dispose" label + a prominent verdict on the promoted packet. Running the real gate at preview would couple the channel to the binding gate path C-LLM-FIRST-5 forbids and add gate latency to every casual what-if.
- **→ RATIFY / OVERRIDE?**

### D11 — Real-time transport fallback: does the UX change if push isn't confirmed? *(de-duplicated across Lens 2 + Lens 4)*
- **RECOMMENDATION:** **Build the UI state contract transport-agnostic from day one** (optimistic / confirmed / STALE-with-timestamp / errored); do NOT special-case the UI per transport. *(Reviewer fix — promote the mitigation into the recommendation):* **UNDER polling, gate leveraged-crypto LIVE trading on confirmed WebSocket push** (per `04-nexus-api-ux §4.2` verify-first); paper/non-crypto may ship on polling.
- **Basis:** `04-nexus-api-ux §4.2/§10` ("handler/registration identical either way; only fan-out wiring differs"; push is verify-first); Flow 07 Part E mandates the STALE state regardless of transport.
- **Con:** under polling, sub-second fill confirmation (Persona A/B's hard latency bar) may not be achievable — a 1–3s poll reads as lag to a degen on the latency-critical crypto engine. The honest mitigation (above) gates leveraged-crypto live trading on confirmed push.
- **→ RATIFY / OVERRIDE?**

### D12 — Stream-of-thought: expose debate *content* live, or only stage + round counter?
- **RECOMMENDATION:** **Show stage + round counter live;** reveal the debate *content* (which stance prevailed, which objection was retained) in the finished packet's Debate row, not streamed mid-flight.
- **Basis:** `specs/04 §4.3` ConvergenceDetectorNode produces the outcome; Flow 07 B1 item 8 (the Debate row) is where the retained objection renders; the packet is the decision artifact.
- **Con:** streaming raw debate live would maximize transparency but risks the founder anchoring on a mid-debate bull argument the bear later defeats (a subtle false-confidence risk). A [PHASE-2+] "expand live debate" power-user toggle could reconcile both without making it the default.
- **→ RATIFY / OVERRIDE?**

### D13 — Extract a shared design-system package now, or keep components in the app's `elements/` tree?
- **RECOMMENDATION:** **Keep components in `elements/` for v1**; invest the "system" discipline into the constrained semantic-token layer (the Tailwind `@theme` + token config + anti-slop lint rule), which IS the design system's load-bearing half. Extract a package only when a SECOND consumer appears (the Persona-F LP portal subapp, or the multi-mode render-scoping surface) — both PHASE-2+.
- **Basis:** Flow 07 Part B (B1–B7 IS the design system, specified once) + D4 (the constraint lives in the token layer); single-operator v1 (one consumer); `autonomous-execution.md` (don't add speculative cross-package complexity).
- **Con:** a later LP-portal/multi-mode consumer means a one-time extraction cost — mechanical and cheap relative to maintaining a published package for one consumer now, but the token layer must be authored **package-clean (no app-specific imports) from day one** so the later extraction is a move, not a rewrite.
- **→ RATIFY / OVERRIDE?**

---

## 7. V1 UI Build-Wave Sequence (for `/todos`)

The UI waves ride *behind* the backend they depend on. **Sequencing rule:** the framework import-sweep is the GO/NO-GO gate first, then the Nexus HITL contract + web Decision Packet is UI Wave 1, then everything else builds outward on the same contract. Every wave is **[V1]** for the founder; per-persona render-scope config (FLOW-GAP 07-7) and the polished retail mobile surface are [PHASE-2+] and NOT built. Each wave ends with the `/i-audit` slop gate; capital/data-touching waves additionally pass `/i-harden`.

> **Delegation note for `/todos`:** phrase specialist delegation **neutrally** when these waves are decomposed ("delegate to nexus-specialist for the handler contract"; "dispatch reviewer + security-reviewer at the merge gate") per `cross-cli-artifact-hygiene.md` — do not bake `Agent(subagent_type=...)` into the shard todos (the plan is read by any CLI).

**Wave 0 — Framework import-sweep (GO/NO-GO, not a UI wave) [V1].** The C3 import-sweep MUST pass (`python -c "import kailash; from kailash_kaizen import …; from kailash_dataflow import …; from nexus import Nexus; …"` exits 0 — `specs/10 §8.1`). No UI wave starts until Wave 0 is green. **Also at Wave 0:** establish the design-token file (§1, §5.3.A) + the anti-slop lint rule, and run `/design` so every wave inherits clean tokens + loaded principles.

**Wave 1 — Nexus HITL contract + web Decision Packet (highest-value) [V1].** The app shell + token layer + KILL-in-first-paint + auth wiring; the `propose_trade`/`approve_proposal` handler pair; the **one hand-authored `DecisionPacket` TS type + its contract test** (handler dict-keys ≡ TS type at CI); the **Decision Packet (B1)** rendering — header/conviction, direction/size/horizon, thesis, *symmetric* supports/risks, the **named gate-verdict row** (C1), quant alignment, debate, the action row with the keyboard contract (§5.1.A); the Decision Queue (Screen 1). Delivers the founder's first-trust "aha." **`/i-audit` runs at wave end** (sets the precedent). *(Reviewer fix):* the Decision Queue consumes the `LiveFeed` interface (not the socket directly), so it works identically under `WebSocketFeed` or `PollingFeed` — the Wave-3 transport verification does not block Wave 1's correctness, only its latency profile.

**Wave 2 — Discuss channel (B2) + Sourced-Evidence expansion (B4) [V1].** The right-panel conversational surface — open input → an LLM reasoning call (never a dispatch table; `discuss` handler), LLM-derived follow-up chips, citations + honest caveats per answer, the "promote to a decision packet" affordance (the channel never executes); the B4 drill-down the packet bullets expand into. **Depends on FLOW-GAP 07-1** (turn contract) + **FLOW-GAP 07-2** (`evidence_refs` drill-down) — reference, do not re-spec; flag both as this wave's spec work.

**Wave 3 — Unified Book (B3) + the live data layer [V1].** The seamless top-line over the four separated engine drill-downs with the `asset_class::symbol@venue` grammar (TanStack Table/Virtual); the `LiveFeed` interface + WebSocket client + cache-mapping — **with the VERIFY-AT-BUILD Tier-2 latency test as the gating first step** (pin `kailash-nexus`, confirm push, else `PollingFeed`); the honest disconnect/stale/venue-offline/breaker states (§5.4). **`/i-harden` runs before this wave ships** (it touches live capital data).

**Wave 4 — Trust/governance surfaces [V1].** Risk banner (B7) + Audit Anchor with chain-verify (B5) + Autonomy gauge (B6) + KILL/Resume controls (F3) — the always-on disclosure strip, the verifiable immutable record, the rung gauge with gate progress, the KILL-level menu + signed-resume ceremony. **The minimal/mobile KILL + top-line glance surface (§5.2) is built here** (the [V1] mobile scope). **Depends on FLOW-GAP 07-3** (plain-language render contracts) + **FLOW-GAP 07-5** (rung-gauge + envelope-ceremony render contract) — reference.

**Wave 5 — Outcome review + Evolve (minimal) [V1].** The loop-closing Outcome Review card (Screen 7), the Evolve-mode packet variant, and the founder's hit-rate scoreboard (Screen 6 minimal per D4). **Depends on FLOW-GAP 07-3 / 07-4** — reference.

**CLI / MCP renderings ride the same contract, and follow.** Per Flow 07 G + Nexus §7, `/todos` builds the web surface + the Nexus HITL channel contract; CLI (structured-text packets, approve/reject as commands) and MCP (read surfaces only — **execution is never on the MCP surface**) render the *same* Decision Packet / verdict / audit-anchor contract and can follow after the web waves. They are the same truth, three renderings. The channel-parity invariant (citations + gate verdict + conviction + warnings render on all three, via the pinned token→ANSI map for CLI) is a contract requirement, not a per-channel build.

**Sequencing restated:** Wave 0 (import-sweep GO/NO-GO + tokens + `/design`) → Wave 1 (HITL contract + web Decision Packet) → Waves 2–5 build outward on the same contract → CLI/MCP follow. Per-persona render-scope config (FLOW-GAP 07-7) and the retail mobile surface are [PHASE-2+] and NOT built in v1.

---

**Gate question for the founder before `/todos`:** Does this cover everything in your brief? Is anything here you didn't ask for? Is anything missing you expected? Ratify D1–D13 (or override), and the plan is ready to decompose into the wave sequence above.
