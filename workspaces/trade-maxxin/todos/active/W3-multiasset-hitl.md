# W3 — Phase-1 multi-asset + HITL live (Rung 2) + UI Wave 3–4

**Wave class:** [V1] — the founder's Phase-1: FX (OANDA) + equities/ETF (Alpaca) under the common abstraction, the full HITL-live loop, the autonomy ladder + ceremonies, and the unified Book + governance UI. This is the first wave that puts real money under the gate (SHADOW→ENFORCE).

**First-class sub-waves (F6 wave-loop declaration):**
- **W3a — adapters + risk/allocator multi-asset.** FX / Equity / ETF adapters under the C6 abstraction + the meta-allocator BL views + multi-asset VaR/CVaR / stress-correlation + cross-asset/macro feature siblings.
- **W3b — autonomy ladder + ceremonies + ENFORCE.** Rung→posture state machine, C5-PRECOMMIT manifest, rung-promotion gate, signed-widening ceremony, OQS, D-RT1 demotion, drawdown breaker, frozen-context defenses, and the gate flip SHADOW→ENFORCE.
- **W3c — unified Book + governance UI + C6/C8 suites.** LiveFeed transport, unified Book, Risk banner, Audit Anchor, Autonomy gauge, KILL surface, and the C6/C8 binding-constraint test suites (F2 shard, F5 four v1 adapters).

| Sub-wave | Cumulative load-bearing invariants | Harness-backed? | Bound |
| -------- | ---------------------------------- | --------------- | ----- |
| W3a (adapters + allocator) | inv≈30 | y (testnet / paper round-trips) | ≤30–50 — within |
| W3b (ladder + ceremonies + ENFORCE) | inv≈40 | y (integration suite W3-23) | ≤30–50 — within |
| W3c (Book + gov UI + suites) | UI ≤10 / render-wire pair; suites harness:y | mixed | UI ≤10 / suite ≤30–50 — within |

**Inter-wave gates (F6 G1–G5):**
- **Entry — G(W2→W3):** the LiveFeed latency receipt (W3-28) is the gating FIRST step of W3c's live-data layer — it picks WebSocketFeed vs PollingFeed before any Book wire depends on transport.
- **W3a→W3b:** the multi-asset adapters live (paper / practice round-trips green) before the ladder enforces a multi-asset envelope.
- **W3b→W3c:** the gate flip SHADOW→ENFORCE (W3-12) + the autonomy ladder integration suite (W3-23) green before the governance UI wires to a live-enforcing gate.
- **Exit — G(W3→W4):** ladder Rung-2 ENFORCE (W3-12) + the C6/C8 suites (W3-24/W3-25) green; the Rung 2→3 walk is a W4 deliverable (W4-16) — W3-26 walks Rung 0→1→2 ONLY (F2).

**C3 dependency:** every W3 todo implicitly depends on **W0 C3=GO** — not duplicated per-todo.

---

## W3a — Adapters + risk/allocator multi-asset

### [W3-01] [V1] [W3a] BUILD — FX adapter (OANDA-practice) under common abstraction
- **Spec:** `02 §4.2, §3.1, §5` · **Value-anchor:** multi-asset expansion (Phase-1) — the founder's FX theses execute through the SAME `AssetClassAdapter` surface, proving the abstraction holds (C6) across a second asset class.
- **Invariants (4):** (1) implements the same `AssetClassAdapter` ABC (zero router change to add it); (2) the `v20` SDK is imported lazily; (3) `environment=PAPER` = `api-fxpractice.oanda.com` base-URL only; (4) OANDA `clientRequestID` is the idempotency-key carrier; the FX `MarketCalendar` (Sun-5pm-ET open, weekend-closed gap risk) is asset-class-aware.
- **Depends on:** the `AssetClassAdapter` ABC (W1-12); the idempotent submission wrapper (W1-26, reused unchanged)
- **Scope:** Implement the OANDA `FxAdapter` (submit / cancel / status / positions / balance / calendar) translation logic + the carry / swap `get_financing_cost`. Structure only; live wiring is W3-02.
- **Done when:** structure complete; the OANDA order-type map (MARKET / LIMIT / STOP / BRACKET / TRAILING) round-trips; the FX calendar reports correct session open / close; reuses the idempotency wrapper with zero changes to it.

### [W3-02] [V1] [W3a] WIRE — FX adapter live vs OANDA practice + pending onboarding state
- **Spec:** `02 §4.2, §11` · flow-gap "[V1] OANDA-practice pending account state" · **Value-anchor:** the founder onboards on Bybit + Alpaca immediately while FX credentials are still provisioning — FX shows a "pending" state instead of blocking the whole desk.
- **Invariants (4):** (1) zero mock — a real OANDA-practice round-trip; (2) credentials from `.env`; (3) an un-provisioned OANDA account surfaces an explicit `PENDING` adapter state (not an error that blocks other venues); (4) cross-rate P&L converts to USD base.
- **Depends on:** FX adapter BUILD (W3-01); the Nexus webhook receiver (reused for OANDA fills — the W1 webhook receiver, referenced as the `W1-81relay` wiring edge)
- **Scope:** Wire the OANDA adapter to the real practice endpoint; implement the `PENDING` account state so onboarding proceeds venue-by-venue. Real fill round-trip through the same OMS path.
- **Done when:** a real OANDA-practice order fills and reads back; with no OANDA credentials, the adapter reports `PENDING` and the desk still operates on other venues; real data flows end-to-end, zero mock.

### [W3-03] [V1] [W3a] BUILD — Equity adapter (Alpaca-paper) + session/settlement enforcement
- **Spec:** `02 §4.3, §3.1, §2.4` · **Value-anchor:** multi-asset (Phase-1) — the founder's equity theses execute under the same abstraction; session / settlement enforcement prevents the founder accidentally placing an invalid after-hours market order.
- **Invariants (5):** (1) implements the `AssetClassAdapter` ABC unchanged; (2) `alpaca-py` lazy-imported; (3) `environment=PAPER` = `paper-api.alpaca.markets`; (4) market orders outside regular hours blocked (extended-hours route as limit-only); (5) T+1 `settled_cash` vs `pending_settlement` tracked; Alpaca `client_order_id` is the idempotency carrier.
- **Depends on:** the `AssetClassAdapter` ABC (W1-12); the idempotent submission wrapper (W1-26)
- **Scope:** Implement the Alpaca `EquityAdapter` (translation, equity `MarketCalendar` 9:30–16:00 ET, session enforcement, settlement tracking, short-borrow availability check). Structure only — live wiring is W3-04.
- **Done when:** structure complete; an out-of-hours market order is blocked with a typed error; T+1 settlement state computes correctly; reuses the idempotency wrapper unchanged.

### [W3-04] [V1] [W3a] WIRE — Equity adapter live vs Alpaca paper (real fills + corporate actions)
- **Spec:** `02 §4.3, §11` · **Value-anchor:** Phase-1 first equity paper trade — the founder's real Alpaca-paper fills flow through OMS; corporate-action quantity adjustments keep positions correct.
- **Invariants (3):** (1) zero mock — a real Alpaca-paper round-trip; (2) credentials from `.env`; (3) a corporate-action feed adjusts position quantity + cost basis (split / dividend) through the bitemporal `Position` append.
- **Depends on:** Equity adapter BUILD (W3-03); the Nexus webhook receiver (reused for Alpaca fills)
- **Scope:** Wire the Alpaca adapter to the real paper endpoint; subscribe to corporate-action feeds and apply quantity / cost-basis adjustments as new `Position` rows. Real fill round-trip.
- **Done when:** a real Alpaca-paper order fills and reads back through OMS; a simulated split adjusts position quantity via a new bitemporal `Position` row (old row's `valid_to` stamped, not overwritten); real data, zero mock.

### [W3-05] [V1] [W3a] BUILD+WIRE — ETF adapter (extends Equity) + NAV premium/discount signal
- **Spec:** `02 §4.4` · **Value-anchor:** Phase-1 ETF rotation — the founder's regulated crypto-spot ETF exposure (IBIT / FBTC) trades through the same surface as equities; NAV premium / discount is surfaced as a cost signal so the founder doesn't treat ETF price as NAV during stress.
- **Invariants (3):** (1) a thin extension of `EquityAdapter` (same T+1, same hours, same order types); (2) `get_nav_premium_discount(etf_id)` polls NAV as a cost signal; (3) crypto-spot ETFs (IBIT / FBTC / ETHA) handled identically to any equity ETF (no on-chain mechanics).
- **Depends on:** Equity adapter BUILD (W3-03) + WIRE (W3-04)
- **Scope:** Build the `EtfAdapter` as a subclass adding NAV-premium polling and `get_holdings` for LLM context enrichment, then wire NAV polling to the real fund-provider / NAV source. Small surface — extension, not a new adapter (combined build+wire within budget).
- **Done when:** an ETF order routes through the equity path unchanged; `get_nav_premium_discount` returns a live premium / discount for IBIT; real NAV data, zero mock.

### [W3-06] [V1] [W3a] BUILD — Portfolio-Optimization node (MV / BL / HRP / Kelly via PyPortfolioOpt)
- **Spec:** `03 §4.1` (optimization methods + BL views from LLM payload) · `specs/11 §4.1` (the LARGEST single build; wrap PyPortfolioOpt; BL view payload locked early; polars-boundary discipline) · **Value-anchor:** the meta-allocator's LLM conviction → BL views → classical optimizer is the Phase-1 capital-distribution spine; this is where the founder's multi-asset book gets sized.
- **Invariants (6):** (1) wrapped as a desk Core-SDK `PortfolioOptimizationNode` under the allowlist discipline (PyPortfolioOpt is a gap lib, not a bare desk import); (2) consumes `bl_views` / `bl_confidence` from the typed §5.1 payload as BL μ / Ω-diagonal — locked early, stable across graduation; (3) HRP is the fallback when BL views are absent (§4.1); (4) quarter-Kelly per-position cap `= Kelly × 0.25 × min(1, live_weeks/target_weeks)` is applied (D-RT3); (5) polars-native at the boundary (`interop.py` discipline — convert only at the PyPortfolioOpt edge); (6) `thesis_approved=False` ⇒ zero allocation (handoff invariant honored).
- **Depends on:** the locked handoff schema (W1-14, BL view payload); the meta-allocator (W3-08, produces BL views). This is the largest item — sharded: this todo is the optimizer core (MV / BL / HRP + Kelly cap); the WIRE (W3-07) + the cross-strategy stress-correlation gate are separate todos.
- **Scope:** Build the optimization node: MV baseline, Black-Litterman (views from the typed payload), HRP fallback, quarter-Kelly per-position cap. polars→PyPortfolioOpt→polars at the single boundary. Designed for graduation to `kailash_ml.portfolio.*`.
- **Done when:** given typed BL views the node returns BL-optimized weights; with views absent it falls back to HRP; the quarter-Kelly cap binds per position; `thesis_approved=False` yields zero weights; the polars boundary has exactly one conversion point (grep gate); a raw PyPortfolioOpt import outside the node fails framework-first.

### [W3-07] [V1] [W3a] WIRE — Portfolio optimizer vs live meta-allocator BL views + signals
- **Spec:** `03 §4.1` + `§6` (meta-allocator) · `specs/11 §4.1` · **Value-anchor:** Phase-1 "meta-allocator online (LLM conviction → Black-Litterman views → classical optimizer)" — a node fed hardcoded views is the mock-data bug; the founder's first live multi-asset sizing must run on real LLM-generated views.
- **Invariants (3):** (1) BL views flow from the real meta-allocator Kaizen agent's typed payload, zero mock views; (2) classical signal scores + covariance feed real (forward) data, not backtest; (3) the optimizer's weights flow into the real sizing / risk-gate path (D-RT3 quarter-Kelly already applied).
- **Depends on:** Portfolio-Optimization node BUILD (W3-06); the meta-allocator agent (W3-08); the multi-asset stress-correlation refinement (W3-09)
- **Scope:** Connect the optimizer to the live meta-allocator BL view payload + real classical signals + real covariance from the seeded multi-asset store. Verify end-to-end weights → risk-gate handoff.
- **Done when:** real BL views from the meta-allocator produce real optimized weights end-to-end, zero mock; weights reach the risk gate; the forward-only data invariant holds across crypto + FX + equities.

### [W3-08] [V1] [W3a] BUILD — Meta-allocator agent BL-view production (A2A)
- **Spec:** `04 §4.5` (meta_allocator) · `03 §6` · **Value-anchor:** the meta-allocator reasons about capital across strategies; its LLM conviction → typed Black-Litterman views is the input the W3-06 optimizer prices — the LLM reasons, the classical optimizer computes.
- **Invariants (3):** (1) the meta_allocator uses `A2ACoordinatorNode` + `LLMAgentNode` with A2A semantic routing (no keyword / dispatch table); (2) its output is the typed §5.1 `bl_views` / `bl_confidence` payload (every view has a confidence); (3) it never sizes — the classical optimizer does the math.
- **Depends on:** the risk-officer + meta-allocator reasoning agents (W1-43); the debate / ThesisRecord (W1-41)
- **Scope:** Build the meta-allocator BL-view production: A2A-routed reasoning over per-strategy conviction emitting the typed BL-view payload. No sizing math. The classical optimizer (W3-06) consumes it.
- **Done when:** the meta_allocator routes via A2A semantic matching (redteam grep: no keyword map); it emits a schema-valid `bl_views` / `bl_confidence` payload; no sizing logic exists in the agent.

### [W3-09] [V1] [W3a] WIRE — VaR/CVaR + stress-correlation refinement for multi-asset
- **Spec:** `07 §4.1` (VaR / CVaR) · `§5.3` (stress-correlation) · `specs/11 §7` Phase-1 · D-RT3 · **Value-anchor:** Phase-1 adds FX (OANDA) + equities / ETF (Alpaca); the VaR / CVaR + stress-correlation math must extend to a cross-asset-class book so the founder's first multi-asset live capital is correlation-disciplined (not just crypto).
- **Invariants (4):** (1) VaR / CVaR + stress-correlation compute correctly across mixed asset classes (crypto / FX / equity / ETF); (2) cross-asset-class correlations enter the ρ-stress (no asset-class blind spot); (3) `asset_class_cap` per the multi-asset table (crypto 0.50 / FX 0.40 / equities+ETF 0.60); (4) the <10ms hot-path contract still holds with the larger book.
- **Depends on:** the stress-correlation pre-trade gate (W1-71); the hard-limit caps (W1-68); FX adapter (W3-01); Equity adapter (W3-03)
- **Scope:** Extend the stress + VaR / CVaR computation to the multi-asset book; populate per-asset-class caps; re-validate the hot-path benchmark with a multi-asset portfolio. The W3 refinement of the W1 crypto-only gate.
- **Done when:** a mixed crypto + FX + equity portfolio computes correct stressed loss + VaR / CVaR; the multi-asset `asset_class_cap` fires correctly per class; the <10ms p99 gate still passes with the larger book.

### [W3-10] [V1] [W3a] BUILD — Cross-asset/macro feature family + ruptures/GMM regime siblings
- **Spec:** `03 §3.1` (cross-asset / macro family) + `§3.3` (ruptures changepoint + GMM / k-means online regime-shift alerts) · flow-gap-G6 · **Value-anchor:** Phase-1 position / thematic desk + the founder's macro theses (G6) — ETF rotation / macro thematic IC is regime-dependent; the cross-asset features + online regime-shift alerts feed the W3 position desk.
- **Invariants (4):** (1) cross-asset / macro features computed point-in-time (D-RT1 — macro data is the classic look-ahead trap); (2) macro feeds read through the DataFlow canonical store (C8), extending `specs/01`; (3) ruptures / GMM are supplementary online regime-shift ALERTS feeding DriftMonitor — they do NOT replace the offline HMM as the primary regime gate; (4) routed through kailash-ml engines / the allowlist (ruptures is a gap lib).
- **Depends on:** the classical feature engineering node (W1-17, extends it); the HMM RegimeNode (W1-21); the macro / alt point-in-time feeds (W1-89 — the founder-gate-flagged macro feed; if deferred to W3 per F7, this todo's macro-feature dep re-points here)
- **Scope:** Extend the feature node with the cross-asset / macro family for the position horizon, and add ruptures-changepoint + GMM / k-means as online regime-shift alert siblings to the HMM (feeding DriftMonitor). Kept out of W1 to respect the capacity budget on the W1 feature node.
- **Done when:** macro / cross-asset features resolve point-in-time against the live store (leakage + C8 gates green); ruptures / GMM emit online regime-shift alerts into DriftMonitor without displacing the HMM primary gate; allowlist / framework-first grep clean.

---

## W3b — Autonomy ladder + ceremonies + ENFORCE

### [W3-11] [V1] [W3b] BUILD — Rung → posture → enforcement-mode state machine
- **Spec:** `08 §1, §3, §8.1` · `09 §3` · **Value-anchor:** the ladder is the primary answer to D4 ("extend to D, as fast as possible") — each rung an explicit, objective regime so time is spent accumulating evidence, not debating thresholds (founder is owner + approver + beneficiary).
- **Invariants (5):** (1) Rung 0/1 = SHADOW (logs, never blocks); (2) Rung 2/3 = ENFORCE; (3) PSEUDO / TOOL / SUPERVISED / DELEGATING posture per rung; (4) every decision tagged `autonomy_rung: int` in the audit anchor; (5) `DISABLED` mode requires `PACT_ALLOW_DISABLED_MODE=true` and is never used in any trading run.
- **Depends on:** the PACT AuditChain (W1-80) + the 8-field anchor (W1-81) — so `autonomy_rung` is recorded
- **Scope:** Build the rung→(posture, enforcement, verdict-behavior) mapping per §8.1, each rung a `TrustPostureLevel` + `ConstraintEnvelopeConfig` pair. SHADOW for 0/1, ENFORCE for 2/3. Tag every verdict's anchor with `autonomy_rung`. No promotion logic yet (W3-14).
- **Done when:** a Rung-0/1 order in SHADOW logs a verdict and never raises; a Rung-2 over-size order is `held`; a Rung-3 in-envelope order is `auto_approved`; each anchor carries the correct `autonomy_rung`.

### [W3-12] [V1] [W3b] GATE — Gate switches SHADOW→ENFORCE for HITL-live (Rung 2)
- **Spec:** `07 §8` (HITL_REQUIRED → held → Nexus; REJECT → blocked → order NOT sent) · `specs/11 §4.2` PACT (SHADOW / ENFORCE / DISABLED), `§7` Phase-1 (every order HELD for HITL) · C5 · **Value-anchor:** Phase-1 is first live capital with the human as backstop — the gate flips from SHADOW (record) to ENFORCE (block): a REJECT actually stops the order, a HITL_REQUIRED actually routes to the founder's approval queue. The moment the gate becomes load-bearing for real money.
- **Invariants (3):** (1) in ENFORCE mode, REJECT → `GovernanceBlockedError`, order NOT sent; (2) HITL_REQUIRED → `GovernanceHeldError`, routed to Nexus HITL, order NOT sent; (3) the SHADOW→ENFORCE switch is a config change with a CI-checkable rung-gate (C5), not a code change.
- **Depends on:** the dispose → PACT verify_action WIRE (W1-79); the autonomy-rung envelope enforcement (W3-15); the rung-promotion gate (W3-14)
- **Scope:** Flip the gate to ENFORCE for Rung 2; verify blocked / held verdicts actually stop / route orders against the real router. The CI-checkable rung threshold (C5) is committed config.
- **Done when:** in ENFORCE, a REJECT verdict prevents the order reaching the adapter (asserted end-to-end); a HITL verdict routes to the real Nexus approval queue, order held; the mode switch is a committed config a CI check reads (C5).

### [W3-13] [V1] [W3b] BUILD — C5-PRECOMMIT signed time-locked gate manifest
- **Spec:** `08 §2` · `specs/11 §5 C5` · **Value-anchor:** the single founder is owner + approver + beneficiary — without a structural lock the founder can relax thresholds after seeing results; the signed time-locked manifest is the only thing that makes "speed via objective gates" honest.
- **Invariants (5):** (1) thresholds written to `gate-manifest.toml` and Ed25519-signed BEFORE evidence collection; (2) committed to `main` before the observation window opens; (3) no field changeable until `time_lock_expires_at`; (4) `GovernanceEngine` verifies the manifest signature on every promotion attempt; (5) a promotion against an unsigned / modified manifest is rejected.
- **Depends on:** the rung → posture state machine (W3-11)
- **Scope:** Implement the gate-manifest signing / verification: time-lock duration = observation window per §2.2; the three §2.3 violation classes (post-lock modify, post-window-start threshold revision, unsigned-manifest promotion attempt) detected and audited `CRITICAL`, halting the promotion and requiring explicit human (non-LLM) resume.
- **Done when:** a promotion attempt against a tampered manifest is rejected with `EnvelopeVerificationError`; a threshold revision committed after `observation_window_start` is detected and audited `CRITICAL`.

### [W3-14] [V1] [W3b] BUILD — Rung-promotion gate (CI-Sharpe + monotonic-tighten + signed widen)
- **Spec:** `08 §3`, `§4` (C5-SHARPE-CI), `§8.4` · `09 §3`, `§13` · **Value-anchor:** human-only-advance + monotonic tightening is the structural guarantee the LLM cannot widen its own envelope or self-promote — the founder's trust expression made un-bypassable.
- **Invariants (6):** (1) promotion requires explicit human authorization (`sign_envelope(env, priv, signed_by=<founder>)`, Ed25519, 90-day expiry); (2) the CI lower-bound gate (`SR − 1.282·SE(SR)`) not point-Sharpe; (3) minimum-T rejection (T<63 / T<126 rejected regardless of point estimate); (4) a Rung-1→Rung-3 skip raises a typed error; (5) `RoleEnvelope.validate_tightening()` raises `MonotonicTighteningError` on widening in any of the 7 dimensions; (6) widening-by-omission (None child for a parent-constrained dimension) is a VIOLATION.
- **Depends on:** the C5-PRECOMMIT manifest (W3-13); L2 / L6 supply the live Sharpe series + trade count (cross-domain — synthesizer wires the metric source)
- **Scope:** Build the promotion decision: read the signed manifest thresholds, compute the CI lower bound over T trading days, gate on min-T validity, enforce no-rung-skip, and run `validate_tightening` for every envelope change. Auto-tighten allowed; widening only via a fresh signed envelope committed to `main`.
- **Done when:** a Rung-3 envelope is rejected when the signature is absent / expired; a Rung-1→Rung-3 skip raises a typed error; a drawdown-response narrowing passes `validate_tightening` and any widening raises; an early CI attempt (T<min) is rejected with SR=1.2 point estimate.

### [W3-15] [V1] [W3b] WIRE — Autonomy-rung envelope enforcement at gate (Rung 2 live C5/C9)
- **Spec:** `07 §2` (stage 8: autonomy-rung / envelope check), `§8` (monotonic tightening, signed Ed25519 widening), `§9` (`envelope_violation`, `posture_ceiling`) · `08` (ladder, C5) · `specs/11 §5 C5/C9` · flow-gap "[V1] Explicit envelope-widening ceremony" · **Value-anchor:** the gate ENFORCES the rung's envelope (it never advances the rung — Spec 06/08 own that). At Rung 2, every order is held; automatic narrowing (drawdown) is allowed, widening requires the founder's signed dated Ed25519 envelope (90-day expiry, fail-closed). The founder's own signed authority is the only widening path.
- **Invariants (4):** (1) the stage-8 envelope check reads the current rung's envelope (READ from Spec 08, never advances it); (2) automatic tightening (drawdown) allowed; (3) widening requires a signed dated Ed25519 envelope (90-day expiry, fail-closed); (4) an agent proposing `set_role_envelope` wider raises (`envelope_violation` / `posture_ceiling`).
- **Depends on:** the single `dispose` contract (W1-78); the dispose → PACT verify_action WIRE (W1-79); the rung → posture state machine (W3-11)
- **Scope:** Wire the stage-8 envelope check to the real PACT envelope + posture ladder; enforce monotonic tightening; verify signed-widening acceptance + agent-widening rejection. The widening CEREMONY surface is W3-16 / Nexus.
- **Done when:** a real signed Ed25519 envelope widens the gate's limits (read-back); an expired (>90d) envelope fails closed; an agent-originated widening raises `envelope_violation`; automatic drawdown narrowing applies (Tier-2, zero mock).

### [W3-16] [V1] [W3b] BUILD — Explicit envelope-widening ceremony
- **Spec:** `08 §8.4` · flow-gap "[V1] explicit envelope-widening ceremony" · **Value-anchor:** the user-flow validated that the permitted widening action is named but unspecified — the founder needs a concrete, auditable ceremony to safely loosen the envelope, not an undefined gap.
- **Invariants (4):** (1) widening = explicit human action (never LLM-initiated); (2) produces a new Ed25519-signed envelope committed to `main` before the engine applies it; (3) 90-day signature expiry, expired signed envelopes rejected fail-closed; (4) the ceremony emits a versioned PACT governance event (prior / new envelope, signing-key fingerprint, human actor).
- **Depends on:** the rung-promotion gate (W3-14)
- **Scope:** Specify and implement the four-step §8.4 widening flow as a callable ceremony (sign → commit → engine-apply-after-commit → expiry-enforce), emitting the transition anchor. Frozen `GovernanceContext` ensures the LLM structurally cannot invoke it.
- **Done when:** a widening ceremony with a valid signed + committed envelope applies and anchors the event; an expired-signature envelope is rejected fail-closed; an LLM-context attempt to widen raises `FrozenInstanceError`.

### [W3-17] [V1] [W3b] BUILD — OQS computation + min-sample attestation gate
- **Spec:** `08 §5` (C5-OVERRIDE-QUALITY) · **Value-anchor:** the original approval-rate gate is gameable by the founder (rubber-stamp or systematic-override); OQS measures whether human overrides ADDED value — the gate that keeps HITL from becoming a tax.
- **Invariants (5):** (1) `OQS = mean(P&L_human_substitute − P&L_llm_proposed)` over override events in the window; (2) a zero-or-negative OQS is the promotion gate (overrides not adding value); (3) ≥30 override events required or the gate is SKIPPED with a written human attestation stored in the audit record; (4) OQS measures override-value not strategy-quality (high OQS + negative Sharpe-CI does NOT unlock); (5) both gates pass independently.
- **Depends on:** the rung-promotion gate (W3-14); execution / P&L marks for the LLM-proposed-vs-human-substitute pair (cross-domain)
- **Scope:** Compute OQS over the HITL window using mark-to-market P&L for both the LLM-proposed and human-substitute actions; wire it as an independent Rung-2→Rung-3 gate alongside Sharpe-CI; implement the <30-events skip + attestation path.
- **Done when:** a window with positive OQS and passing Sharpe-CI unlocks; a high-OQS + negative-Sharpe-CI window does NOT unlock; a <30-override window requires a stored attestation to proceed.

### [W3-18] [V1] [W3b] BUILD — OQS rolling-30-trade display read-path
- **Spec:** `08 §5` · flow-gap "[V1] OQS display granularity" · **Value-anchor:** the user-flow asked for a rolling 30-trade out-of-sample-quality curve as an EARLY gate-warning — the founder sees the override-quality trend before the gate fires, not after.
- **Invariants (3):** (1) a rolling 30-trade window of OQS values exposed as a read surface; (2) computed from the same audit-anchored override events (no shadow store); (3) read-only (never mutates ladder state).
- **Depends on:** the OQS computation + min-sample attestation gate (W3-17); the W2/W3 Nexus UI renders this curve (cross-domain — synthesizer wires the read handler to the dashboard)
- **Scope:** Expose a rolling-30 OQS curve as a governance read-path (a PACT / DataFlow query over the override-event anchors). Logic + read endpoint only; the chart rendering is the UI domain's WIRE.
- **Done when:** querying the read-path returns the last-30-trade OQS series derived from real anchored override events; values match the §5 OQS definition by read-back.

### [W3-19] [V1] [W3b] BUILD — D-RT1 LLM post-cutoff demotion + model-version-bump protocol
- **Spec:** `08 §6` (D-RT1) · `specs/11 §5` · decisions `D-RT1` · **Value-anchor:** D-RT1 is the ratified moat-enabler — the LLM earns rungs ONLY on forward live-paper performance after its training cutoff; every model bump restarts the clock, so a memorized backtest can never buy autonomy.
- **Invariants (5):** (1) `GovernanceEngine` validates `live_paper_start` strictly after `model_cutoff` before any promotion; (2) a model-version bump resets `live_paper_start`, demotes the strategy to Rung-1/SHADOW, and voids prior rung evidence (preserved in audit, not re-used); (3) classical-signal / risk / execution changes do NOT restart the clock; (4) the bumped component is documented in strategy config; (5) `post_cutoff_days` computed, not hand-entered.
- **Depends on:** the rung-promotion gate (W3-14)
- **Scope:** Implement the §6 model-version tracking (strategy config block) + the §6.2 five-step bump protocol + the §6.3 non-restart exclusions. The pre-promotion `live_paper_start > model_cutoff` check is a gate predicate.
- **Done when:** a promotion with `live_paper_start <= model_cutoff` is rejected; a model bump demotes to Rung-1 and voids (but audit-preserves) prior evidence; a classical-model retrain leaves the clock untouched.

### [W3-20] [V1] [W3b] BUILD — C5-DRAWDOWN circuit-breaker + inter-rung persistence policy
- **Spec:** `08 §7` (C5-DRAWDOWN) · flow-gap "[V1] C5 drawdown inter-rung persistence" · **Value-anchor:** the user-flow surfaced an unresolved policy — does CAUTIOUS / RESTRICTED at gate-eval BLOCK the rung gate or merely pause it? The founder needs a deterministic answer so drawdown state and promotion interact safely (D-RT3 conservative posture).
- **Invariants (6):** (1) NORMAL / CAUTIOUS / RESTRICTED / HALTED / RESUME_PENDING transitions per §7.1 thresholds; (2) the crypto sub-portfolio uses the tighter §7.2 thresholds; (3) daily breakers (§7.3) trigger HALTED immediately bypassing intermediate states; (4) automatic tightening via `SuspensionTrigger.BUDGET`; (5) reverse transitions (toward NORMAL) require human action (LLM cannot self-resume); (6) **resolved inter-rung policy** — a non-NORMAL drawdown state at gate-eval BLOCKS the rung promotion (deterministic, audited), not a silent pause.
- **Depends on:** the rung → posture state machine (W3-11); L4 risk engine supplies drawdown / NAV numbers as pre-computed gate inputs (cross-domain — sub-10ms hot-path, no DB read)
- **Scope:** Build the canonical drawdown state machine (§7.1–§7.3), wire crypto-tighter thresholds, and make the inter-rung persistence decision explicit: a CAUTIOUS+ state at a promotion-gate evaluation blocks the climb and anchors the block. Resolve the flow-gap in `specs/08 §7` same-shard.
- **Done when:** a 5%→10%→15% drawdown walks NORMAL→CAUTIOUS→RESTRICTED→HALTED automatically; a daily-loss ≥5% jumps straight to HALTED; an LLM cannot self-resume; a promotion attempted while CAUTIOUS is blocked-and-anchored; the spec's persistence policy is updated.

### [W3-21] [V1] [W3b] BUILD — Frozen GovernanceContext + NaN/Inf gate defenses
- **Spec:** `08 §8.5, §8.6` · `09 §2` (C-TESTABLE-1/2), `§13` · **Value-anchor:** the LLM plane must structurally never widen its own envelope or be confused into infinite sizing — the hard L3/L4 wall (`specs/11 §1`) that makes bounded autonomy safe.
- **Invariants (4):** (1) LLM agents receive `engine.get_context()` → `GovernanceContext(frozen=True)`, never the engine; (2) any mutation (`ctx.posture = AUTONOMOUS`) raises `FrozenInstanceError`; (3) all numeric context fields validated via `math.isfinite()` before sizing; (4) a NaN / Inf value → `held` verdict + `flagged` audit (never a silent `auto_approved`).
- **Depends on:** the rung → posture state machine (W3-11)
- **Scope:** Wire `get_context()` to hand frozen contexts to all desk agents; add the `math.isfinite()` validation to every numeric context field (NAV, sizes, Sharpe, drawdown, cost) in the gate. Both are testable invariants the gate already specs.
- **Done when:** a frozen-context mutation raises `FrozenInstanceError`; a NaN-cost `OrderIntent` produces a typed `held` / `flagged` rejection, not a silent `auto_approved`.

### [W3-22] [V1] [W3b] WIRE — Auto-derisk LADDER ACTION on drift breach (C-EVO12) (F3)
- **Spec:** `08 §7` · `05` · `06a §8` · **Value-anchor:** F3 — C-EVO12 requires not just drift DETECTION but a ladder ACTION; a drift breach must trigger a rung-hold / auto-derisk, not merely raise an alert; the founder's alpha-decay protection only works if the breach drives a real envelope change.
- **Invariants (3):** (1) a performance-drift breach (from the W4-12 drift monitor) drives a deterministic ladder ACTION — rung-hold / auto-derisk — not just a detection log; (2) the action is audited (the rung change anchors); (3) the de-risk is a structural numeric guard on the drift verdict (permitted conditional), never LLM reasoning.
- **Depends on:** the C5-DRAWDOWN breaker (W3-20); the performance-drift monitor (W4-12 — note: this WIRE consumes the W4 drift producer; sequence the action-wiring after W4-12 lands, OR ship the hold-on-breach hook in W3 and connect the live drift feed at the W3→W4 boundary)
- **Scope:** Wire the drift-breach signal to a ladder ACTION (rung-hold / auto-derisk) on the breaker / ladder, audited. The drift DETECTION statistic is W4-12's; this todo owns the ACTION the breach triggers (F3: confirm the action is owned by a WIRE todo, not only detection).
- **Done when:** a seeded drift-breach drives a real rung-hold / auto-derisk ladder transition (not just an alert); the transition anchors; the de-risk is a structural branch on the drift verdict (no LLM call).

### [W3-23] [V1] [W3b] TEST — Autonomy-ladder + C9 gate integration suite
- **Spec:** `08 §3-7` · `09 §5` · **Value-anchor:** these are the founder's safety guarantees; a passing-isolation test next to a broken composed gate is institutional theatre — the ladder must be walked end-to-end (financial / security-critical → 100% coverage).
- **Invariants (4):** (1) every named §3 rung-entry threshold has a CI-checkable test; (2) no rung-climb without its committed config value (C5 testable); (3) the four C9 assertions pass; (4) promotion-skip and unsigned-envelope paths covered.
- **Depends on:** W3-11 … W3-22 (all W3b ladder BUILD / WIRE todos)
- **Scope:** Tier-2 integration tests exercising the full promotion path (manifest → CI-Sharpe → OQS → D-RT1 → drawdown-persistence → signed widening) and the four C9 minimums against real PACT objects (no mocking of the gate). Behavioral assertions (call → assert raise / verdict), not source-grep.
- **Done when:** the suite walks Rung 0→1→2 with each gate firing on real data; every blocked / held path asserts the typed error; coverage of the gate / ladder code is 100%. (The Rung 2→3 walk lives in W4-16 — F2: do NOT require W4 producers here.)

---

## W3c — Unified Book + governance UI + C6/C8 binding suites

### [W3-24] [V1] [W3c] TEST — C6 suite: registry-swap 9.1 + venue_exposure 9.2 + 5-failure halt 9.4 (4 adapters) (F2/F5)
- **Spec:** `02 §9` (C6) · `07 §5.4` · **Value-anchor:** C6 (binding, founder-ratified) — the founder's capital is only as safe as the venue-abstraction is TESTED; the spec mandates every execution suite assert registry-swap parity, the venue cap, and the 5-failure halt across the four v1 adapters.
- **Invariants (4 — F2 C6 slice):** (1) registry-swap produces identical router behavior (C6 §9.1) across the four adapters; (2) `venue_exposure_check` returns False past the per-venue cap (C6 §9.2 — coordinate with the risk domain which owns the check); (3) a 5-failure injection halts the venue (C6 §9.4); (4) the suite enumerates EXACTLY the four v1 adapters (F5): Crypto/Bybit-testnet, FX/OANDA-practice, Equity/Alpaca, ETF/Alpaca — Hyperliquid is Phase-2 (W5-03), excluded.
- **Depends on:** FX adapter (W3-01), Equity adapter (W3-03), ETF adapter (W3-05), Crypto adapter (W1-24), dead-man's-switch (W1-29)
- **Scope:** Author the Tier-2 C6 binding-constraint suite (real testnet / paper infra, no mocking) asserting registry-swap parity + the venue cap + the 5-failure halt across the four v1 adapters. (F2: this is the C6 slice — C8 restart-reproducibility is W3-25; the ladder walk is W3-26.)
- **Done when:** registry-swap parity holds for all four adapters; `venue_exposure_check` returns False past cap; a 5-failure injection halts the venue; the suite enumerates exactly the four v1 adapters; passes on real infra.

### [W3-25] [V1] [W3c] TEST — C8 restart-reproducibility: process-restart → identical snapshot (4 adapters) (F2/F5)
- **Spec:** `02 §10` · `01 §10` · **Value-anchor:** C8 (binding, founder-ratified) — a process restart mid-session must reproduce the identical position snapshot read from DataFlow, or the founder's position state is not trustworthy across a crash / restart.
- **Invariants (3 — F2 C8 slice):** (1) a process-restart mid-session yields the identical position snapshot through DataFlow (C8 §10); (2) state reconstructs from the DataFlow canonical store, never adapter memory; (3) the suite enumerates EXACTLY the four v1 adapters (F5: Crypto/Bybit-testnet, FX/OANDA-practice, Equity/Alpaca, ETF/Alpaca).
- **Depends on:** FX adapter (W3-01), Equity adapter (W3-03), ETF adapter (W3-05), Crypto adapter (W1-24), the C8 hot-store seam test (W1-88)
- **Scope:** Author the Tier-2 C8 restart-reproducibility suite (real infra, no mocking): write position state, restart the process, assert the reconstructed snapshot is identical across the four v1 adapters.
- **Done when:** a process restart mid-session yields the identical position snapshot through DataFlow for all four adapters; reconstruction reads only DataFlow canonical; passes on real infra.

### [W3-26] [V1] [W3c] TEST — Ladder-promotion integration walk Rung 0→1→2 + 4 C9 minimums (F2)
- **Spec:** `02 §9` · `06a §8` · `09 §5` · **Value-anchor:** F2 — the founder's rung climb must be objective-gated end-to-end; the Rung 0→1→2 walk + the four C9 own-account minimums prove the ladder is real, NOT a rubber-stamp. (The Rung 2→3 walk is a W4 deliverable — W4-16 — and is excluded here per F2: do not require W4 producers from a W3 test.)
- **Invariants (4):** (1) the integration walk traverses Rung 0→1→2 ONLY (F2); (2) the four C9 minimums fire (C9-1 supervisor-of-record, C9-2 procedures-doc, C9-3 promotion anchor, C9-4 explainability-block); (3) no rung is skipped; (4) regime-stratified pass is a hard gate at each rung.
- **Depends on:** the rung → posture state machine (W3-11); the rung-promotion gate (W3-14); the C9 own-account minimums (W1-83)
- **Scope:** Author the Tier-2 ladder-promotion integration walk Rung 0→1→2 with the four C9 minimums on real PACT objects. The Rung 2→3 walk moves to W4-16's suite (F2).
- **Done when:** the walk traverses Rung 0→1→2 objective-gated; the four C9 minimums fire; no rung-skip path exists; a regime-failing strategy is held; the Rung 2→3 walk is explicitly deferred to W4-16.

### [W3-27] [V1] [W3c] WIRE — CPCV/DSR/PBO at evolve-loop scale (1000-candidate overfit guard)
- **Spec:** `06a §3` (CPCV / DSR / PBO) · `specs/11 §7` Phase 2 ("1000 candidates → 50 spurious winners") · `06a §8` (regime stratification hard gate) · **Value-anchor:** D-RT2 self-evolving loop — the evolve loop's riskiest failure is finding noise at scale; CPCV + DSR + PBO + regime-stratification + capital-throttle are the defenses that keep the self-improving claim honest.
- **Invariants (4):** (1) every evolve-loop candidate runs the full Level-1→3 CPCV / DSR / PBO gate (not a cheaper proxy at scale); (2) the trial count accumulates across the ENTIRE candidate population (1000 candidates inflate the DSR trial count — under-count BLOCKED); (3) regime-stratified pass is a hard gate per candidate; (4) no candidate promoted without positive GT-Score in ≥3 of the 4 most recent walk-forward windows.
- **Depends on:** the DSR/PBO metrics (W1-54); the Walk-forward + CPCV engine (W1-50); the Monte Carlo robustness engine (W4-09); the GeneticOptimizationStrategy (W4-04) — note: this WIRE crosses into W4 producers; sequence at the W3→W4 boundary (it is tagged W3c as the evolve-scale guard wiring, but its full exercise depends on the W4 evolve-loop candidate stream)
- **Scope:** Wire the W1 CPCV/DSR/PBO + W4 MC engines into the evolve-loop candidate-evaluation path so every generated candidate clears the same proven-edge gate, with trial-count accumulation across the full population feeding the DSR. Regime stratification is a per-candidate hard gate. Real candidate data, zero mock.
- **Done when:** a 1000-candidate fixture run accumulates the true trial count into each survivor's DSR (the spurious-winner inflation is visible and gates them out); a regime-failing survivor is held; real evolve-loop candidates flow end-to-end through the gate with zero mock; the capital-throttle reads the gate verdict.

### [W3-28] [V1] [W3c] TEST — VERIFY-AT-BUILD Tier-2 LiveFeed latency test (ws-vs-polling gate)
- **Spec:** `01-uiux §2.6` (verify-at-build, marked inference) · `§7 Wave 3` (gating first step) · `04-nexus-api-ux §4.2 / §10-gap-1` · `D11` · **Value-anchor:** D11 RATIFIED — settles the unverified Nexus event-broadcast maturity before anything depends on it; under polling, leveraged-crypto LIVE trading is gated on confirmed push (Persona-A latency churn defense).
- **Invariants (3):** (1) pins `kailash-nexus` version; (2) opens a real ws client, writes a real Position row, asserts `position.delta` arrives within budget (<100ms target); (3) the PASS/FAIL receipt selects WebSocketFeed-primary or PollingFeed-fallback for the rest of W3.
- **Depends on:** the auth / ws context (W2-03); a writable Position surface + the Nexus event transport (cross-domain)
- **Scope:** The gating FIRST step of W3c's live-data layer. Write the Tier-2 latency test: pin the Nexus version, open a ws client, write a Position row, assert `position.delta` within budget. Record the [VERIFIED]/[REFUTED] receipt that picks the LiveFeed default. Real infra, no mock.
- **Done when:** the test runs against real Nexus and emits a durable PASS/FAIL receipt; the receipt names the chosen primary feed (WebSocket vs Polling); leveraged-crypto-live-trading gating is recorded if push is unconfirmed.

### [W3-29] [V1] [W3c] BUILD — LiveFeed interface (WebSocketFeed primary + PollingFeed fallback)
- **Spec:** `01-uiux §2.6` (one LiveFeed, two implementations) · `§2.5` (typed ws → Query cache mutations) · `D11` (transport-agnostic state contract) · **Value-anchor:** D11 — components consume `LiveFeed`, not the socket, so transport is a wiring choice not a redesign risk; the Wave-1 queue already consumes this interface and keeps working under either feed.
- **Invariants (5):** (1) one `LiveFeed` interface; (2) `WebSocketFeed` (single long-lived typed client) + `PollingFeed` (over `app.get_events(session_id)`) both implement it; (3) reconnect = bounded exponential backoff + jitter (1→2→4→8s cap) + re-subscribe; (4) events patch the Query cache (never refetch); (5) components consume `LiveFeed` only, never the socket directly.
- **Depends on:** the latency test (W3-28, selects the default); the auth / ws context (W2-03)
- **Scope:** Build the `LiveFeed` interface and both implementations. Map Nexus events → TanStack Query cache mutations (`position.delta` / `pnl.mark` / `fill.received` / `proposal.*` / `regime.changed`). Backoff + re-subscribe. Single typed ws client.
- **Done when:** the `LiveFeed` interface exists with both implementations; the selected default (per the latency receipt) drives real cache patches; reconnect backoff + re-subscribe verified; swapping the implementation requires no component change.

### [W3-30] [V1] [W3c] BUILD — Unified Book (B3) render — TanStack, venue grammar, stale/offline states
- **Spec:** `01-uiux §3 Screen-3` · `§1.4` (per-engine small-multiples) · `§4.5` (B3 live-state set) · `§2.4` (TanStack Table / Virtual) · `06-incident Flow-2` (per-venue worst-case) · **Value-anchor:** founder (whole-book) — "single unified portfolio + risk view across all four asset classes"; a crypto-engine fault renders that panel stale / error without touching the others (separation made visible).
- **Invariants (6):** (1) a seamless top-line (total equity / day P&L / open-risk VaR / per-venue worst-case-if-lost) over four separated engine drill-downs; (2) the `asset_class::symbol@venue` seam always visible on every position row; (3) per-row states render distinctly — live(●) / stale(⚠ last-known + timestamp, never silently live) / venue-offline(⊘ rest-of-book valid) / breaker-restricted(close-only badge); (4) TanStack Virtual keeps DOM node count flat (60fps scroll); (5) identical chart style across engine sections; (6) loading = skeleton rows, empty = "No open positions".
- **Depends on:** App shell (W2-02); design tokens (W0-12); lightweight-charts setup
- **Scope:** Render the Book: a seamless layer + four collapsible engine sections (Crypto / FX / Equities-ETF / Offline) using TanStack Table + Virtual, with the venue grammar seam and all per-row / per-section states. Sparklines (single 1.5px stroke, endpoint-dot only) + P&L curve per §1.4. Render only; live data wired in W3-31.
- **Done when:** the book renders with the seam visible on every row; stale / venue-offline / breaker states render distinctly and a stale number never shows as live; 60fps scroll over a virtualized large position set; greyscale loses no direction / risk meaning; `/i-harden` precondition noted (touches capital data).

### [W3-31] [V1] [W3c] WIRE — Unified Book → LiveFeed (real deltas, confirmed-before-surfaced, $worst-case)
- **Spec:** `01-uiux §2.5` (ws event → cache table) · `§4.5` (B3 optimistic → confirmed; persisted before surfaced) · `§2.6` (stale tagging never silent) · `06-incident Flow-2` · **Value-anchor:** founder trust — fills surface sub-second (A/B churn defense) but a position never shows live before the real fill confirms; "max loss if this venue fails entirely" is a real plain-dollar number when anxious.
- **Invariants (5):** (1) `position.delta` / `pnl.mark` patch rows live in place (no refetch, <100ms); (2) `fill.received` is HMAC-verified and persisted to DataFlow BEFORE the row solidifies; (3) the optimistic "submitting…" row is greyed / distinct from confirmed; (4) if ticks stop past threshold OR the socket is reconnecting / offline → affected surfaces render stale-with-timestamp; (5) the per-venue worst-case-loss is a real computed number; zero mock book data.
- **Depends on:** Book render (W3-30); LiveFeed interface (W3-29); the async state-sync (W1-65); the plain-dollar max-loss read-path (W2-15)
- **Scope:** Wire the Book to `LiveFeed`: live row patches, confirmed-fill solidification (persisted-before-surfaced), stale-tagging on tick-stall / disconnect, real per-venue worst-case-loss surfacing. Each engine section + the top-line are separate components / queries.
- **Done when:** real `position.delta` / `pnl.mark` tick the real book in place (real data, zero mock); a real `fill.received` solidifies an optimistic row only after persistence; pausing the feed flips affected rows to stale-with-timestamp (never silently live); the per-venue worst-case shows a real dollar number.

### [W3-32] [V1] [W3c] BUILD — Risk banner (B7) render — 5-state breaker + leakage/decay/clock banners
- **Spec:** `01-uiux §1.1b` (risk 5-state, warn family) · `§3 Screen-9` (banners) · `§4.4d` (proactive banners) · `§4.5` (leakage zero-evidence) · `06b §4` · **Value-anchor:** founder safety + D-RT2 moat-made-visible — the leakage self-flag (the one violet) pauses LLM entries before a contaminated trade reaches capital; "an errored control run is UNKNOWN, never a pass."
- **Invariants (6):** (1) the breaker 5-state renders identically here and in the top bar (color + text label + shape, never color-alone); (2) the leakage banner pauses-first in plain language (Shapley-DCLR>0.3) and an errored probe shows UNKNOWN/retrying (never a green pass); (3) alpha-decay shows the de-risk already taken; (4) the clock-reset banner shown on model upgrade; (5) downward transitions auto-tighten (amber→orange→red), upward `RESUME_PENDING→CAUTIOUS` never auto-greens; (6) banners dismiss only on user acknowledgement (no timer, AAA 2.2.3).
- **Depends on:** App shell (W2-02) — the banner strip; design tokens (W0-12)
- **Scope:** Render the B7 always-on disclosure strip: the 5-state breaker indicator + the leakage / alpha-decay / model-clock-reset banners per §4.4(d), each plain-language and pause-first. The errored-probe UNKNOWN state is load-bearing. Render only; state wired in W3-33.
- **Done when:** all 5 breaker states render with label + shape (greyscale-safe); leakage / decay / clock-reset banners render in plain language; an errored leakage probe renders UNKNOWN/retrying not a pass; banners require user-ack to dismiss.

### [W3-33] [V1] [W3c] WIRE — Risk banner → real risk/leakage/decay feeds (errored=UNKNOWN never pass)
- **Spec:** `01-uiux §4.5` (leakage-control run states; errored=zero evidence) · `§5.4 INV` (honest-state-over-fabrication) · `§2.6` (dead-man's-switch surfacing) · `evidence-first-claims MUST-3` · `06b §4` · **Value-anchor:** founder trust (existential) — a false "clear" on the leakage control is how leaked alpha reaches real capital; the single most important state to wire correctly; a desk that fakes a number when the feed is down has taught the founder it fakes numbers.
- **Invariants (5):** (1) risk-state from the real breaker (`regime.changed` / risk feed); (2) leakage status from the real no-news control-probe run — pass / trip / ERRORED, where ERRORED renders UNKNOWN/retrying and LLM entries stay paused until a real result returns; (3) alpha-decay from real rolling-Sharpe; (4) the dead-man's-switch state surfaced proactively in plain language (the frontend renders state, does not implement the switch); (5) zero synthesized / placeholder risk values.
- **Depends on:** Risk banner render (W3-32); LiveFeed (W3-29); the circuit-breaker (W1-74); the no-news control gate (W1-60)
- **Scope:** Wire B7 to the real risk-state, leakage-control-run result, alpha-decay, and dead-man's-switch surfaces. Enforce the governing rule: an errored / empty read renders UNKNOWN/retrying, never an all-clear. Zero mock.
- **Done when:** real breaker state drives the banner (real data, zero mock); a real errored leakage probe renders UNKNOWN/retrying with LLM entries paused (never a green pass); the dead-man's-switch trip surfaces proactively; no fabricated value ever renders as live.

### [W3-34] [V1] [W3c] BUILD — B5 Audit Anchor render (full record, honest unavailability) (F1)
- **Spec:** `01-uiux §3 Screen-5` · `§1.4` (audit chain viz) · `§4.5` (B5 states) · `09 §6.1` (anchor) · `06` · **Value-anchor:** F1 split — founder first-trust aha — "I could independently audit that the strategy executed exactly as described"; "Trust me" is not the answer, the hash chain is. (Render half of W3-29→W3-29a per F1.)
- **Invariants (4):** (1) the anchor renders the full record (triggering_input → rationale ◆DESK → classical_signals → proposed→disposed action → approval_event → execution_confirmation → post_trade_attribution → override_rationale); (2) honest-unavailability ("Audit records are syncing… no query available until sync completes" — never fabricates); (3) a pre-trade REJECT is itself a full block-anchor; (4) a deep-link to an anchor is typed / reload-survivable URL state (TanStack Router).
- **Depends on:** App shell (W2-02); design tokens (W0-12)
- **Scope:** Render the B5 monospace ledger (deep-linkable per anchor). Render only — the chain-verify + anchor read is the W3-35 WIRE half (F1). Honest-unavailability when syncing; the verifier is disabled (not silently passing) during sync.
- **Done when:** an anchor renders all fields from sample data; the syncing state shows honest unavailability and the verify control is disabled (never silently passing); deep-link to an anchor reload-survives.

### [W3-35] [V1] [W3c] WIRE — B5 chain-verify wire (real chain.verify_chain_integrity + anchor read) (F1)
- **Spec:** `01-uiux §3 Screen-5` · `09 §6` · `06` · **Value-anchor:** F1 split — independently audit execution: "Verify chain integrity" runs the REAL `chain.verify_chain_integrity()` against the real anchor read, not a display assertion. (Wire half of W3-29→W3-29b per F1.)
- **Invariants (3):** (1) "Verify chain integrity" runs the real `chain.verify_chain_integrity()` → "Chain intact — N anchors, 0 mismatches" (verdict.pass) OR names the tampered anchor (verdict.reject); (2) anchor fields come from the real audit-anchor read handler (zero mock); (3) during sync the verifier is disabled (never silently passing).
- **Depends on:** B5 render (W3-34); the PACT AuditChain (W1-80); the populated audit fields (W1-82)
- **Scope:** Wire the B5 render to the real anchor read handler + the real chain-verify call. Honest-unavailability when syncing.
- **Done when:** an anchor renders all fields from real data (zero mock); chain-verify runs the real integrity check and reports real N / mismatches or names the tampered anchor; syncing state shows honest unavailability and the verifier is disabled; deep-link reload-survives.

### [W3-36] [V1] [W3c] BUILD — B6 Autonomy gauge + envelope editor render (no self-advance) (F1)
- **Spec:** `01-uiux §3 Screen-4` · `§1.4` (autonomy gauge = 0→4 ladder, not speedometer) · `05-autonomy` · `04` · **Value-anchor:** F1 split — founder (sole approver) — "the system cannot self-advance; advancing is your deliberate act." (Render half of W3-30→W3-30a per F1.)
- **Invariants (4):** (1) the rung renders as a horizontal 0→4 ladder (NOT a speedometer; no momentum / auto-advance); (2) gate-progress rows render `current | threshold | met?` with the shortfall named and NO override affordance when unmet; (3) "Advance" is human-only and disabled with the failing criterion named when the gate isn't met; (4) the envelope editor allows tightening freely but widening routes to the signed ceremony (typing a bigger number is rejected — render contract).
- **Depends on:** App shell (W2-02); design tokens (W0-12)
- **Scope:** Render B6 (rung ladder + gate-criterion table + envelope editor). Render only — the rung-state + gate-criteria + signed-widening-ceremony wiring is the W3-37 WIRE half (F1). Per-LP envelope is PHASE-2+ (not built).
- **Done when:** the rung + gate-progress render from sample data with the shortfall named and no override; "Advance" is disabled when a gate is unmet; tightening the envelope works in the UI; widening surfaces the ceremony route (bare bigger-number rejected at the render contract).

### [W3-37] [V1] [W3c] WIRE — B6 rung-state + gate-criteria + signed-widening ceremony wire (F1)
- **Spec:** `01-uiux §3 Screen-4` · `05` · `04` · `08 §8.4` · **Value-anchor:** F1 split — widening routes to the real signed ceremony: the founder's deliberate act runs the real PACT envelope-widening, and a bare bigger-number is rejected by the real gate. (Wire half of W3-30→W3-30b per F1.)
- **Invariants (3):** (1) the rung + gate-criteria come from the real rung state + gate-criterion feed (zero mock); (2) "Advance" is disabled with the REAL failing criterion when unmet; (3) widening routes to the real signed-widening ceremony handler and a bare bigger-number is rejected by the real gate; downward auto-demotion renders its banner (clock reset, size cap re-tightened).
- **Depends on:** B6 render (W3-36); the rung → posture state machine (W3-11); the rung-promotion gate (W3-14); the envelope-widening ceremony (W3-16)
- **Scope:** Wire B6 to the real rung state, gate-criteria, and the signed-widening ceremony. No override path exists in the UI when a gate is unmet.
- **Done when:** the rung + gate-progress render from real data (zero mock) with the shortfall named and no override; "Advance" is disabled with the real failing criterion when unmet; widening routes to the real signed ceremony and a bare bigger-number is rejected.

### [W3-38] [V1] [W3c] BUILD — F3 KILL menu + minimal/mobile safety-surface render (F1)
- **Spec:** `01-uiux §3 Screen-9` (KILL menu, resume, mobile) · `§1.6` (KILL control treatment) · `§5.2` (mobile minimal scope) · `06` · **Value-anchor:** F1 split — founder safety — KILL reachable in <1s; the personal-emergency mobile scenario (kill reachable from a phone). (Render half of W3-31→W3-31a per F1.)
- **Invariants (5):** (1) the KILL 4-level menu (Strategy / Asset-class / Portfolio / Nuclear) with a single confirm; (2) KILL is unmistakably a CONTROL not a STATE (filled-well + divider + power glyph); (3) the mobile (<768px) surface = persistent KILL (44px AAA) + Risk banner + book TOP-LINE glance + audit-chain status ONLY (no approve / modify / Discuss / Evolve / engine-drilldowns — PHASE-2+); (4) KILL never collapses into a hamburger at any width; (5) venue-native stops stay active is surfaced in the confirm copy.
- **Depends on:** App shell (W2-02); Risk banner (W3-32); Audit Anchor (W3-34, for the mobile chain-status)
- **Scope:** Build the F3 KILL menu (Radix Dialog confirm) + the minimal mobile safety surface (KILL + glance + risk + chain-status). Render only — the governed kill / resume + signed-resume ceremony is the W3-39 WIRE half (F1). The four per-engine mobile drill-downs are explicitly NOT built (PHASE-2+).
- **Done when:** each KILL scope renders with a single confirm; KILL reads as a control not a state; the mobile surface shows only the four authorized elements with the 44px AAA KILL; KILL never collapses into a hamburger; `/i-harden` precondition noted (capital surface).

### [W3-39] [V1] [W3c] WIRE — Governed kill/resume + signed-resume ceremony wire (F1)
- **Spec:** `01-uiux §3 Screen-9` · `06` · `D-RT3` · **Value-anchor:** F1 split — resume to CAUTIOUS never self-resume: each KILL scope triggers the real governed kill with identity + timestamp audited; resume returns to CAUTIOUS via a signed ceremony, never auto-greens. (Wire half of W3-31→W3-31b per F1.)
- **Invariants (3):** (1) each KILL scope triggers the real governed kill with identity + timestamp audited, effect <5s; (2) resume returns to CAUTIOUS via a signed-envelope ceremony (never auto-greens to NORMAL, never self-resumes); (3) the action is wired to the real governed kill / resume engine, zero mock.
- **Depends on:** F3 KILL menu render (W3-38); the kill-switch taxonomy (W1-76); the dead-man's-switch (W1-77)
- **Scope:** Wire the F3 KILL menu + signed-resume ceremony to the real governed kill / resume. The action is governed, audited, and resumes only to CAUTIOUS.
- **Done when:** each KILL scope triggers the real governed kill with identity + timestamp audited (effect <5s); resume runs the real signed ceremony returning to CAUTIOUS (never NORMAL, never self-resume); `/i-harden` passes (capital surface).

### [W3-40] [V1] [W3c] GATE — UI Wave 3+4 /i-audit + /i-harden (capital/data surfaces)
- **Spec:** `01-uiux §5.3B`, `§5.3C` · `D5` · **Value-anchor:** D5 RATIFIED — slop caught in W4 forces re-polishing W2–W3, so the early gate is front-loaded insurance; `/i-harden` runs before first ship of any capital / live-data surface (Book wire, KILL, packet actions).
- **Invariants (3):** (1) `/i-audit` runs at the end of UI Wave 3+4 before merge (FAIL = 3+ fingerprints blocks the wave); (2) `/i-harden` runs before first ship of any capital / live-data surface (W3 Book wire, KILL) and the §5.3.C 7-point checklist incl. the greyscale check is the pass / fail gate; (3) the greyscale check is a named line item with an executing owner.
- **Depends on:** the Book render (W3-30); the F3 KILL render (W3-38); the Decision-Packet wire (W2-06)
- **Scope:** Wire `/i-audit` into the UI Wave 3+4 merge gate and `/i-harden` into the capital / data waves (W3 Book / KILL). The greyscale check is a named line item.
- **Done when:** the wave merge is gated on `/i-audit` (0–2 fingerprints PASS); the greyscale check passes (risk / conviction / verdict / risk-bullets survive greyscale); `/i-harden` passes before any capital surface ships.

---

**Cross-domain dependency note for the synthesizer:** W3a adapters reuse the W1 idempotent submission wrapper (W1-26) + the Nexus webhook receiver unchanged — sequence the FX/Equity/ETF wires after the W1 OMS spine. The W3b ladder consumes L2/L4/L6 metric series (Sharpe, P&L pairs, drawdown/NAV) as pre-computed gate inputs (no DB read in the hot path). W3c governance-UI WIRE todos each depend on a backend handler landing first: the audit-anchor read + `chain.verify_chain_integrity()` (W1-80/W1-82) before W3-35; the autonomy rung/gate feed + PACT envelope-widening ceremony (W3-11/W3-14/W3-16) before W3-37; the governed KILL/resume (W1-76/W1-77) before W3-39; the risk-gate breaker + leakage control (W1-74/W1-60) before W3-33. The LiveFeed latency receipt (W3-28) is the gating first step — pick the transport before any Book wire. Two intra-todo wiring edges the synthesizer should note (not separate todos): `W1-50ext` (CPCV doc-store extension for the W1-58 RAG filter) and `W1-81relay` (the webhook receiver reused for OANDA fills, W3-02 dep). The macro-feed founder-gate (F7): if the founder overrides W1-89 into W1a, W3-10's macro-feature dep re-points; if ratified to W3, W3-10 owns the macro feed. The adapter v1/Phase-2 split (F5): if the founder overrides to pull Hyperliquid into W3, W5-03 moves to W3a and W3-24/W3-25 enumerate five adapters — otherwise both suites enumerate exactly the four v1 adapters.
