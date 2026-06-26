# W2 — Phase-0 UI + narration / "discuss with me" layer (UI Wave 1+2)

**Wave class:** [V1] — the founder's Phase-0 product surface. The cross-cutting V1 theme: nearly every persona happy-moment depends on the narration / discuss layer this wave delivers.

**First-class sub-waves (F6 wave-loop declaration):** W2 is a single milestone-group with one wave-gate unit. Because the UI render surfaces lack a live eval harness, the UI cap is **≤10 load-bearing invariants per render/wire pair** (not the 30–50 harness-backed band).

| Sub-wave unit                        | Cumulative load-bearing invariants                                    | Harness-backed?                | Bound                                  |
| ------------------------------------ | --------------------------------------------------------------------- | ------------------------------ | -------------------------------------- |
| W2 backend HEAD (W2-01)              | ≈4 (relay + MODIFY round-trip + REJECT-not-clamp + dict-key contract) | y (W0-15 contract test)        | ≤30–50 — within                        |
| W2 render/wire pairs (W2-02 … W2-17) | ≤9 per pair (no live eval harness for render)                         | n (render) / y (contract test) | ≤10 UI — split finer if any pair >10 ✓ |
| W2 slop gate (W2-18)                 | ≈3 (greyscale + fingerprint-count + ack-dismiss)                      | y (/i-audit)                   | ≤10 — within                           |

**Inter-wave gates (F6 G1–G5):**

- **Entry — G(W1→W2):** the single `dispose` contract (W1-78) + the PACT audit anchor (W1-79/W1-80) are live; no W2 WIRE may consume Decision-Packet-shaped data before W2-01 (the backend HEAD) lands and W0-15's contract test is green.
- **Exit — G(W2→W3):** the LiveFeed latency receipt (W3-28) is the first step of W3; W2's slop gate (W2-18) must be green (0–2 fingerprints) before the wave merges.

**C3 dependency:** every W2 todo implicitly depends on **W0 C3=GO** — not duplicated per-todo.

---

## W2 backend HEAD (promoted W2-04b per F4)

### [W2-01] [V1] BUILD — Nexus propose_trade / approve_proposal / MODIFY-revalidation handlers (F4)

- **Spec:** `specs/04 §9.5` · `specs/07 §2` (the gate `dispose()` contract) · `01-uiux §2.5` (one API call per component) · **Value-anchor:** F4 — every UI WIRE consuming Decision-Packet-shaped data depends on this; the founder's APPROVE/MODIFY/REJECT only become real once these pure-relay handlers exist at the HEAD of W2 backend, before any UI wire.
- **Invariants (4):** (1) the handlers are pure relays — `propose_trade` returns the ranked proposal queue, `approve_proposal` drives governed execution, MODIFY round-trips through the REAL gate `dispose()` and re-renders the named verdict BEFORE submission; (2) a MODIFY that breaches a hard limit is REJECTED with the named failing_gate, NEVER silently clamped; (3) no handler embeds intent routing / keyword dispatch / dispatch table (LLM-first — the desk reasons, the handler relays); (4) the handler return dict-keys match the W0-15 DecisionPacket contract test exactly.
- **Depends on:** the single `dispose` contract (W1-78); the DecisionPacket TS type (W0-14)
- **Scope:** Build the three Nexus handlers (`propose_trade`, `approve_proposal`, MODIFY-revalidation) as pure relays onto the real gate + governed-execution path. MODIFY re-runs the real `dispose()` and surfaces the new verdict. No raw FastAPI — Nexus handlers only (framework-first).
- **Done when:** `propose_trade` returns a real ranked proposal queue; `approve_proposal` drives real governed execution; a MODIFY breaching a cap returns the named failing_gate (not a clamp); the handler dict-keys assert-equal to the W0-15 DecisionPacket contract test at CI; zero intent-routing logic in any handler.

---

## W2 render + wire pairs (Decision Packet, Discuss, Evidence, narration read-paths)

### [W2-02] [V1] BUILD — App shell + persistent frame (rail / 70-30 / KILL-first-paint)

- **Spec:** `01-uiux §3` (persistent frame) · `§2.7` (TTI <2s, shell <800ms, KILL interactive first paint) · `§3 Screen-9` (KILL) · `05-autonomy` (rung) · `07-risk-gate` (risk) · **Value-anchor:** founder safety — KILL is the panic button findable in <1s; the three globals (rung · risk · KILL) are one glance away on every screen (Flow 07 A1/A2).
- **Invariants (5):** (1) the app-shell (top bar + rail + KILL) paints before any data query resolves; (2) KILL is interactive in first paint and never waits on data; (3) the 70/30 frame law holds at ≥1280px; (4) the rail is 56px (expandable 200px); (5) the top bar is 44px carrying ONLY rung / risk / KILL slots.
- **Depends on:** Vite scaffold (W0-11), design tokens (W0-12)
- **Scope:** Build the persistent frame: top bar (rung-gauge slot, risk slot, KILL button slot), left rail (Desk / Book / Discuss / Evolve / Autonomy / Audit + "N new" ambient), 70/30 main+context regions. KILL renders + is clickable before data. Slots are placeholders wired in later waves.
- **Done when:** the shell paints <800ms (measured); KILL is clickable in first paint with no data loaded; the frame holds 70/30 at ≥1280px; greyscale loses no global.

### [W2-03] [V1] WIRE — Auth wiring (Nexus JWT) + WebSocket-connection context

- **Spec:** `01-uiux §2.1` (one auth boundary) · `§2.6` (connection-status context: live / reconnecting / offline) · `§2.5` · **Value-anchor:** D1 — one auth surface (`NexusAuthPlugin`); every screen requires the JWT session before showing a real number; the ws-status indicator is the desk's nervous-system health at a glance.
- **Invariants (4):** (1) the session is minted / validated ONLY via the Nexus auth plugin; (2) no screen renders a real number pre-auth; (3) the ws-connection context is a tiny React context (live / reconnecting / offline) consumed by the top-bar indicator; (4) no Zustand / Redux global store.
- **Depends on:** App shell (W2-02); the Nexus auth handler + ws endpoint (cross-domain)
- **Scope:** Wire the SPA behind Nexus JWT auth (login → session). Build the `LiveConnection` React context exposing live / reconnecting / offline + a persistent top-bar heartbeat indicator. Real session against the real Nexus auth surface, zero mock.
- **Done when:** login round-trips against the real Nexus auth handler and gates the app; the top-bar indicator reflects real ws-connection state; zero mock session / token.

### [W2-04] [V1] BUILD — Decision Packet (B1) render — symmetric supports/risks, named verdict, conviction meter

- **Spec:** `01-uiux §3 Screen-2` · `§4.4` (disclosure-as-layout) · `§1.1b` (verdict/conviction tokens) · `§1.3` (D3 grid symmetry) · `§4.2` (stream-of-thought) · `07-risk-gate §9` (named gate) · **Value-anchor:** founder happiness — "in control · learning from the desk · it caught what they'd miss"; honesty rendered as structure (symmetric risks, named verdict, discrete conviction, no price target).
- **Invariants (7):** (1) supports/risks render equal-width / equal-vertical-weight (D3 grid invariant, never a footnote); (2) the gate verdict is always named (PASS shows the disposition string; REJECT shows `Failing gate: <name>`; bare REJECT is structurally impossible); (3) conviction = 5 discrete pips + numeral (color may tint, pip-count + numeral load-bearing, never a red→green gradient); (4) no price-target renders; (5) loading = stream-of-thought (real workflow node stages, not a spinner); (6) each field shows its source-layer attribution (`◆ DESK` / computed / deterministic); (7) the packet occupies the 70% main width.
- **Depends on:** DecisionPacket TS type (W0-14); App shell (W2-02); design tokens (W0-12)
- **Scope:** Render B1 from the typed packet: header / conviction-meter, direction / size / horizon, thesis (`◆ DESK` neutral rule), the two equal-weight supports/risks columns, the named verdict row, quant-alignment row, debate row, the stream-of-thought loading state streaming real graph nodes. Structure only — actions wired separately (W2-05/W2-06), data wired below.
- **Done when:** a sample typed packet renders with symmetric columns; a REJECT packet shows the named failing gate; conviction shows pips + numeral and survives greyscale; loading shows advancing named stages; `/i-audit` passes (sets the precedent).

### [W2-05] [V1] BUILD — Decision Packet action row + keyboard contract (2-step APPROVE)

- **Spec:** `01-uiux §3 Screen-1/2` (action row) · `§5.1.A` (keyboard contract, friction asymmetry) · `§2.5` (optimistic scoped to packet UI only) · **Value-anchor:** founder safety — "the easy path is the safe path"; APPROVE (moves real capital) is deliberately two-step, REJECT (always safe) is one key; defends against the surprise-trade churn trigger.
- **Invariants (5):** (1) APPROVE is two-step (`a` arms → confirm → `Enter` commits) with a focus-trapped confirm; (2) REJECT / DEFER are single-key; (3) MODIFY opens the editor (re-validation re-renders before commit); (4) focus order = header → … → risks (never skipped) → verdict → … → actions; (5) optimism is scoped to the packet's own "submitting…" affordance, NEVER to the book.
- **Depends on:** Decision Packet (B1) render (W2-04)
- **Scope:** Build the action row (APPROVE / REJECT / MODIFY / DEFER + Discuss link) with the §5.1.A keyboard map and the two-step APPROVE confirm (Radix Dialog, focus-trapped). On APPROVE, flip the packet's own UI to "submitting…" optimistically. No execution path wired here — that is W2-06.
- **Done when:** the keyboard contract works (two-step APPROVE armed / committed; single-key REJECT / DEFER); focus order reaches risks before verdict; APPROVE flips packet-local "submitting…" but does not touch any book row.

### [W2-06] [V1] WIRE — Decision Packet + Queue → propose/approve handlers (confirmed-not-optimistic)

- **Spec:** `01-uiux §2.5` (one API call per component; APPROVE confirmed, never optimistic to book; MODIFY re-validates server-side) · `§7 Wave 1` · `04-nexus-api-ux §9.2` · `03-daily-desk FLOW-GAP-2` · **Value-anchor:** founder trust — APPROVE / MODIFY / REJECT are CONFIRMED before the book changes; a MODIFY breaching a cap renders the named REJECT (never a silent clamp); zero mock between packet and capital.
- **Invariants (5):** (1) the packet / queue are each a separate `useQuery` (one API call per component, own skeleton); (2) APPROVE → `approve_proposal` → governed execution, book unchanged until `fill.received`; (3) MODIFY round-trips through the gate `dispose()` and the new verdict renders before submission; (4) no frontend code path from chat / MCP to `submit_order`; (5) zero hardcoded packet data.
- **Depends on:** Decision Packet render (W2-04), action row (W2-05), W2-01, W1-78 (`dispose`), W1-79 (gate runs in SHADOW for Phase-0). NOTE: does NOT depend on W3-12 (ENFORCE switch) — the confirmed-not-optimistic MODIFY round-trip needs `dispose()` in SHADOW, not ENFORCE; ENFORCE arrives in W3b for Rung-2 live.
- **Scope:** Wire the Decision Packet + Decision Queue (Screen 1) to the real `propose_trade` (queue) and `approve_proposal` (APPROVE) handlers via TanStack Query. Wire MODIFY to the server-side re-dispose round-trip rendering the new verdict before submit. Confirmed-execution semantics: the book reflects the trade only on the real `fill.received` event.
- **Done when:** the queue loads real ranked proposals (real data, zero mock); APPROVE drives real governed execution and the packet shows "submitting…" until the real fill confirms; a MODIFY that breaches a cap renders the named failing gate from the real gate; no path from the packet to `submit_order` exists except the HITL approve.

### [W2-07] [V1] BUILD — Decision Queue (S1) render (loading / empty / error / blocked states)

- **Spec:** `01-uiux §3 Screen-1` · `§4.6` (one ranked proposal, not a firehose) · `§4.5` (B1 states) · **Value-anchor:** founder (C-swing facet) happiness — "it found the trade I'd have half-noticed and already shows me the downside and the size"; precision-over-recall as UX.
- **Invariants (4):** (1) proposals ranked by conviction × edge; (2) loading = stream-of-thought (not a spinner); (3) empty = "the desk is watching" (a state, not an error); (4) a blocked row = ⚠ inline opening the Screen-2 blocked variant.
- **Depends on:** Decision Packet render (W2-04) — queue rows are compact packets
- **Scope:** Render the Decision Queue as ranked compact B1 rows with the four states. A rejected idea is not re-surfaced; a low-conviction idea becomes the E2 no-trade state, not a queue entry.
- **Done when:** the queue renders ranked rows; empty / loading / error / blocked states each render correctly and distinctly; `/i-audit` passes.

### [W2-08] [V1] BUILD — Discuss channel (B2) render — turn anatomy, follow-up chips, promote

- **Spec:** `01-uiux §4.1` (Discuss UX, turn model) · `§3 Screen-2` (Discuss panel) · `§4.7` (anti-slop: no bubble-gradient / avatar) · `03-daily-desk FLOW-GAP-1` · **Value-anchor:** founder happiness — "discuss with me" lets the founder interrogate the proposal like a sharp analyst; the cross-cutting V1 theme nearly every persona happy-moment depends on.
- **Invariants (5):** (1) turn anatomy renders in order (plain language → inline citation → honest caveat → tie-back); (2) 2–3 LLM-derived follow-up chips per answer (never a fixed menu); (3) a variant proposal renders as a mini-packet with a single `[Promote to a decision packet]` bridge; (4) the channel renders proposals but the render NEVER executes; (5) no anthropomorphism (no avatar, no first-person-human, no bubble-gradient / glassmorphic styling).
- **Depends on:** App shell (W2-02) — the 30% panel; design tokens (W0-12)
- **Scope:** Build the B2 right-panel conversational surface: input ("ask the way you'd ask an analyst"), per-answer turn anatomy, follow-up chips, the variant mini-packet preview with the promote bridge, the `ⓘ this channel never places an order` notice. Render only — the LLM relay is W2-09. Roomy density tier (reading surface, `text.base` / 1.55).
- **Done when:** a sample answer renders the full turn anatomy in order; chips render; a variant renders as a mini-packet with the promote bridge and no execute affordance; passes the §4.7 anti-slop guard (no bubble-gradient, no avatar).

### [W2-09] [V1] WIRE — Discuss channel → LLM discuss handler (pure relay) + promote → gated packet

- **Spec:** `01-uiux §2.5` (routes to LLM call, never cache / intent table) · `§4.1` (turn model: `kaizen_desk.run`) · `§4.7` · `03-daily-desk FLOW-GAP-1` · `04-nexus-api-ux §9.5` (proposed) · **Value-anchor:** D-RT1 LLM-first + founder trust — every user turn is real LLM reasoning over the real proposal context (no templated false-confidence); promote-to-packet is the ONLY chat→action boundary and it runs the real gate.
- **Invariants (5):** (1) every turn posts to the Nexus `discuss` handler (relay to the Kaizen desk) — NO client-side keyword routing / intent classification / canned dispatch / regex; (2) citations carry real source + date; (3) a stale-source citation flags inline; (4) promote materializes a fresh B1 packet that runs the real gate `dispose()` (the channel never executes); (5) session-scoped turn history on the live `X-Session-ID` (cross-session belief recall is PHASE-2+, not built).
- **Depends on:** Discuss channel render (W2-08); the LLM discuss handler (W1-42); the single `dispose` contract (W1-78)
- **Scope:** Wire every Discuss turn to the real `discuss` handler (LLM relay) with zero client-side dispatch logic. Wire the promote affordance to materialize a fresh gated DecisionPacket via the real gate. Wire session-scoped turn retention to the live session.
- **Done when:** a Discuss turn returns a real LLM-reasoned answer with real citations (real data, zero canned response, zero dispatch table); a stale citation flags; promote produces a fresh packet carrying a real gate verdict; no frontend keyword / intent routing exists in the turn path.

### [W2-10] [V1] BUILD — Sourced-Evidence drill-down (B4) — source → date → weighting, no phantom

- **Spec:** `01-uiux §4.3` (B4 drill-down) · `§3 Screen-2` (evidence) · `03-daily-desk FLOW-GAP-2` · `04-nexus-api-ux §9.2-extended` · **Value-anchor:** founder analytic value — "not just what but WHY the desk trusted it more/less"; the difference between citing obvious sources (churn) and real analysis; opacity anywhere is a build defect.
- **Invariants (3):** (1) each evidence chunk shows source → date → weighting rationale; (2) a `key_supports[i]` / `key_risks[i]` bullet with no resolvable `evidence_ref` does NOT render as a support (no phantom citation); (3) the panel slides into the 30% right region.
- **Depends on:** Decision Packet render (W2-04) — bullets are the expand trigger; App shell (W2-02)
- **Scope:** Build the B4 expandable surface: any supports/risks bullet expands to its `evidence_refs[]` chunks, each rendering source + date + weighting-rationale. A bullet with no resolvable ref renders without an expand affordance (never a fabricated source). Render only — data wired in W2-11.
- **Done when:** expanding a bullet shows its chunks with source / date / weighting; a bullet with an empty `evidence_refs` does not render an expand affordance; greyscale loses no meaning.

### [W2-11] [V1] WIRE — Sourced-Evidence drill-down → Nexus expansion handler (real refs)

- **Spec:** `01-uiux §4.3` · `§7 Wave 2` · `03-daily-desk FLOW-GAP-2` · `04-nexus-api-ux §9.2-extended` (proposed) · **Value-anchor:** founder trust — every weighting rationale is a real backend-sourced fact, not display filler; "a claim with no resolvable evidence_ref does not render."
- **Invariants (3):** (1) the drill-down is its own `useQuery` (one API call per component, own skeleton); (2) evidence chunks come from the real expansion handler; (3) unresolvable refs are dropped server-truthfully, not faked.
- **Depends on:** B4 render (W2-10); the `evidence_refs` packet field + the Nexus expansion handler (cross-domain — DecisionPacket contract W0-14)
- **Scope:** Wire the B4 expansion to the real Nexus evidence-expansion handler keyed by `evidence_refs`. Loading skeleton ("loading record…"). Zero mock evidence.
- **Done when:** expanding a bullet fetches real evidence chunks from the handler (real data, zero mock); a bullet whose refs don't resolve shows no chunks rather than fabricated ones.

### [W2-12] [V1] BUILD — Onboarding / First-Run (S8) — all-modes entry + KILL-find + sample verify

- **Spec:** `01-uiux §3 Screen-8` · `§7` (all-modes data-driven by render-scope config, scoping NOT built) · `02-onboarding-flows` · `FLOW-GAP 07-7` · **Value-anchor:** founder first-run trust — "the one thing to see first": every decision is recorded before the outcome is known and can't be altered; find the KILL now.
- **Invariants (3):** (1) the founder all-modes entry (crypto · FX · equities · ETFs, Rung 2 HITL) is data-driven by a render-scope config so PHASE-2 per-persona scoping is a config addition (scoping itself NOT built in v1); (2) a "find the KILL now" interaction; (3) an "open a sample audit anchor → verify the chain" first-trust moment.
- **Depends on:** App shell (W2-02); KILL control (W3-38); Audit Anchor chain-verify (W3-35) — note: the sample-verify CTA opens the real chain-verify which lands in W3; the first-run screen ships its render in W2 and the verify CTA resolves once W3-35 is live (sequence the verify wiring after W3-35)
- **Scope:** Build the First-Run screen: all-modes welcome, KILL-find prompt, the sample-audit-anchor verify CTA. The all-modes frame reads from a render-scope config (no multi-tenant scoping built). Founder-only path.
- **Done when:** first-run renders the all-modes founder entry; the KILL-find interaction works; the sample-audit-anchor verify CTA opens a real chain-verify; no multi-tenant scoping is built; `/i-audit` passes.

---

## W2 narration read-paths (the "discuss with me" plain-language layer)

### [W2-13] [V1] BUILD — Plain-language Shapley-DCLR + leakage narration read-path

- **Spec:** `06b §3.4` · flow-gap "[V1] plain-language translation of Shapley-DCLR" · **Value-anchor:** the founder's happy-moment — "Shapley-DCLR 38%" is meaningless to a human; the discuss-with-me layer must turn the leakage DATA into an interrogable plain-language explanation ("38% of the AI's reasoning on this trade leaned on information it could only know in hindsight").
- **Invariants (3):** (1) translates the `shapley_dclr` + per-claim leakage DATA into plain language (no jargon surfaced un-translated, per `communication.md`); (2) a read-path only — NEVER an order channel, NEVER re-runs the probe; (3) LLM-first narration (no if/else / keyword dispatch in the explanation path).
- **Depends on:** the Shapley-DCLR leakage probe (W1-59); the discuss wire (W2-09)
- **Scope:** Build the narration read-path that consumes the Shapley-DCLR claim corpus + score and emits a plain-language explanation surfaced through the discuss-with-me layer. The leakage-domain data adapter + the plain-language framing contract live here; the agent-desk read-path does the LLM translation.
- **Done when:** a real eval period with a recorded Shapley-DCLR renders a jargon-free explanation a non-technical founder can act on (real data, zero mock); the surface is read-only (a grep confirms no order path); the founder can drill from the score into the per-claim evidence.

### [W2-14] [V1] BUILD — Multi-model A/B shadow-mode (new clock starts while old serves)

- **Spec:** `06b §2` (clock reset) · flow-gap "[V1] D-RT1 multi-model A/B shadow-mode" · `specs/11 §4.2` (ModelRegistry shadow / production) · **Value-anchor:** the desk never has an unvalidated model on capital — a new model version starts accruing its forward-live-paper track record from zero WHILE the proven old version still serves live.
- **Invariants (4):** (1) a new model enters SHADOW and starts its own post-cutoff forward-live-paper clock at zero; (2) the old (proven) model stays in PRODUCTION serving live until the new one earns its rungs forward; (3) the two tracks are benchmarked separately (no carry-forward of the old clock to the new); (4) shadow predictions are recorded but never reach the gate-as-live until promoted.
- **Depends on:** the LLM forward-live-paper rule + clock-reset (W1-56)
- **Scope:** Wire the ModelRegistry shadow→production lifecycle to the forward-live-paper clock: a new model version registered as shadow arms a fresh post-cutoff clock; promotion to production requires the new clock to clear its rungs forward while the old served. polars-native at the boundary.
- **Done when:** registering a new model version in shadow starts a zero post-cutoff clock (real registry, read-back verified); the old version continues serving live; a promotion attempt before the new clock clears its forward window is rejected; the two model tracks' metrics are recorded separately.

### [W2-15] [V1] BUILD — Plain-dollar max-loss-if-venue-fails read-path

- **Spec:** `07 §5.4` (per-venue exposure) · `§8` (audit / state) · flow-gap "[V1] Plain-dollar 'max loss if this venue fails entirely'" · **Value-anchor:** on the connectivity-loss alert, a % is less actionable when the founder is anxious — a plain-dollar "you could lose up to $X if Bybit fails entirely right now" is what the founder actually needs in an incident (Flow 06 happy-moment).
- **Invariants (3):** (1) computes per-venue worst-case dollar loss from the SAME in-memory per-venue exposure the `venue_cap` gate reads (one source of truth); (2) excludes cold-storage (trading capital only, matching §5.4); (3) the figure is a read-path DERIVED from gate state, never a parallel computation.
- **Depends on:** the per-venue + asset-class exposure caps (W1-72)
- **Scope:** Build the read-path computing per-venue max-dollar-loss from the gate's in-memory exposure cache. Plain-dollar output. This is the DATA read-path; the UI render is the W3-31 Book wire.
- **Done when:** given a portfolio with venue exposure, the read-path returns the correct max-dollar-loss per venue (read-back verified); cold-storage excluded; a unit test asserts the figure matches the gate's exposure source.

### [W2-16] [V1] BUILD — Visual P&L peak-to-breach timeline read-path

- **Spec:** `07 §6`, `§6.1` (durable transition log) · flow-gap "[V1] Visual P&L peak-to-breach timeline on the breaker alert — data exists; rendering unspecified" · **Value-anchor:** when a breaker fires, the founder wants to SEE the path from NAV peak to the breach point — the data (peak, transitions, daily-loss) all exists in the breaker's durable log; this is the read surface that turns it into the timeline (Flow 06).
- **Invariants (3):** (1) the timeline is reconstructed from the durable breaker-transition log (§6.1) — the same write-before-act events, never a re-derivation; (2) it pins NAV-peak, each ladder transition, and the breach point with timestamps; (3) read-only (never mutates breaker state).
- **Depends on:** the C3 crash-durable breaker recovery (W1-75) — the durable transition log
- **Scope:** Build the read-path that reconstructs the peak→breach timeline from the durable transition event log. Emits the timeline data structure; the chart render is the W3 Risk-banner / Book surfaces.
- **Done when:** given a sequence of breaker transition events, the read-path returns the correct peak→breach timeline (peak, transitions, breach, timestamps); a Tier-2 test seeds transitions in DataFlow and asserts the reconstructed timeline.

---

## W2 dead-man's-switch liveness wire + slop gate

### [W2-17] [V1] WIRE — Dead-man's-switch heartbeat SOURCE ← Nexus HITL liveness (C6)

- **Spec:** `07 §7.2` (liveness = HITL session activity / acknowledged ping) · `§10` (Nexus HITL channel) · `specs/04` (HITL surface) · flow-gap "[V1] Kill switch reachable from a mobile / minimal interface" · **Value-anchor:** the dead-man's-switch is only real if a real Nexus HITL liveness signal feeds it. The founder's actual HITL session activity (or an acknowledged ping) IS the heartbeat — wiring the real source closes the C6 single-operator de-risk loop.
- **Invariants (3):** (1) the heartbeat watcher consumes a REAL Nexus HITL liveness signal (session activity / acknowledged ping); (2) the human-kill action from the HITL surface triggers the chosen kill level <5s and is audited with operator identity; (3) the kill is always available regardless of breaker state.
- **Depends on:** the dead-man's-switch heartbeat → HALTED build (W1-77); the kill-switch taxonomy (W1-76); the auth / ws context (W2-03)
- **Scope:** Wire the Nexus HITL liveness signal into the heartbeat watcher (real source, no mock heartbeat) and the human-kill button → kill engine. Audited with operator identity.
- **Done when:** real HITL session activity resets the dead-man timer end-to-end; a human-kill from the HITL surface halts within 5s and is audited with operator identity; killing the HITL liveness ages past `DEADMAN_TTL` → HALTED (Tier-2, zero mock).

### [W2-18] [V1] GATE — UI Wave 1+2 /i-audit slop gate (greyscale check)

- **Spec:** `01-uiux §5.3B`, `§5.3C` (reviewable ship checklist incl. greyscale) · `D5` (i-audit from Wave 1) · **Value-anchor:** D5 RATIFIED — the first Decision Packet sets the density / type / color precedent every later component inherits; slop caught in W4 forces re-polishing W2–W3, so the early gate is front-loaded insurance.
- **Invariants (3):** (1) `/i-audit` runs at the end of W2 before merge (FAIL = 3+ fingerprints blocks the wave); (2) the §5.3.C 7-point checklist incl. the greyscale check (lose zero load-bearing meaning) is the pass/fail gate; (3) the greyscale check is a named line item with an executing owner, not free-floating prose.
- **Depends on:** W2-04 … W2-12 (the gate fires at wave end across all W2 render surfaces)
- **Scope:** Wire `/i-audit` into the W2 merge gate. The greyscale check (risk / conviction / verdict / risk-bullets survive greyscale) is a named line item.
- **Done when:** the W2 merge is gated on `/i-audit` (0–2 fingerprints PASS); the greyscale check passes; the first Decision Packet precedent is recorded for W3 to inherit.

---

**Cross-domain dependency note for the synthesizer:** every W2 WIRE depends on a backend handler / read-path landing first — sequence each after its named producer: W2-01 (the backend HEAD) before every packet/queue wire; the `discuss` LLM relay (W1-42) + gate `dispose()` (W1-78) before W2-09; the `evidence_refs` expansion handler before W2-11; the risk-gate per-venue exposure (W1-72) + the durable breaker log (W1-75) before the W2-15/W2-16 read-paths; the HITL liveness + kill engine (W1-76/W1-77) before W2-17. The DecisionPacket contract test (W0-15) is the cross-domain interlock — wire it against the REAL W2-01 `propose_trade` return shape. The First-Run sample-verify CTA (W2-12) resolves against the W3-35 chain-verify — sequence that one wire after W3-35.
