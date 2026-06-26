# Scoping Decision Record — trade-maxxin

Status: **LOCKED** (2026-06-25). Grounds all research, analysis, and architecture.
Source: scoping discussion with jack@terrene.foundation at `/analyze` step 1.

---

## D1 — Audience / business model → **A (personal-first, productize-later)**

Build to trade the founder's **own capital first** and prove the edge, but
**architect cleanly for productization** into a multi-tenant SaaS, and
ultimately (see D4) for **managing others' capital** (fund/RIA).

**Implication:** personal-first *execution sequencing*, but **platform-and-fund-grade
architecture** from the start — clean abstractions, multi-tenancy-ready data model,
audit trails. We do NOT cut platform corners just because v1 is single-user.

---

## D2 — Asset class → **Multi-asset: crypto + FX + equities + ETFs**

The platform-scaling decision. Verbatim intent:

> "Multi-asset is the one that will scale the platform. We intend to have a wide
> variety of strategies including intraday — which means crypto and FX have a
> much larger play. Crypto has a very bad name for volatility and lack of
> fundamentals; we don't want to alienate any investor types/strategies, so we
> will incorporate all but have good separation between the multi-assets with
> seamless UX. Also explore ETFs so we can increase asset classes easily with
> equity plays."

**Decoded requirements:**

1. **Four asset classes:** crypto, FX, equities, **ETFs** (ETFs = the cheap lever
   to add equity/sector/macro/commodity/thematic/bond/crypto-spot exposure via
   simple instruments).
2. **Crypto + FX carry the intraday / 24-7 play** (liquidity, leverage, no market hours).
3. **Strong separation between asset-class engines, single seamless UX** — a
   crypto-native and a conservative ETF allocator both feel at home; neither is
   alienated. → demands a **common instrument/position/order/market-data
   abstraction** with asset-class-specific adapters underneath.
4. **Do not alienate any investor type** → multi-persona product surface.

---

## D3 — Trading style / horizon → **Everything (multi-horizon desk)**

A **desk of strategies across all horizons**, serving a wide variety of investor
styles (ties to D2's "don't alienate any investor type"):

- **Intraday systematic** (minutes–hours) — classical-signal-led; LLM provides
  regime/context + news veto. **Latency-honest carve-out:** true HFT /
  market-making (sub-millisecond) is **out of scope** — LLMs cannot compete on
  latency. "Intraday" here = classical fast-signal strategies with LLM context.
- **Event/news-driven swing** (hours–days) — the **LLM sweet spot**: read
  information → form thesis → classical confirms/sizes/executes.
- **Position / thematic** (days–months) — LLM research/thesis-driven; ETF
  rotation, macro, FX carry, factor.

A **meta-allocator agent** distributes capital across the strategy portfolio.

---

## D4 — Autonomy & capital → **A, fast, extending to D**

> "A, and as fast as possible, extend to D."

**Ladder:** backtest/paper → human-in-the-loop approval → **bounded autonomy**
(limits the user sets) → eventually **manage others' capital** (fund/RIA).

**Implications:**

- **Move fast** through the ladder, but each rung is **earned by proven edge**
  (D4 hinges entirely on rigorous, leakage-free backtesting — see research 05/12).
- **Own capital first** (light regulatory surface), but the **fund/RIA path (D→)
  must be architected-for now:** immutable audit trail of every agent decision
  and trade, investor-grade reporting, trade surveillance, custody-awareness,
  KYC/AML hooks. This is a **PACT-heavy** governance requirement, not an afterthought.

---

## Synthesized one-line vision

> **trade-maxxin** — a multi-asset (crypto · FX · equities · ETFs), multi-horizon
> (intraday · swing · position) AI trading desk where **LLM agents own the
> information/strategy/orchestration layer** and **classical AI owns the
> signal/risk/execution layer**, governed by a **graduated-autonomy safety
> ladder** — personal-first, but platform- and fund-grade by construction, built
> on the **Kailash Python SDK**.

## AI philosophy (locked)

LLMs **do not predict prices.** LLM agents: read all information sources at scale,
generate & critique hypotheses, reason about regimes/narratives, orchestrate a
multi-agent desk, and **evolve** strategies over time. Classical AI: signal
extraction, sizing, risk, portfolio optimization, execution. **"LLM agents
augmented by classical AI" = this partnership.**

## Substrate

Kailash: **Core SDK** (workflow/node orchestration), **Kaizen** (agent desk + RAG +
evolve loop), **DataFlow** (point-in-time market data + multi-tenancy), **Nexus**
(API + HITL channel + unified UX + "discuss with me"), **PACT** (autonomy ladder +
audit + compliance), **ML** (classical quant), **Align** (optional model tuning).
