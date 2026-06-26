---
domain: strategies
version: 1.0.0
authority: 00-scoping.md + 00-decisions-ratified.md
ratified: 2026-06-25
---

# Domain Spec: Strategies

> Single source of domain truth for /todos. DO NOT edit without updating the
> authority files first. All C-constraints listed here are TESTABLE gates.

---

## §1 Binding Ratifications

Ratified 2026-06-25 by jack@terrene.foundation (SINGLE-OPERATOR mode).

**D-RT1 — Leakage-free validation is non-negotiable.**
The LLM earns autonomy-ladder rungs ONLY on FORWARD LIVE-PAPER performance.
Backtests are internal diagnostics only. A model-version upgrade restarts each
LLM strategy's post-cutoff clock. Any metric derived from look-ahead data is a
build-time disqualification, not a warning.

**D-RT2 — USP leads with LLM-alpha + self-evolving loop.**
Leakage discipline (D-RT1) is the moat-enabler. Classical signal layer exists
to price what the LLM surfaces, not to replace the LLM's edge.

**D-RT3 — Sizing discipline.**
Quarter-Kelly (capped by live-track-record length). Venue-native bracket/stop on
EVERY leveraged position. Stress-correlation cap: size so rho≈0.9-across-all
keeps 1-day loss inside daily circuit breaker. Per-venue caps survivable to
total single-venue failure (FTX-class).

**D-RT4 — Crypto-first = infrastructure validation.**
Crypto venues are the primary integration target for Phase 1.

---

## §2 Strategy Taxonomy — 3 Horizons × 4 Asset Classes

### 2.1 Horizon Definitions

| Horizon | Hold | LLM Benefit | Classical Lead |
|---------|------|-------------|----------------|
| Intraday Systematic | minutes–hours | LOW–MEDIUM | YES — LLM provides regime/context + news veto only |
| Event/News-Driven Swing | hours–days | HIGH–VERY HIGH | NO — LLM is the primary alpha generator |
| Position/Thematic | days–months | MEDIUM–VERY HIGH | NO — LLM owns research, thesis, rotation |

Asset classes: crypto, FX, equities, ETF. Each horizon applies across all four.

### 2.2 Where LLM Alpha Is Thin vs Strong

**Pure-classical (LLM adds friction, not edge):**
- Stat-arb execution (cross-venue basis, triangular arb)
- HFT data signals (microstructure, order-book imbalance sub-second)
- Risk computation (VaR, Greeks, margin)

**LLM-augmented (LLM IS the differentiated layer):**
- Earnings call / conference / regulatory filing interpretation (equities swing)
- Narrative synthesis across social/news sources (all horizons, especially crypto)
- On-chain data interpretation: funding rates, whale flows, exchange reserves (crypto)
- Macro thesis construction and rotation (position/thematic FX, ETF)
- Meta-allocation: capital distribution across the strategy portfolio

### 2.3 Build Wave Sequence (D-RT1 Forward-Paper Order)

Wave 1 — Intraday crypto/FX: classical-signal-led, LLM as regime/veto context.
Wave 2 — Event/swing with LLM: LLM earnings/news layer over equities and crypto.
Wave 3 — Position/thematic: LLM macro thesis + BL view generation.
Wave 4 — Meta-allocator agent: live capital distribution across Wave 1–3 strategies.

Each wave ships live-paper first; autonomy-ladder gate requires N weeks of
forward IC/Sharpe before discretionary intervention shrinks (C5).

---

## §3 Classical Signal Layer

### 3.1 Feature Engineering

Features are computed point-in-time over the DataFlow hot-store (C8: canonical
as-of reads come ONLY from DataFlow; NautilusTrader catalog is write/replay-only).

Feature families and their primary horizon:

| Family | Members | Horizon |
|--------|---------|---------|
| Momentum | ROC(5/10/20/60), EMA crossover, MACD | Intraday, Swing |
| Volatility | Realized vol, ATR, VIX term structure | All |
| Volume/Liquidity | OBV, VWAP deviation, bid-ask spread ratio | Intraday |
| Cross-asset/Macro | Dollar index, rates curve, credit spread | Position |
| Event binary | Earnings flag, FOMC window, halts | Swing |
| Microstructure | Order imbalance, trade arrival rate | Intraday crypto/FX |
| On-chain (crypto) | Funding rate, exchange netflow, whale ratio | All crypto |

### 3.2 Signal Models

**Primary: LightGBM / XGBoost / CatBoost** (all allowlisted in kailash-ml
TrainingPipeline). Target IC 0.05–0.10 per C4 (honest Sharpe 0.8–1.5 before
costs). SHAP values required for every production model for explainability
and drift attribution.

**Regime-conditional models:** separate signal models per detected regime.
Regime label from LLM payload (§4) gates which signal model runs inference.
This is the primary mechanism for LLM→classical alpha transfer.

**Raw sklearn/torch**: BLOCKED. Route through kailash-ml TrainingPipeline /
InferenceServer. See §6 for framework mapping.

### 3.3 Regime Detection

HMM (hmmlearn) is the primary offline regime-fitting algorithm. Build plan:
- v1: desk-authored Core-SDK RegimeNode wrapping hmmlearn directly (hmmlearn
  is NOT in the kailash-ml allowlist as of spec date — C3 import-verification
  sweep required before shipping)
- Later: upstream `kailash_ml.regime.*` when available

Changepoint detection (ruptures library) and GMM/k-means clustering are
supplementary regime tools for online regime-shift alerts (DriftMonitor).

HMM regime detection gap is CONFIRMED by the framework mapping file
(workspaces/trade-maxxin/01-analysis/02-framework-mapping/02-ml-quant-layer.md §5).
The disposition is desk-authored Core-SDK node at v1 — NOT a raw standalone
hmmlearn script.

---

## §4 Portfolio Optimization and Sizing (D-RT3)

### 4.1 Optimization Methods

| Method | Use case | BL views source |
|--------|----------|-----------------|
| Mean-Variance (Markowitz) | Baseline, benchmark | N/A |
| Black-Litterman | Primary production optimizer | LLM typed payload (§5) |
| Hierarchical Risk Parity | Fallback when BL views absent | N/A |
| Quarter-Kelly | Per-position size cap | Live track-record length |

**Portfolio optimization is the largest structural gap in kailash-ml.**
No `kailash_ml.portfolio.*` engine exists as of spec date.
Build plan: wrap PyPortfolioOpt as a desk-authored Core-SDK node at v1;
upstream `kailash_ml.portfolio.*` later. C3 import-verification sweep on
PyPortfolioOpt required before shipping.

### 4.2 D-RT3 Sizing Discipline (BINDING PRE-TRADE GATE)

Every order generation step MUST enforce all of:

1. **Quarter-Kelly cap**: fraction = Kelly × 0.25 × min(1, live_weeks / target_weeks)
2. **Venue-native bracket/stop**: every leveraged position gets a stop-loss and
   take-profit order placed at the venue simultaneously with the entry order
3. **Stress-correlation gate**: before entry, compute rho across open positions
   under a stress scenario (rho≈0.9 shock). If 1-day P&L breach exceeds daily
   circuit breaker, size is reduced until it doesn't. This is a HARD block, not
   an advisory.
4. **Per-venue survivability cap**: total notional at any single venue must be
   survivable to total venue failure (FTX-class). Cap is set at session start.

D-RT3 is a pre-trade gate wired into the execution layer, not the strategy layer.
This spec defines the contract; the execution domain spec owns the implementation.

---

## §5 LLM↔Classical Handoff — Typed Payload

The handoff is a TYPED interface, not a natural-language pipe. No parsing of
LLM prose occurs in the classical layer. The LLM emits structured JSON; classical
consumes it deterministically.

### 5.1 LLM→Classical Payload (Table 11.1)

```
Field                   Type              Description
─────────────────────────────────────────────────────────────────
regime_label            str enum          BULL / BEAR / RANGE / CRISIS
regime_confidence       float [0,1]       Posterior confidence in regime
narrative_tags          list[str]         ["risk-off","fed-pivot","btc-halving"]
thesis_approved         bool              True = proceed to sizing
risk_appetite_mult      float [0.5,2.0]   Scales Kelly fraction
strategy_filter         list[str]         Allowlist of strategy IDs to run
bl_views                dict[str,float]   Asset → expected excess return (BL mu)
bl_confidence           dict[str,float]   Asset → Omega diagonal (BL uncertainty)
```

**thesis_approved=False is a hard veto.** Classical layer does not question it;
it returns zero positions. The LLM owns the reasoning; classical owns execution.

### 5.2 Classical→LLM Payload (Table 11.2)

```
Field                   Type              Description
─────────────────────────────────────────────────────────────────
signal_score            float [-1,1]      Directional signal strength
model_confidence        float [0,1]       Model posterior / OOB score
hmm_regime              str               Detected regime from HMM
portfolio_risk          dict              VaR, CVaR, vol, max_dd
drift_alert             bool              True = feature drift detected
ic_rolling_30d          float             Information coefficient (30d)
exec_quality            dict              Slippage, fill_rate, market_impact
pnl_attribution         dict              By factor: momentum, vol, regime...
```

### 5.3 LLM-First Agent Reasoning Constraint

The LLM agent that produces the §5.1 payload MUST reason via LLM cognition only.
No if/else routing, no regex classification, no keyword matching in the agent
decision path. Tools are dumb data endpoints (read market context, read news
feeds, read classical output). The LLM emits the payload; tools execute it.

---

## §6 Meta-Allocator Agent

The meta-allocator is the highest-leverage LLM component in the system. It
distributes capital across the Wave 1–3 strategy portfolio dynamically.

### 6.1 Responsibilities

- Read current P&L attribution across all running strategies
- Read macro/regime context (news, on-chain, cross-asset)
- Decide capital weights across strategy portfolio
- Emit risk_appetite_mult per strategy cluster (intraday / swing / position)
- Impose cross-strategy correlation caps (D-RT3 stress gate at portfolio level)

### 6.2 Build Approach

Kaizen multi-agent pipeline. The meta-allocator is a Kaizen agent; sub-agents
per strategy cluster feed it classical→LLM payloads. The meta-allocator's
tool set is read-only against DataFlow (C8: hot-store is canonical for as-of).

Custom agent loops are BLOCKED. Route to kailash-kaizen.

---

## §7 Kailash ML Framework Mapping

Source authority: workspaces/trade-maxxin/01-analysis/02-framework-mapping/02-ml-quant-layer.md

### 7.1 What Maps Cleanly

| Capability | kailash-ml engine | Notes |
|-----------|-------------------|-------|
| Feature store / point-in-time queries | FeatureStore | polars-native, ConnectionManager-backed |
| LightGBM/XGBoost/CatBoost training | TrainingPipeline | all three allowlisted |
| Covariate drift monitoring | DriftMonitor | SHAP-based feature drift |
| Model versioning + serving | ModelRegistry + InferenceServer | production-ready |
| LLM-triggered retraining decisions | RetrainingDecisionAgent | Kaizen-backed |

### 7.2 Gaps (Desk-Authored Nodes Required at v1)

| Capability | Gap | v1 Disposition | Upstream Path |
|-----------|-----|----------------|---------------|
| HMM regime detection | hmmlearn NOT in allowlist | Core-SDK RegimeNode wrapping hmmlearn | kailash_ml.regime.* later |
| Performance drift (rolling IC/CUSUM) | Not in DriftMonitor | Desk metric node | kailash_ml.drift.performance.* later |
| Portfolio optimization (BL/HRP) | No kailash_ml.portfolio engine | Core-SDK node wrapping PyPortfolioOpt | kailash_ml.portfolio.* later |

### 7.3 Phantom Node Names — CORRECTION

The research file (03-strategy-taxonomy.md, 10-classical-quant-layer.md) contains
illustrative code referencing:
- `FeatureEngineeringNode`
- `HMMRegimeNode`
- `LightGBMInferenceNode`
- `HRPOptimizationNode`

**These DO NOT EXIST in the documented kailash-ml surface.** They appeared as
research scaffolding only. The correct build shape is desk-authored Core-SDK nodes
that call kailash-ml engine methods (FeatureStore.query, TrainingPipeline.fit,
InferenceServer.predict). C3 import-verification sweep MUST run before any node
is shipped to confirm which engine methods are callable.

---

## §8 Honest IC and Sharpe Expectations (C4)

C4 mandates the honest Sharpe band 0.8–1.5 before costs. This is a BUILD target,
not a marketing claim.

### 8.1 IC Expectations by Strategy Type

| Strategy | Expected IC | Notes |
|---------|-------------|-------|
| Intraday momentum (crypto/FX) | 0.04–0.08 | High noise; regime-conditional helps |
| Event-driven swing (equities) | 0.07–0.12 | LLM earnings layer provides edge |
| On-chain crypto signals | 0.06–0.10 | Funding rates, exchange flows — clear alpha |
| ETF rotation / macro thematic | 0.05–0.09 | Regime-dependent; BL views lift it |
| Generic technical (standalone) | 0.02–0.04 | THIN — crowded; do not trade standalone |

### 8.2 IC Reality Discipline

- IC < 0.03 sustained over 60 forward days → strategy goes on watch, not live
- IC computed on FORWARD data only (D-RT1); backtest IC is never cited in
  autonomy-ladder gate decisions
- Rolling 30-day IC is in every classical→LLM payload (§5.2)

---

## §9 C-Constraint Testability Index

Each constraint listed here has a named test or gate.

| Constraint | Description | Test/Gate |
|-----------|-------------|-----------|
| C3 | Import-verification sweep before ship | `tests/test_imports.py` — import every node; CI blocks on ImportError |
| C4 | Honest Sharpe 0.8–1.5 band | Live-paper IC gate: 60-day forward IC required before autonomy-ladder promotion |
| C5 | CI-aware autonomy-ladder gates | Autonomy promotion requires CI green + N-week forward track record |
| C6 | Counterparty/key-API SPOF + dead-man's switch | Dead-man's switch test: simulate venue failure; confirm per-venue cap not breached |
| C8 | Hot-store seam: DataFlow canonical for as-of reads | Integration test: all as-of reads in strategy nodes assert DataFlow connection; any direct NautilusTrader catalog read is a test failure |
| C9 | CFTC Reg-166.3 minimums (own-account autonomy) | Compliance checklist gated at /release; legal review before live capital |
| C10 | Deep-memory beliefs evidence-tagged + scheduled audit | Memory store: every belief node carries `source`, `timestamp`, `evidence_id`; audit job scheduled weekly |

---

## §10 Sub-Split Recommendation

This file is ~280 lines. If the strategies domain grows to include execution
algorithms or live-paper validation procedures, recommend splitting into:

- `03a-strategies-taxonomy.md` — §2–§3 (taxonomy + classical signal)
- `03b-strategies-handoff.md` — §5–§6 (typed payload + meta-allocator)
- `03c-strategies-constraints.md` — §1, §4, §8–§9 (ratifications + sizing + IC + constraints)
