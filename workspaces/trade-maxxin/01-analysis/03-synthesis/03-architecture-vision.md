# End-to-End Architecture Vision — trade-maxxin

**Date:** 2026-06-25 | **Status:** Synthesis — authority for `/todos`
**Author:** synthesis researcher (end-to-end architecture)
**Grounds (LOCKED authority):** `01-analysis/00-scoping.md` + `briefs/00-user-brief.md`
**Synthesizes:** all 12 research files (`01-research/01`–`12`) + all 5 framework mappings (`02-framework-mapping/01`–`05`)

---

## 0. How to Read This Document

This is the **single end-to-end architecture vision** for trade-maxxin. It is the authority the
`/todos` phase decomposes into waves and shards. It does NOT restate the research — it _resolves_
it into one coherent layered system, an agent roster, a decision-production trace, the multi-asset
abstraction, the data spine, the autonomy ladder, the per-layer Kailash mapping, a phased build
sequence, and an explicit register of the riskiest assumptions.

Where the research files disagreed with the live package surface (the framework mappings'
import-probes corrected several phantom citations), **this document carries the corrected,
verified surface** — never the phantom. The four framework-mapping verification findings that bind
every downstream decision:

1. **Kaizen** (`02-framework-mapping/01`): `Pipeline.debate()` / `add_node("KaizenAgent", ...)` /
   `NexusHITLGate` are **phantom**. Real surface: `BaseAgent` + `Signature`, registered nodes
   (`LLMAgentNode`, `IterativeLLMAgentNode`, A2A nodes), `SharedMemoryPool`, `HumanInLoopStrategy`
   - `ask_user_question`. Install BOTH `kailash-kaizen` (low-level) and `kaizen-agents` (high-level
     `Delegate`/`GovernedSupervisor`).
2. **ML** (`02-framework-mapping/02`): `kailash-ml` not installed at analysis time — surface is
   `[DOCUMENTED]`, not verified. `FeatureEngineeringNode`/`HMMRegimeNode`/`LightGBMInferenceNode`/
   `HRPOptimizationNode` are **phantom**. Real shape: engine classes (`FeatureStore`,
   `TrainingPipeline`, `DriftMonitor`, `ModelRegistry`) wrapped in desk-authored Core SDK nodes.
3. **DataFlow** (`02-framework-mapping/03`): installed `dataflow==1.2.0` **lacks** Fabric Engine,
   Derived Models, Retention, Events, Provenance (the skill docs describe a different release line).
   Point-in-time reads are NOT expressible in Express → `ConnectionManager` + one isolated SQL
   module is the sanctioned keystone.
4. **PACT** (`02-framework-mapping/05`): not installed in the analysis repo; surface grounded in
   skills. `GovernanceEngine.verify_action()` is simultaneously the deterministic gate AND the
   audit-anchor emitter — one fail-closed function.

**The single most important `/implement` prerequisite (carried from all four mappings):** before
any code, `pip install` each framework at its pinned version and run an import-execution sweep that
converts every `[DOCUMENTED]`/`[SKILL-DOC]` claim into a verified one, amending this vision
same-shard for any delta (per `spec-accuracy.md` MUST-1 + `verify-resource-existence.md`).

---

## 1. The Architectural Bet (One Paragraph)

trade-maxxin is the production incarnation of a hybrid that exists nowhere today: **LLM agents own
the fuzzy/unstructured/strategic plane** (read all information, generate + critique hypotheses,
reason about regimes/narratives, orchestrate the desk, evolve strategies) and **classical AI owns
the numeric/fast/disciplined plane** (signal extraction, sizing, risk, portfolio optimization,
execution). Every production system today is one OR the other — LLM-only research tools
(AlphaSense, Bloomberg GPT) that stop before trading, or classical-only algo platforms
(QuantConnect, the crypto bots) with no reasoning layer. The competitive research confirms the
white space: **0/19 academic LLM-trading studies operate multi-asset, none demonstrate sustained
live trading, and the hybrid has no production incarnation.** The bet is that the LLM↔classical
_handoff_ — a small typed payload in each direction, with a hard deterministic gate between agent
decision and execution — is the load-bearing primitive, and that the Kailash substrate (Core SDK +
Kaizen + DataFlow + Nexus + PACT + ML) supplies the machinery so the only thing we build is the
**trading-domain leakage-prevention discipline** and the **financial-correctness guardrails**.

---

## 2. The Layered System (Eight Layers)

The desk is eight layers, top (information) to bottom (learning loop), with a hard deterministic
gate sitting between the agent plane and execution. Each layer names its Kailash owner.

| #   | Layer                                  | What it does                                                                                 | LLM or Classical                    | Kailash owner                                               |
| --- | -------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------- |
| L1  | **Ingestion**                          | Pull + normalize all info sources to canonical `instrument_id`; bitemporal-stamp every datum | Neither (plumbing)                  | Core SDK (triggers) → DataFlow (store)                      |
| L2  | **Feature / Signal**                   | Engineer features; train + serve gradient-boosting signals; regime detection; calibration    | Classical                           | ML (engines) + DataFlow (point-in-time features)            |
| L3  | **LLM Agent Desk**                     | Read info, form + critique theses, classify regime, synthesize narrative, allocate capital   | LLM                                 | Kaizen (agents/RAG/memory) + Core SDK (workflow graph)      |
| L4  | **Decision + Deterministic Risk Gate** | Convert thesis→sized OrderIntent; non-bypassable risk/compliance gate; emit audit anchor     | Classical gate; LLM proposes        | PACT (`verify_action`) + ML (sizing/risk math)              |
| L5  | **Execution**                          | Route OrderIntent to venue adapter; idempotency, reconciliation, partial fills, SOR          | Classical                           | Core SDK (router) + venue adapters (CCXT/OANDA/Alpaca/IBKR) |
| L6  | **Learning / Evolve Loop**             | Generate strategy hypotheses, backtest (leakage-free), critique, evolve; drift→retrain       | LLM (Track A) + Classical (Track B) | Kaizen (evolve) + ML (retrain) + NautilusTrader (backtest)  |
| L7  | **HITL / UX**                          | Dashboard, "discuss with me", approval queue, live P&L, LP portal                            | Neither (channel)                   | Nexus (API/CLI/MCP + websocket)                             |
| L8  | **Governance / Audit**                 | Autonomy ladder, immutable audit, RBAC, surveillance, compliance-as-data                     | Classical                           | PACT (envelopes/audit/clearance)                            |

**The cross-cutting spine (touches every layer):** the **point-in-time data spine** (DataFlow
bitemporal) — every read in L2/L3/L4/L6 is "what did we know at `as_of`?" The spine is what makes
both leakage-free backtesting AND the regulatory "reconstruct why you traded" answerable, from the
same store.

---

## 3. Text Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                            L7 — HITL / UX  (Nexus: API · CLI · MCP)                     │
│   Web dashboard · "discuss with me" · approval queue · live P&L (websocket) · LP portal │
└───────────────▲──────────────────────────────────────────────────────────▲─────────────┘
                │ propose / approve / discuss                                │ live push
                │                                                            │ (position.delta,
┌───────────────┴────────────────────────────────────────────────────────────┴────────────┐
│                          L3 — LLM AGENT DESK  (Kaizen + Core SDK workflows)                │
│                                                                                           │
│  INFORMATION AGENTS (always-on, all horizons) → shared RAG knowledge base                 │
│   MarketData · NewsIngest · Sentiment · Macro · Fundamentals · AltData                     │
│        │ write to SharedMemoryPool (the "global state") + Kaizen RAG nodes                 │
│        ▼                                                                                   │
│  ┌───────────────┐  ┌────────────────────┐  ┌──────────────────────────┐                  │
│  │ INTRADAY DESK │  │   SWING DESK       │  │  POSITION/THEMATIC DESK   │                  │
│  │ (min–hrs)     │  │   (hrs–days)       │  │  (days–months)            │                  │
│  │ LLM=veto+ctx  │  │   LLM=PRIMARY      │  │  LLM=PRIMARY (research)   │                  │
│  │ Regime·NewsVet│  │ Event·Bull/Bear    │  │ Thematic·Regime·FXCarry   │                  │
│  │               │  │ Debate·Validator   │  │ ETFRotation·Synthesizer   │                  │
│  └───────┬───────┘  └─────────┬──────────┘  └────────────┬─────────────┘                  │
│          │ structured context  │ ThesisRecord            │ multi-week thesis              │
│          └─────────────────────┴────────────┬───────────┘                                 │
│                                              ▼                                             │
│                              ┌──────────────────────────────┐                             │
│                              │ META-ALLOCATOR AGENT (D5)     │  ← regime-aware capital     │
│                              │ + RiskOfficerAgent (reasons)  │    split across desks       │
│                              └──────────────┬───────────────┘                             │
└──────────────────────────────────────────────┼───────────────────────────────────────────┘
                                                │ OrderIntent / AllocationDelta (typed)
                                                │ LLM CANNOT proceed past this line
   ┌──────────────────────────────┐            ▼
   │  L2 — FEATURE / SIGNAL (ML)  │  ┌──────────────────────────────────────────────────────┐
   │  FeatureStore (point-in-time)│─▶│   L4 — DECISION + DETERMINISTIC RISK GATE              │
   │  TrainingPipeline (LGBM/XGB) │  │   PACT GovernanceEngine.verify_action()               │
   │  DriftMonitor · HMM regime   │  │   classical sizing (Kelly/vol-target) + risk          │
   │  Calibration · SHAP          │  │   (VaR/CVaR/drawdown/leverage/concentration caps)     │
   │  signal score → meta-alloc   │  │   pre-trade checks · surveillance · circuit breaker   │
   └──────────────────────────────┘  │   posture+envelope check (autonomy rung)              │
                                      │   → PASS | FLAG | HELD(HITL) | BLOCKED  +AUDIT ANCHOR │
                                      └───────────────────────┬──────────────────────────────┘
                                              held → Nexus HITL │ PASS / approved
                                                                ▼
                                      ┌──────────────────────────────────────────────────────┐
                                      │   L5 — EXECUTION  (Core SDK router + adapters)         │
                                      │   OrderIntent → venue adapter (idempotent, reconciled) │
   ┌───────────────────────────┐      │   Crypto:CCXT  FX:OANDA/IBKR  Eq/ETF:Alpaca/IBKR       │
   │ L8 — GOVERNANCE / AUDIT   │◀─────│   TWAP/VWAP/IS · partial fills · SOR                   │
   │ (PACT)                    │ audit└───────────────────────┬──────────────────────────────┘
   │ autonomy ladder           │       fills, positions       │
   │ immutable AuditChain      │                              ▼
   │ RBAC (D/T/R) · clearance  │      ┌──────────────────────────────────────────────────────┐
   │ surveillance · compliance │      │   L1 — INGESTION  (Core SDK triggers → DataFlow store) │
   └───────────────────────────┘      │   streaming WS · polling · bulk-historical · on-demand │
                                      │   normalize → instrument_id · bitemporal stamp         │
   ┌───────────────────────────────┐  └───────────────────────┬──────────────────────────────┘
   │ L6 — LEARNING / EVOLVE LOOP   │                          │ writes
   │ Track A (LLM): ideate→critique│      ┌───────────────────▼──────────────────────────────┐
   │   →backtest→postmortem→memory │◀────▶│        POINT-IN-TIME DATA SPINE  (DataFlow)         │
   │ Track B (classical): drift→   │      │  bitemporal: valid_time + transaction_time          │
   │   retrain→shadow→promote      │      │  ConnectionManager + one _market_sql.py (as-of read)│
   │ NautilusTrader backtest engine│      │  multi-tenant (productize-later) · survivorship-free │
   │ GT-Score fitness · OOS gate   │      │  NautilusTrader catalog = simulation-hot store (seam)│
   └───────────────────────────────┘      └─────────────────────────────────────────────────────┘
```

**The one invariant the whole diagram rests on:** the line between L3 (LLM agent desk) and L4 (the
PACT gate) is a **hard wall**. The LLM plane emits a typed `OrderIntent`; it never calls an exchange
API, never computes a risk number, never transitions the risk state machine upward. It receives a
_frozen_ governance context (`GovernanceContext(frozen=True)`), so it structurally cannot widen its
own envelope. Every order crosses `verify_action()`, which both decides and emits the audit anchor.

---

## 4. The Agent Roster and How a Decision Is Produced

### 4.1 The roster (organized by layer, with the LLM/classical split explicit)

**Information agents (L1/L3 boundary — dumb fetchers + chunkers, always-on):**
`MarketDataAgent`, `NewsIngestAgent`, `SentimentAgent`, `MacroAgent`, `FundamentalsAgent`,
`AlternativeDataAgent`. They fetch + normalize + write to the shared RAG base and `SharedMemoryPool`.
No reasoning downstream of the fetch.

**Intraday desk (LLM = veto + context ONLY; classical owns the signal):**
`IntradayRegimeAgent` (classify regime), `IntradayNewsVetoAgent` (veto live news),
`IntradayContextSynthesizer` (structured context → classical signal layer). **The intraday signal
itself is classical (ML), never LLM** — LLM inference latency is incompatible with per-trade
intraday speed; the LLM operates at session/regime cadence.

**Swing desk (LLM = PRIMARY reasoner — the LLM sweet spot):**
`EventDetectorAgent`, `SwingThesisAgent(Bull)` + `SwingThesisAgent(Bear)` (separate instances →
genuinely separate reasoning), `SwingDebateFacilitator` (n-round debate → `ThesisRecord`),
`SwingSignalValidator` (asks classical layer to validate; LLM contextualizes, never overrides).

**Position/thematic desk (LLM = PRIMARY research):**
`ThematicResearchAgent` (deep RAG over earnings/reports/papers), `RegimeAgent` (long-horizon, deep
memory), `FXCarryAgent`, `ETFRotationAgent`, `PositionThesisSynthesizer`.

**Risk + portfolio layer (the critical LLM/classical split — never collapse these):**
`PortfolioStateAgent` (pure data endpoint, no reasoning), `RiskOfficerAgent` (LLM _reasons_ about
risk), `MetaAllocatorAgent` (LLM allocates capital across desks via A2A semantic routing),
`PositionSizerAgent` (**classical** — Kelly/vol-target/HRP; receives LLM risk guidance, applies
quant math).

**Execution + HITL layer:**
`HITLGateAgent` (formats decision packet, `ask_user_question` via Nexus), `ExecutionPrep`
(classical, builds order params), `PostTradeReflectionAgent` (writes episodic memory after close).

**Evolution layer (long-running background, L6):**
`StrategyIdeatorAgent` / `StrategyProposalAgent` (LLM hypotheses), `HypothesisCritiqueAgent`
(adversarial, pre-backtest), `BacktestOrchestrator` (classical, NautilusTrader, no LLM in eval
path), `EvolvedStrategyValidator` (OOS gate), `PostMortemAgent` (LLM failure classification),
`MemoryUpdateAgent` (LLM routes lesson to memory layer), `StrategyNarratorAgent` (human-readable
explanation for the HITL gate).

**LLM-first compliance (per `agent-reasoning.md`):** every routing/decision surface is `self.run()`
over a rich signature OR A2A semantic capability matching — never `if/else` intent routing, keyword
matching, regex, or a dispatch table. The ONLY conditionals are structural (autonomy enum, numeric
limit guards, output formatting) — the permitted exceptions. `PostMortemAgent.failure_type` is an
LLM OutputField, never an `if pnl < 0` branch.

### 4.2 How a swing decision is produced (the canonical end-to-end trace)

This is the load-bearing example — the swing horizon, where the LLM↔classical partnership is most
demonstrably differentiated:

```
T=0  TRIGGER: EventDetectorAgent flags "AAPL earnings Thursday" (catalyst + asset-class + urgency)

T+0  DATA COLLECTION (parallel, runtime fans out independent nodes):
     MarketDataAgent + NewsIngestAgent + SentimentAgent + FundamentalsAgent
     → all write to a shared context object via SharedMemoryPool

T+N  HORIZON ANALYSIS (swing path — deliberative):
     SwingThesisAgent(Bull) ┐  parallel, separate instances, same data, opposite framing
     SwingThesisAgent(Bear) ┘
     → SwingDebateFacilitator runs 2-3 rounds (IterativeLLMAgentNode + ConvergenceDetectorNode)
     → emits ThesisRecord { direction, conviction[0-1], key_risks[], key_supports[], expiry,
                            reasoning_trace }   ← NO price target (philosophy forbids it)
     → SwingSignalValidator asks ML layer: does the classical signal corroborate? (LLM does
       NOT override; it contextualizes)
     → RiskOfficerAgent (LLM) reasons about portfolio fit, concentration, regime → risk-adjusted
       proposal

T+M  META-ALLOCATOR REVIEW:
     MetaAllocatorAgent reads all desks' proposals + portfolio state + risk assessments
     → capital allocation decision; the LLM's conviction becomes a Black-Litterman VIEW
       ({"AAPL": expected_ret}, confidence) handed to the classical optimizer
     → PositionSizerAgent (CLASSICAL) computes exact size: Kelly fraction × vol-target scalar,
       clipped by hard caps

T+G  THE DETERMINISTIC GATE  (PACT GovernanceEngine.verify_action()):
     OrderIntent crosses the wall. The gate, in one fail-closed call:
       1. NaN/Inf-validate every numeric (math.isfinite — a malformed cost is a sizing attack)
       2. financial-dimension check vs envelope (max_spend, requires_approval_above)
       3. walk D/T/R accountability chain — most restrictive wins
       4. pre-trade checks (liquidity/ADV, price sanity, session, borrow, PDT-gone post-2026)
       5. surveillance pattern check (ML returns score; gate turns it into verdict)
       6. circuit-breaker / plan-suspension state check
       7. posture+envelope check (which autonomy rung?)
       8. EMIT AUDIT ANCHOR (the gate AND the record are one object)
     → verdict ∈ { auto_approved | flagged | held | blocked }

T+H  HITL (if verdict == held, i.e. Rung 2 or outside-envelope at Rung 3):
     Nexus surfaces the decision packet (instrument, direction, size, thesis, classical
     alignment, key risks, R/R) via web/CLI/MCP. Human: APPROVE / REJECT / MODIFY / DEFER.
     Timeout = auto-REJECT (never auto-approve).

T+X  EXECUTION (on PASS or APPROVE):
     ExecutionRouter selects adapter by asset_class → idempotent submit (client_order_id) →
     Fill events → OMS updates Position → DataFlow write → fans out as position.delta over
     the websocket → PACT post-execution audit anchor.

T+C  POST-TRADE REFLECTION (async, after close):
     PostTradeReflectionAgent writes an episodic memory entry (thesis, outcome, what was
     right/wrong, prevailing regime) with an OUTCOME EMBARGO stamp (available_from = close + k)
     → feeds future RAG retrieval + the evolve loop.
```

**The intraday trace is the same skeleton with one inversion:** the LLM provides only
regime-classification + news-veto context (2-3s), then hands a structured context object to the
**classical** signal system, which generates the signal, sizes it, and routes it through the same
PACT gate. The position trace is the same skeleton at weekly/regime-shift cadence with deeper RAG
research replacing the debate.

---

## 5. Multi-Asset: The Common Abstraction + Per-Class Adapters

The locked D2 tension — "strong separation between asset-class engines, single seamless UX" — is
resolved by a **two-layer architecture**: one common abstraction every agent/strategy/risk/UX
component speaks, and thin per-class adapters that hold all asset-class specificity.

### 5.1 The canonical types (DataFlow-persisted, every layer speaks them)

`Instrument`, `Quote`, `Bar`, `Position`, `OrderIntent`, `Fill`, `MarketCalendar`. The escape
hatches that keep the common types clean without collapsing per-class specifics are
`class_metadata` (per-class instrument fields: funding interval, pip value, earnings date,
nav_ticker) and `class_fields` on `Position` (leverage, liq_price, funding_accrued vs carry_accrued
vs borrow_accrued — all rendered as ONE "Financing Cost" in the UX). Strategy code that needs only
`quantity`, `unrealized_pnl`, `financing_accrued` works identically across all four classes;
strategy code that needs the funding interval reaches into `class_fields`.

**Instrument ID convention:** `asset_class::symbol@venue` (`CRYPTO::BTC-USDT-PERP@BYBIT`,
`FX::EUR/USD@OANDA`, `EQUITY::AAPL@NASDAQ`, `ETF::IBIT@NASDAQ`) — makes asset class + venue explicit
in every log, audit trail, and the meta-allocator's accounting.

**`MarketCalendar` is the most important integration point:** crypto = 24/7 (funding every 8h),
FX = Sun 5pm–Fri 5pm ET (weekend gap risk), equities/ETF = 9:30–4pm ET (earnings, corporate
actions). The meta-allocator consults `is_open()` before routing; the risk engine consults
`upcoming_events()` before sizing (halve size within 30 min of a high-impact macro release).

### 5.2 The four adapters (one `AssetClassAdapter` contract; all specificity here)

| Adapter                    | Venues                                    | Paper                        | Live v1            | Live v2 (fund)      | Key adapter duties                                                                                                                                            |
| -------------------------- | ----------------------------------------- | ---------------------------- | ------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Crypto** (CCXT)          | Binance/Bybit/Kraken/Coinbase/Hyperliquid | Bybit testnet / CCXT sandbox | Coinbase(US)+Bybit | +Hyperliquid+Kraken | WS keepalive, weight-based rate limits, funding ingestion every 8h, liquidation-price monitoring, on-chain normalization                                      |
| **FX** (OANDA→IBKR)        | OANDA, IBKR Ideal Pro                     | OANDA practice               | OANDA live         | IBKR                | session calendar, economic-calendar pre-event holds, daily swap-roll accounting, cross-rate P&L conversion                                                    |
| **Equities** (Alpaca→IBKR) | Alpaca, IBKR                              | Alpaca paper                 | Alpaca live        | IBKR prime          | session enforcement, T+1 settlement tracking, corporate actions, earnings flags, borrow availability. **PDT eliminated June 4 2026** — no round-trip counting |
| **ETF** (extends Equities) | Alpaca, IBKR                              | Alpaca paper                 | Alpaca live        | IBKR prime          | thin extension: + NAV premium/discount tracking, + holdings for LLM context                                                                                   |

**ETFs are the strategic expansion lever** (D2): one ETF engine = access to sector rotation (XLK/
XLF/XLE), global macro (EEM/EWJ/FXI), factor premia (MTUM/VLUE/QUAL), fixed income (TLT/HYG/LQD),
commodities (GLD/SLV/USO), **crypto-spot via regulated wrapper (IBIT ~$67B AUM, FBTC, ETHA)**, and
thematic (BLOK/BOTZ/ARKK). 80% of multi-asset coverage for 10% of the engineering cost — no
commodities-futures engine, no bond-duration engine, no country-specific equity engines.

**Separation is structural, seamlessness is presentational:** separation lives in PACT (sibling
D/T/R subtrees per engine — `D1-R1-D2-R1` crypto, `D1-R1-D3-R1` FX — neither a prefix of the other,
so neither can touch the other's capital) + DataFlow (per-engine adapter tables, multi-tenant
isolation); seamlessness lives in Nexus (one session, one portfolio view, asset-class-badged cards,
class-specific detail collapsed by default — the conservative ETF allocator never sees a perp
ladder; the degen never sees an allocator screen).

---

## 6. The Point-in-Time Data Spine

This is the epistemological foundation — a leaky spine means every "proven" strategy is an artifact.
It is one mechanism serving two masters: **leakage-free backtesting** AND the regulatory
"reconstruct why you traded."

**Bitemporal schema on every historical table:** two timestamp axes — `valid_time` (when the fact
was true in the world) and `transaction_time` / `as_of_time` (when WE learned it). Every backtest
read and every live decision is "return the latest row where `valid_time <= as_of AND
transaction_time <= as_of`" — which excludes both future facts AND retroactively-revised facts
(restatements, vendor corrections). Corrections are **append-only** (a new row with a later
`transaction_time`, never an in-place update) so the knowledge timeline is always reconstructible.

**The keystone decision (carried from both the DataFlow and ML mappings, which converged on it
independently):** the point-in-time window-function read is **not expressible in DataFlow's Express
API**. It MUST go through `kailash.db.connection.ConnectionManager` with ALL raw temporal SQL
isolated in **one** audited module (`_market_sql.py`), `?`-parameterized, identifier-validated. This
is NOT a framework-first violation — it is the exact path kailash-ml's `FeatureStore` already uses,
and the two share ONE `ConnectionManager` instance per process (avoiding pool exhaustion) so the
SQL surface never forks. **All writes** still go through DataFlow's generated bulk nodes (validation,
multi-tenancy, audit fire); only the temporal READ drops to ConnectionManager.

**Five leakage vectors the spine must block** (from the backtesting research):

1. **Lookahead** — `ts_init`-ordered event clock (NautilusTrader) + bar-close timestamps + the
   bitemporal as-of read.
2. **Survivorship** — `UniverseMembership` table with `listed_at`/`delisted_at`; as-of universe =
   listed-and-not-yet-delisted at `as_of`. Crypto is acute (~58% of tokens dead).
3. **Overfitting** — CPCV + Deflated Sharpe Ratio + Probability of Backtest Overfitting (NOT
   walk-forward alone); the `ExperimentTracker` nested-run count IS the DSR trial count.
4. **Transaction cost unrealism** — per-asset cost models (crypto 5-10bps, equities 10-15bps,
   FX 1-3 pips) wired into net-IC, never a flat 0.1% assumption.
5. **LLM hindsight leakage** (the novel, severe one) — pretrained LLMs contain post-hoc knowledge
   of historical events. **LLM components can ONLY be validated on data strictly after the model's
   knowledge cutoff + 6-month buffer.** Classical signals get full-history backtests; the LLM
   contribution (veto/sizing/regime) is validated on the shorter post-cutoff window. Point-in-time
   RAG is a _programmatic retrieval filter_ (`transaction_time < sim_date`), never an LLM
   instruction — the **outcome embargo** (`available_from = trade_close + k`) on every episodic
   memory entry is the single most important custom piece in the memory layer.

**The hot-store seam (OPEN architecture question for `/todos`):** DataFlow is the canonical
analytical/point-in-time store; NautilusTrader's catalog is the simulation-hot store (nanosecond
ticks). They are NOT the same store. Which writes flow to which, and how they reconcile for the
as-of read, is unresolved by this synthesis and MUST be decided at `/todos` — do not assume resolved.

---

## 7. The Graduated-Autonomy Ladder

The ladder is the D4 spine: each rung is **earned by proven edge**, the human is the only party who
can climb a rung, and the system auto-tightens on drawdown. It is expressed in PACT as
`TrustPostureLevel` (clearance/spend ceiling) × `ConstraintEnvelopeConfig` (operating envelope) with
**monotonic tightening** as a code-level invariant (a child envelope wider than its parent raises
`MonotonicTighteningError`; widening is a NEW Ed25519-signed, 90-day-expiring envelope, not a
child-op).

| Rung                      | Posture                            | What the agent may do unilaterally               | Enforcement                             | Entry gate (proven edge)                                                                      |
| ------------------------- | ---------------------------------- | ------------------------------------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------- |
| **0 Backtest**            | PSEUDO/TOOL                        | propose; execution simulated                     | SHADOW (gate runs, never blocks)        | DSR>1.0, PBO<0.25, Sharpe>0.5 over ≥12mo walk-forward                                         |
| **1 Paper** (live data)   | SUPERVISED                         | propose; HITL available                          | SHADOW→ENFORCE                          | ≥3mo paper / 200 trades, paper Sharpe ≥0.7, slippage within 20% of model, zero infra failures |
| **2 HITL** (live capital) | SUPERVISED                         | propose; **every** order HELD                    | ENFORCE (`requires_approval_above ≈ 0`) | ≥6mo HITL, live Sharpe ≥0.8, approval rate 70-99% (100% = rubber-stamping)                    |
| **3 Bounded autonomy**    | DELEGATING                         | auto-execute **within envelope**; outside → HELD | ENFORCE (envelope = human's trust)      | ≥12mo bounded, no envelope violations                                                         |
| **4 Fund / RIA**          | DELEGATING/AUTONOMOUS per strategy | as Rung 3 + full compliance layer                | ENFORCE (per-tenant envelopes)          | regulatory/legal work (human, not system)                                                     |

**Why SHADOW mode is the right Rung-0/1 primitive:** the gate runs and logs every verdict but never
blocks — the "dress rehearsal" where you discover how often the envelope _would_ have bound (a
miscalibrated-sizing signal) without a paper run being silently halted.

**Drawdown circuit breaker** = PACT plan suspension (`suspend_plan(trigger=BUDGET)`): the suspended
plan_id is BLOCKED at the gate; the LLM observes the state but **cannot self-resume** — only a human
action or a human-configured condition clears it. The firm-wide state machine (`NORMAL → CAUTIOUS →
RESTRICTED → HALTED → RESUME_PENDING`) lives in Core SDK + DataFlow; PACT N3 is the per-plan
authorization half. The drawdown ladder is tightened for crypto (3%/7%/12%/18% vs the
5%/10%/15%/20% base) given liquidation-cascade amplification.

**New-strategy capital throttling** (every evolved strategy, regardless of backtest strength):
Backtest approval → Paper (30+ days) → 0.1% account risk → 0.5% → 2% → full sizing. PACT enforces;
the strategy layer cannot self-promote.

---

## 8. Kailash Framework Mapping Per Layer (Consolidated, with Build Ledger)

The honest division: \*\*the frameworks supply the entire agent + orchestration + memory + RAG + HITL

- tool + evolution + governance + data substrate out of the box; we build only the trading-domain
  leakage-prevention discipline and the financial-correctness guardrails.\*\*

| Layer                   | Maps cleanly (use as-is)                                                                                                                                                                                                        | Must BUILD (the trading-domain discipline)                                                                                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **L1 Ingestion**        | Core SDK streaming/scheduled nodes; DataFlow bulk nodes (`*BulkCreate/Upsert`); multi-tenancy                                                                                                                                   | Per-source normalization to `instrument_id`; content-hash `id` for idempotent re-ingest; **hot-store seam** (DataFlow vs NautilusTrader catalog)                                                                                                       |
| **L2 Feature/Signal**   | `FeatureStore` (point-in-time, polars-native), `TrainingPipeline` (LGBM/XGB/CatBoost all allowlisted), `DriftMonitor` (KS/PSI), `ModelRegistry` (shadow/production), calibration, SHAP, `ExperimentTracker` (DSR trial count)   | **HMM regime** (`hmmlearn` not allowlisted → Core SDK RegimeNode v1 → `kailash_ml.regime.*` upstream); **Spearman-IC** objective; **performance drift** (rolling IC/CUSUM — DriftMonitor is covariate-only); River online learning (streaming sidecar) |
| **L3 LLM Desk**         | `BaseAgent`+`Signature`, `LLMAgentNode`/`IterativeLLMAgentNode`, A2A semantic routing, `SharedMemoryPool` (the "global state"), 3-tier memory + vector + graph, RAG node suite, `Delegate`/`GovernedSupervisor` (kaizen-agents) | **Outcome embargo** (the look-ahead defense — highest-priority custom memory piece); price-prediction exclusion in signatures (no `price_target` OutputField); `run_backtest` returns aggregates only (tool-boundary validation)                       |
| **L4 Decision/Gate**    | PACT `GovernanceEngine.verify_action()` (gate + audit in one), envelopes, posture ladder, NaN/Inf defense, frozen context                                                                                                       | Classical sizing/risk MATH (Kelly/vol-target/VaR/CVaR — ML layer, input to the gate); **portfolio optimization** (no engine exists — wrap PyPortfolioOpt/Riskfolio-Lib as `kailash_ml.portfolio.*`; the largest build item)                            |
| **L5 Execution**        | Core SDK workflow router; `InferenceServer` (REST/Nexus, signature validation)                                                                                                                                                  | `ExecutionAdapter` per venue (CCXT/OANDA/Alpaca/IBKR); idempotency (client_order_id); reconciliation; partial fills; SOR; **NautilusTrader evaluation** for live-path parity                                                                           |
| **L6 Evolve Loop**      | Cyclic Core SDK workflow + `ConvergenceDetectorNode`; `kaizen.optimization` (genetic/bayesian + `FeedbackSystem`/`LearningEngine`); `RetrainingDecisionAgent` + `AgentGuardrailMixin`                                           | **GT-Score fitness** (not raw Sharpe — significance gate resists p-hacking); NautilusTrader backtest node (no LLM in eval path); EVOLVE-BLOCK marker discipline; CPCV/DSR/PBO validation                                                               |
| **L7 HITL/UX**          | Nexus: one registration → API+CLI+MCP; `@app.handler`, `@app.websocket` + DataFlow event bridge; `@app.webhook(verify="hmac-sha256")`; `NexusAuthPlugin` basic→saas→enterprise; subapp mount (LP portal); unified sessions      | propose/approve handler pair + proposal record; **event-broadcast maturity** (verify-at-build: confirm `on_event` fans out live, else SSE fallback); mobile client (downstream)                                                                        |
| **L8 Governance/Audit** | PACT: autonomy ladder, `AuditChain` (SHA-256, tamper-evident, tiered durability), D/T/R RBAC + accountability chain, 5-step clearance + MNPI barrier, MCP governance, surveillance enforcement                                  | 7-year retention (back N4 `blocked_sink` with DataFlow `replicated_sink`); role↔named-human binding (Nexus auth); regulatory-filing automation (Core SDK + DataFlow report workflows); surveillance pattern MATH (ML)                                  |

**The framework-first defenses (the disciplines that keep us off raw libraries):** raw `lightgbm`/
`scipy.ks`/`shap`/pandas/`optuna` are BLOCKED — route through the ML engines. Raw `hmmlearn`/
`ruptures`/River/PyPortfolioOpt are wrapped under the `kailash_ml.` allowlist prefix or a bounded
Core SDK node, never a bare third-party import in desk strategy code (which is where the polars
look-ahead guarantee breaks). Raw FastAPI/Flask/custom websocket/JWT are BLOCKED — Nexus. Raw RBAC/
audit table/autonomy config is BLOCKED — PACT. Raw SQL is BLOCKED except the one sanctioned
`ConnectionManager` temporal-read module.

---

## 9. Phased Build Sequence

The sequence maximizes _demonstrated edge early_ and is consistent with D4 ("move fast, each rung
earned by proven edge") and D1 (personal-first execution, fund-grade architecture from day one).
Each phase names its asset-class scope, strategy scope, autonomy rung, and the proof it must deliver.

### Phase 0 — Personal MVP (paper, 1 asset class, few strategies)

**Scope:** Crypto only (24/7, richest data, no market-hours/PDT friction). Intraday classical
strategies (momentum, mean-reversion, breakout on BTC/ETH) + the swing event/sentiment LLM path on
the same crypto universe. Autonomy **Rung 0→1** (backtest → paper). LLM limited to session-level
regime classification + news veto (the "morning briefing" pattern) for intraday; full bull/bear
debate for swing.

**What it proves:** the data pipeline, the point-in-time spine (the bitemporal write→read invariant
is the #1 Tier-2 test), the classical signal engine, the execution layer (one CCXT adapter,
idempotency, reconciliation), the PACT gate in SHADOW mode, and the LLM↔classical handoff on one
asset class. **Fund-grade architecture is present from day one** (multi-tenant DataFlow flags,
PACT audit chain, immutable decision log) even though v1 is single-user — the D1 mandate.

**Build-ledger priorities:** the `ConnectionManager` temporal-read keystone; the outcome-embargo
memory wrapper; the NautilusTrader backtest node; one crypto adapter; the GT-Score fitness function;
the framework import-execution verification sweep (the `/implement` prerequisite).

**The riskiest thing to get right here:** the point-in-time spine. If it leaks, everything
downstream is an artifact.

### Phase 1 — Multi-Asset + HITL Live

**Scope:** Add FX (OANDA), equities + ETFs (Alpaca). All four adapters under the common abstraction.
Add the position/thematic desk (ETF rotation with macro thesis, FX carry with risk-off monitoring,
CTA-style trend following). The meta-allocator comes online (regime-aware capital split across
desks; LLM conviction → Black-Litterman views → classical optimizer). Autonomy **Rung 2** (HITL
live — every order HELD for human approval). Nexus dashboard + "discuss with me" + approval queue +
live P&L websocket. The crypto-spot ETFs (IBIT/FBTC/ETHA) give regulated-hours crypto exposure for
the position desk.

**What it proves:** the multi-asset common abstraction + per-class adapters; the meta-allocator;
the full HITL loop with no code path skipping approval; the unified-UX-over-separated-engines
(persona separation enforced in PACT/DataFlow, seamlessness in Nexus); first live capital with the
human as the backstop.

**The riskiest thing here:** LLM precision (a 40% swing-hypothesis hit rate churns faster than no
AI) — the hypothesis-quality measurement + feedback loop must be live, and the meta-allocator's
regime-conflict resolution (HMM vs LLM disagreement) needs a default policy (reduce size by the
disagreement factor, flag for review).

### Phase 2 — Evolve-Loop + Bounded Autonomy

**Scope:** The full L6 learning loop comes online — Track A (LLM ideate→critique→backtest→
postmortem→memory) + Track B (drift→retrain→shadow→promote). GT-Score fitness, CPCV/DSR/PBO
validation, MAP-Elites diversity, the new-strategy capital throttle. Autonomy **Rung 3** (bounded
autonomy — auto-execute within the human-set envelope; outside → HELD). The envelope is the human's
trust expression; monotonic tightening + signed widening enforce that only the human climbs the rung.

**What it proves:** that the desk _genuinely improves_ (improving walk-forward OOS Sharpe of
promoted strategies, extending strategy half-lives, more-accurate memory) rather than curve-fitting
to noise (the GT-Score + walk-forward + regime stratification + capital throttling are the
structural defenses; the HITL gate on every new/evolved strategy is the judgment layer). And that
bounded autonomy is safe — the deterministic gate is now the only line of defense before execution
for in-envelope trades.

**The riskiest thing here:** the evolve loop finding noise at scale (1,000 candidates → 50 spurious
winners → all fail live). Mitigation is the whole §4 of the evolve research: GT-Score significance
gate, FDR correction, regime-stratified walk-forward, paper gate, capital throttle, and the hard
rule "no promotion without positive GT-Score in ≥3 of the 4 most recent walk-forward windows."

### Phase 3 — Productize (Multi-Tenant)

**Scope:** Turn on DataFlow multi-tenancy (one `tenant_id` per paying user — already a config
change, not a migration, because every model declared `multi_tenant=True` from Phase 0). Nexus auth
graduates basic → `saas_app` (per-tenant isolation + RBAC). Per-persona product surfaces
(conservative ETF allocator / swing trader / quant / crypto-native) with strict UX isolation +
onboarding persona-gating. The early adopters are personas B (quant — rigorous, gives detailed
feedback) and C (swing — largest addressable market).

**What it proves:** that the architecture productizes without re-architecting (the D1 thesis), and
that "do not alienate any investor type" holds — separation enforced technically (DataFlow tenant +
PACT mandate scoping), not just at the UI.

**The riskiest thing here:** the alienation risk (a compromise platform excellent for nobody). The
mitigation is strict UX separation — personas never share a screen; the shared layer is
infrastructure + data, not interface.

### Phase 4 — Fund / RIA (Manage Others' Capital)

**Scope:** Autonomy **Rung 4**. The full compliance layer activates: KYC/AML data architecture
(built from Phase 0, populated now), per-investor segregation (PACT role subtree per fund cell +
DataFlow tenant tagging), trade surveillance (in-line, non-bypassable, ML pattern detection + PACT
verdict + audit), investor-grade reporting (Nexus LP portal subapp + Core SDK/DataFlow report
generation), Form PF/13H/SAR/MAS filing data (the audit chain + position store ARE the source data).
Nexus auth graduates to `enterprise` (full body audit, Redis rate limit, SSO). Singapore VCC under
CMS licence is the recommended entity path (Terrene Foundation's Singapore domicile + 13O/13U tax
efficiency); the 6-12 month CMS licensing process means no technical work is on the licence
application's critical path.

**What it proves:** the fund-grade audit trail exists "from day one" — every rung from paper to fund
ran the same gate + audit chain. The personal-first track record (D1) is the strongest LP pitch
("2 years of verified own-capital performance"). Personas D (macro discretionary) and E (ETF
allocator → managed account → LP) are the direct on-ramps.

**The riskiest thing here:** the regulatory surface (AML/CFT obligations trigger at the first
external investor; the FinCEN IA rule is delayed to 2028 but the data model must be built to its
standard now). PACT governance as the compliance backbone from day one is the architectural answer.

---

## 10. The Riskiest Assumptions (Explicit Register)

Ordered by blast radius. Each is a claim the architecture _depends on_ that could be wrong.

1. **The LLM↔classical hybrid actually produces edge in production.** The entire bet. The academic
   evidence (TradingAgents 23-27% returns, MadEvolve +15× Sharpe) is from papers with their own
   backtesting assumptions and ZERO sustained live validation (0/19 studies). The honest expectation
   from the classical research is _small consistent edges_ (IC 0.05-0.10, single-strategy Sharpe
   0.8-1.5 gross), compounded across many uncorrelated strategies — NOT the headline paper numbers.
   **If the hybrid's marginal contribution over pure-classical is near-zero, the LLM layer is
   expensive theater.** Mitigation: the LLM contribution is benchmarked SEPARATELY from the classical
   signal (post-cutoff window only), so we can measure whether the LLM actually adds edge before
   betting capital on it.

2. **The point-in-time spine is genuinely leakage-free** — especially the LLM hindsight-leakage
   defense, which is _structurally irreducible_ for pre-cutoff periods (it operates through the LLM's
   parametric memory, not verbatim data). Prompt-based temporal guidance reduces leakage only
   25-30%. **If the outcome-embargo + post-cutoff-only discipline is imperfect, the evolve loop
   overfits to leaked outcomes and "improvement" is an illusion.** This is the #1 thing Phase 0 must
   get right.

3. **The framework surface is what the mappings documented.** ML and PACT were NOT installed at
   analysis time; DataFlow had a critical version skew (1.2.0 lacks Fabric/Derived/Retention/Events/
   Provenance the skill docs assume). **If the pinned wheels differ from the documented surface,
   multiple gaps shift from "framework-provided" to "must-build."** Mitigation: the import-execution
   verification sweep is the FIRST `/implement` action; this vision is amended same-shard for deltas.

4. **The hot-store seam reconciles cleanly.** DataFlow (analytical/point-in-time) vs NautilusTrader
   catalog (simulation-hot) are different stores; the reconciliation for the as-of read is UNRESOLVED.
   **If the seam is wrong, backtests and live diverge silently.** Must be designed at `/todos`.

5. **Portfolio optimization (the largest single build) lands correctly.** No Kailash engine exists;
   wrapping PyPortfolioOpt/Riskfolio-Lib is legitimate but net-new, and the polars-boundary
   discipline must hold or pandas-leak re-enters where the framework guarantee ends.

6. **LLM precision is high enough for the swing/macro personas.** A 40% hit rate churns users faster
   than no AI. **If the hypothesis-quality feedback loop can't drive precision up, the highest-volume
   retail persona (swing trader) never adopts.** The Kaizen evolve loop scoring hypotheses against
   outcomes is the mitigation — but it's unproven at trade-maxxin's scale.

7. **Crypto alpha persists as the market matures.** Funding-rate and on-chain signals were excellent
   2020-2022 and are decaying toward equity levels (crypto carry Sharpe 6.45 full-sample → negative
   in 2025). The multi-asset diversification is the structural hedge, but Phase 0's crypto-first bet
   assumes crypto edge is still harvestable.

8. **Throughput/latency holds at intraday scale.** DataFlow bulk inserts may bottleneck at true
   multi-venue crypto tick rates (the §6.2 ingest gap); the PACT gate must be sub-10ms (no DB calls
   in the hot path); intraday signals with sub-second half-lives can't tolerate HITL. The speed-tier
   design (fast intraday = auto-approve within tight envelope; slow swing/position = HITL) is the
   mitigation, but the latency budgets are unvalidated.

9. **The regulatory timeline cooperates.** CLARITY Act, FinCEN IA rule (delayed to 2028), MAS CMS
   6-12mo lead time, EU AIFMD — all moving. Building to the _spirit_ of the SEC 2026 AI examination
   priorities (explainability, audit trails, human oversight) rather than the current letter is the
   hedge; PACT supplies all three structurally.

---

## 11. Open Architecture Questions Handed to `/todos`

These are decisions this synthesis deliberately does NOT make (they need the import-verification
sweep or are genuine forks):

1. **Framework version pins** — DataFlow (Fabric line vs 1.2.0), Kaizen (install kaizen-agents?
   recommended yes), ML/PACT existence-and-version verification. Pin FIRST, re-run the import sweep,
   then delete refuted branches.
2. **Hot-store seam** (DataFlow vs NautilusTrader catalog — which writes where, reconciliation).
3. **Portfolio optimization build vs extend** — desk-local PyPortfolioOpt node now (ships Phase 0/1)
   vs `kailash_ml.portfolio.*` upstream first (clean, delays). Recommend desk-local now, upstream as
   the productization follow-up.
4. **Regime-engine lifecycle** — Core SDK RegimeNode (ships fast, manual proven-edge-gate wiring) vs
   `kailash_ml.regime.*` upstream (inherits the registry lifecycle). Recommend node v1, upstream later.
5. **Event-broadcast maturity** — confirm Nexus `on_event` fans out live (Tier-2 test) before relying
   on push; SSE/polling fallback if not.
6. **Provenance/audit split** — data-source provenance as DataFlow columns; immutable decision/trade
   audit on PACT. Confirm; do not duplicate.
7. **Evolution-loop cadence + HITL trigger** — how often to run, which candidates require human
   review (recommend: only OOS-gate-passers for the first 6 months).
8. **Fund entity jurisdiction** — Singapore VCC (recommended, Terrene domicile + 13O/13U) vs Cayman
   vs Delaware.
9. **Align framework disposition** (red-team correction, traceability lens) — `kailash-align`
   (LLM fine-tuning / LoRA / DPO / serving) is named "optional" in the locked scoping
   (`00-scoping.md`) but had no coverage anywhere in the analysis. **Disposition: OUT OF SCOPE for
   Phases 0–4.** Rationale: the AI philosophy uses frontier LLMs off-the-shelf; no decision-path
   component requires a custom-tuned model, so Align is not load-bearing. **In-scope trigger:** a
   _proven, measured_ need to fine-tune a narrow model (e.g. a sentiment/regime classifier the
   prompt + RAG cannot achieve, validated on post-cutoff data) — at which point Align owns the
   tuning/serving and gets its own framework-mapping file. Until that trigger fires, no Align build.

---

## 12. One-Line Summary

trade-maxxin is an eight-layer multi-asset (crypto · FX · equities · ETFs) multi-horizon (intraday ·
swing · position) AI trading desk where **LLM agents reason and propose, classical AI sizes and
disposes, and a single fail-closed PACT `verify_action()` gate sits between them as both the
deterministic risk boundary and the immutable audit anchor** — built personal-first on own capital
but fund-grade by construction from day one, on the Kailash substrate, with the only custom work
being the trading-domain leakage-prevention discipline (the point-in-time spine + outcome embargo +
GT-Score) and the financial-correctness guardrails the locked AI philosophy demands.
