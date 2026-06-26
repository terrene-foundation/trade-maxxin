---
domain: agent-desk
version: 1.0.0
authority: 00-scoping.md + 00-decisions-ratified.md
ratified: 2026-06-25
---

# Domain Spec: Agent Desk — LLM Multi-Agent Architecture

> Single source of domain truth for /todos. DO NOT edit without updating the
> authority files first. All C-constraints listed here are TESTABLE gates.
> Source research: 01-analysis/01-research/09-llm-agent-architecture.md
> Framework mapping: 01-analysis/02-framework-mapping/01-kaizen-agent-desk.md

---

## §1 Binding Ratifications

Ratified 2026-06-25 by jack@terrene.foundation (SINGLE-OPERATOR mode).

**D-RT1 — The LLM earns autonomy rungs on forward live-paper performance only.**
Every LLM strategy's post-cutoff clock resets on each model-version upgrade.
Leakage-free validation is non-negotiable engineering discipline — the moat-enabler.

**D-RT2 — USP leads with LLM-alpha + self-evolving loop, built at all costs.**
The agent desk IS the product differentiator. The classical layer prices what the
LLM surfaces. Both ship together.

**D-RT3 — Conservative leverage posture applies to all desk output.**
Quarter-Kelly sizing. Venue-native bracket/stop on every leveraged position.
Stress-correlation cap enforced at pre-trade gate (see specs/03-strategies.md §4).

**D-RT4 — Crypto-first = infrastructure validation, not thesis.**
Regime-stratified performance is a hard promotion gate before extending to FX/equities.

---

## §2 LLM-First Principle — NAMED + TESTABLE (C-LLM-FIRST)

**The LLM does ALL reasoning. Tools are dumb data endpoints. No if/else routing in
the decision path. The LLM never calls an exchange directly — the classical gate
disposes of all execution.**

Concrete binding constraints:

- **C-LLM-FIRST-1:** No `if/elif/match` conditional on *input content* anywhere in
  the agent decision path. Permitted exceptions (per agent-reasoning.md): structural
  config branching on enum constants (e.g., `AutonomyLevel`), safety guards on numeric
  limits, output formatting, error handling for tool failures.

- **C-LLM-FIRST-2:** All agent routing uses A2A semantic matching or LLM reasoning,
  never dispatch tables or keyword maps.

- **C-LLM-FIRST-3:** No agent signature contains a `price_target` OutputField or
  any field that is semantically a price prediction. Direction (long/short/flat),
  conviction (0.0–1.0), and reasoning trace are the LLM's outputs. Numbers come
  from classical signal and sizing nodes.

- **C-LLM-FIRST-4:** Tools return data and decide nothing. `run_backtest()` returns
  aggregate metrics only (Sharpe, drawdown, win rate), never raw P&L time-series.
  Enforced via `ToolValidationFunc` on the backtest tool definition.

- **C-LLM-FIRST-5:** The LLM never issues an order to an exchange. Every execution
  path exits through `ExecutionPrep` (classical, no LLM) and the broker adapter.

**Test gate:** At /redteam, grep all agent files under `src/desk/` for `if.*in.*input`,
`re.match`, `re.search`, keyword dispatch dicts, and `price_target` OutputField
declarations. Zero matches required.

---

## §3 C3 — Framework Import Verification Sweep (GO/NO-GO First Shard)

Before any desk implementation begins, verify the following imports succeed in the
target environment. A single ImportError is a NO-GO that blocks the shard.

**Required [INSTALLED — kailash-kaizen 2.3.0]:**
- `from kaizen.core.base_agent import BaseAgent`
- `from kaizen.signatures import Signature, InputField, OutputField`
- `from kaizen.strategies import SingleShotStrategy, MultiCycleStrategy, HumanInLoopStrategy`
- `from kaizen.memory import HotMemoryTier, WarmMemoryTier, ColdMemoryTier`
- `from kaizen.memory import VectorMemory, KnowledgeGraphMemory, SharedMemoryPool`
- `from kaizen.memory.shared_memory import SharedMemoryPool` (write_to_memory / read_relevant)
- `from kaizen import A2AAgentCard, Capability, CollaborationStyle, CapabilityLevel`
- `from kailash.workflow.builder import WorkflowBuilder`
- `from kailash.runtime.local import LocalRuntime`
- Registered node strings (via `@register_node()`): `LLMAgentNode`,
  `IterativeLLMAgentNode`, `A2AAgentNode`, `A2ACoordinatorNode`,
  `SharedMemoryPoolNode`, `ConvergenceDetectorNode`, `SolutionEvaluatorNode`,
  `SemanticAgentMatchingNode`, `OrchestrationManagerNode`

**Required [PKG: kaizen-agents 0.9.11 — must be installed]:**
- `from kaizen_agents.patterns.pipeline import Pipeline` (Pipeline.debate/consensus/router)
- `from kaizen_agents import GovernedSupervisor`

**PHANTOM corrections (do NOT build against these):**
- `from kaizen.orchestration.pipeline import Pipeline` → does not exist in 2.3.0
- `workflow.add_node("KaizenAgent", ...)` → no such registered node
- `NexusHITLGate` / `HITLNode` → not registered; HITL = HumanInLoopStrategy + ask_user_question

**Known friction:** `kaizen.nodes.rag.__init__` raises ImportError in 2.3.0 on the `Node`
re-export. Import RAG node modules directly, e.g.:
`from kaizen.nodes.rag.agentic import AgenticRAGNode, ToolAugmentedRAGNode`.
File upstream bug; do not route around it with a wrapper.

---

## §4 Agent Roster

### §4.1 Information Layer (always running, all horizons)

Agents in this layer are chunkers and fetchers. LLM reasoning is downstream.

| Agent ID | Role | Tool Dependencies |
|----------|------|-------------------|
| `news_ingest` | Pull + chunk news, press releases, SEC filings | News APIs, SEC EDGAR |
| `sentiment` | Social media, Reddit, StockTwits sentiment | Social APIs + sentiment models |
| `macro` | Central bank statements, economic indicators, regime | FRED, CB APIs |
| `fundamentals` | Earnings, balance sheet, insider transactions (equity/ETF) | SEC filings, earnings APIs |
| `market_data` | OHLCV, order book, funding rates, FX spot | DataFlow market data nodes |

All five run as `LLMAgentNode` in the workflow, writing to `SharedMemoryPool` with
topic tags. They do not reason about trades. Their output is input to the analysis layer.

### §4.2 Intraday Desk (minutes–hours; crypto + FX; LLM as context/veto only)

| Agent ID | Signature purpose | Node type |
|----------|------------------|-----------|
| `intraday_regime` | Classify current market regime (trending/ranging/volatile). Outputs structured regime descriptor. | `LLMAgentNode` |
| `intraday_news_veto` | Reason about whether active news warrants vetoing the classical signal. Output: veto (bool) + rationale. | `LLMAgentNode` |
| `intraday_context_synth` | Combine regime + veto into a context object fed to the classical signal system. | `LLMAgentNode` |

Intraday LLM agents provide context and veto. They do NOT generate signals. Classical
ML nodes in the Core SDK generate signals. If no veto: pass structured context to
classical signal system → classical computes signal, size, order.

### §4.3 Swing Desk (hours–days; all asset classes; LLM as primary reasoner)

| Agent ID | Signature purpose | Node type |
|----------|------------------|-----------|
| `event_detector` | Identify catalysts (earnings, Fed statements, geopolitical). Classify by asset class + urgency. | `LLMAgentNode` |
| `swing_thesis_bull` | Argue bullish thesis: thesis text, key_evidence (list), key_risks (list), conviction (float 0–1), thesis_expiry_hours (int). NO price_target field. | `LLMAgentNode` |
| `swing_thesis_bear` | Same schema, bearish perspective. Separate model instance from bull. | `LLMAgentNode` |
| `swing_debate_facilitator` | Read bull+bear theses, run ≤3 debate rounds, output ThesisRecord. | `IterativeLLMAgentNode` (max_iterations=3) + `ConvergenceDetectorNode` |
| `swing_signal_validator` | Ask classical signal layer to validate LLM thesis. LLM contextualizes; does not override classical. | `LLMAgentNode` |

### §4.4 Position / Thematic Desk (days–months; ETF + equity + macro)

| Agent ID | Signature purpose | Node type |
|----------|------------------|-----------|
| `thematic_research` | Deep-dive one theme per cycle. RAG over earnings calls, analyst reports, academic papers. | `IterativeLLMAgentNode` (autonomous tool loop via Delegate [PKG]) |
| `regime` | Long-horizon regime classification. Uses deep episodic memory layer (cold tier). | `LLMAgentNode` |
| `fx_carry` | Analyze interest rate differentials + carry opportunities across currency pairs. | `LLMAgentNode` |
| `etf_rotation` | Identify sector/factor rotation opportunities using ETF price + flow data. | `LLMAgentNode` |
| `position_thesis_synth` | Consolidate thematic research + regime + FX + ETF into a multi-week structured thesis. | `LLMAgentNode` |

### §4.5 Risk and Portfolio Layer

| Agent ID | Signature purpose | Node type |
|----------|------------------|-----------|
| `portfolio_state` | Read current positions, P&L, margin, correlation matrix from DataFlow. Pure data endpoint — no LLM reasoning. | DataFlow read node (classical) |
| `risk_officer` | Reason about risk of proposed trade in context of portfolio state + regime. Output: risk_assessment, suggested_position_limit, scenario_summary. | `LLMAgentNode` |
| `meta_allocator` | Receive proposals from all three horizon desks + risk assessments. Reason about capital allocation across strategies. Output: allocation_decisions dict. Uses A2A semantic routing. | `A2ACoordinatorNode` + `LLMAgentNode` |
| `position_sizer` | Classical: quarter-Kelly + vol scaling + max drawdown constraints. Receives LLM risk guidance as input parameter; does the math. | Core SDK ML node (classical, no LLM) |

**Critical invariant:** `risk_officer` reasons (LLM). `position_sizer` computes
(classical). These must never be collapsed into one agent.

### §4.6 HITL and Execution Layer

| Agent ID | Signature purpose | Node type |
|----------|------------------|-----------|
| `hitl_gate` | Format proposal as human-readable decision packet. Invoke `ask_user_question(options=["APPROVE","REJECT","MODIFY","DEFER"], timeout=3600.0)` via `HumanInLoopStrategy`. | `BaseAgent` + `HumanInLoopStrategy` [INSTALLED] |
| `execution_prep` | Translate approved trade into order parameters. Classical — no LLM. | Custom node (classical) |
| `post_trade_reflection` | After trade closes: read outcome, write episodic memory entry covering thesis accuracy, signal alignment, regime that prevailed, outcome PnL. | `LLMAgentNode` |

### §4.7 Evolution Layer (long-running background)

| Agent ID | Signature purpose | Node type |
|----------|------------------|-----------|
| `strategy_proposer` | RAG over episodic trade memory + current strategy code + performance stats. Propose a code modification to a strategy within EVOLVE-BLOCK markers. Output: strategy_id, modification_type, proposed_code (str), hypothesis (str). | `IterativeLLMAgentNode` + Delegate [PKG] |
| `hypothesis_critic` | Adversarial critique of the strategy proposal. Second instance, independent reasoning. | `LLMAgentNode` |
| `backtest_orchestrator` | Deterministic: parent selection, walk-forward evaluation, population update. No LLM. Returns aggregate metrics only. | Custom deterministic Core SDK node |
| `strategy_narrator` | Write human-readable explanation of what the evolved strategy does vs. prior version. | `LLMAgentNode` |
| `postmortem` | Classify failure mode of a closed trade. LLM OutputField: failure_type. No `if pnl < 0` branch. | `LLMAgentNode` |

---

## §5 ThesisRecord — Canonical Output Schema

Every swing and position desk decision produces a `ThesisRecord`. This is the
LLM-to-classical handoff contract. All downstream classical processing (sizing, execution)
reads from this struct.

```
ThesisRecord {
    direction:       "long" | "short" | "flat"
    conviction:      float 0.0–1.0           # NOT a price target
    key_risks:       List[str]               # top 2-3
    key_supports:    List[str]               # top 3-5
    expiry:          datetime                # when to re-evaluate
    horizon:         "swing" | "position"
    asset_class:     "crypto" | "fx" | "equity" | "etf"
    reasoning_trace: str                     # full LLM chain-of-thought
    debate_rounds:   int                     # 0 for no-debate path
}
```

No `price_target`, `entry_price`, or `stop_loss_price` field. Classical nodes derive
those from conviction + volatility + risk limits.

---

## §6 Memory Architecture

Three-tier memory (FinMem-inspired) aligned with the three trading horizons.

### §6.1 Tier Mapping

| Tier | Kaizen primitive [INSTALLED] | Horizon | Decay | Contents |
|------|------------------------------|---------|-------|----------|
| Working | `BufferMemory` / `HotMemoryTier` | all | none | Current decision cycle context |
| Shallow episodic | `WarmMemoryTier` + `VectorMemory`, high decay | intraday | hours–days | Recent trades, today's news, tick summaries |
| Intermediate episodic | `WarmMemoryTier` + `VectorMemory`, medium decay | swing | days–weeks | Past swing trades + outcomes, earnings reactions |
| Deep episodic | `ColdMemoryTier` + `VectorMemory`, low decay | position | months | Regime histories, multi-month narratives |
| Semantic | `KnowledgeGraphMemory` | all | none | Instrument universe, strategy library, macro calendar |
| Cross-agent shared | `SharedMemoryPool` / `SharedMemoryPoolNode` | all | n/a | Multi-agent rendezvous state |

### §6.2 Outcome Embargo — C8 Gap to Build (TESTABLE)

**C-EMBARGO:** Every episodic memory write MUST stamp `available_from = trade_close_ts + embargo_k`.
Every episodic retrieval MUST filter `WHERE available_from <= query_timestamp`.

This is NOT provided by Kaizen out of the box. Must be built as a custom memory-write
wrapper and retrieval filter. DataFlow enforces point-in-time consistency at the data layer
(see specs/01-data-spine.md §C8). Kaizen's contribution is the embargo tag + retrieval filter.

Embargo periods (calibrated, not final):
- Intraday trades: `embargo_k = 24h`
- Swing trades: `embargo_k = trade_close + 48h`
- Position trades: `embargo_k = trade_close + 7 days`

**Test gate:** In backtest mode, assert that no memory read at simulated time T returns
an episode with `available_from > T`. Zero violations required.

### §6.3 Cross-Agent Shared State

`SharedMemoryPool.write_to_memory(content, tags, importance)` /
`SharedMemoryPool.read_relevant(agent_id, tags, exclude_own, limit)` is the
TradingAgents-style "global state" rendezvous. Information agents write; analysis
agents read by tag. Verified API per framework mapping §5.

---

## §7 RAG Architecture

### §7.1 Ingestion Chunking Strategy

| Source | Chunk unit | Required metadata |
|--------|-----------|-------------------|
| News articles | Paragraph | timestamp, ticker_mentions, sentiment_score |
| Earnings transcripts | Q&A pair + paragraph | company, quarter, speaker_role |
| Analyst reports | Section | firm, target_price, rating_change, date |
| SEC filings | Item (10-K Item 1A, etc.) | filing_type, date, company |
| Macro statements | Sentence | source (Fed/ECB/etc.), meeting_date |
| Reddit/Twitter | Thread or post | subreddit, score, ticker_tags |

### §7.2 Retrieval Nodes (import per-module, not via rag package root)

| Use case | Node |
|----------|------|
| Retrieve news/filings by event + asset + recency | `AgenticRAGNode` |
| Tool-augmented retrieval (RAG + live tools) | `ToolAugmentedRAGNode` |
| Graph RAG over narrative relations | `GraphRAGNode` + `GraphBuilderNode` |
| Route query to best RAG strategy (LLM, not dispatch) | `RAGStrategyRouterNode` |
| Real-time news stream | `kaizen.nodes.rag.realtime` modules |

**Recency weighting:** shallow-layer queries weight recency high; deep-layer queries
de-emphasize recency (structural knowledge > yesterday's news).

---

## §8 Orchestration Workflow — Swing Decision Cycle

The canonical Core SDK workflow for a swing decision. Execution pattern:

```python
runtime = LocalRuntime()
results, run_id = runtime.execute(build_swing_decision_workflow().build())
# NEVER: workflow.execute(runtime)
```

Workflow node graph (see framework-mapping §3 for the corrected add_node strings):

1. **Parallel fan-out:** `news_agent`, `sentiment_agent`, `market_data_agent`
   run independently → outputs to `SharedMemoryPool`.
2. **Fan-in synthesis:** `context_synth` (`LLMAgentNode`) reads shared pool.
3. **Parallel thesis:** `bull_thesis` + `bear_thesis` (`LLMAgentNode`, separate instances).
4. **Debate:** `debate_facilitator` (`IterativeLLMAgentNode`, max_iterations=3) +
   `ConvergenceDetectorNode` → produces `ThesisRecord`.
5. **Risk:** `risk_officer` (`LLMAgentNode`) reads `ThesisRecord` + portfolio state.
6. **Meta-allocation:** `meta_allocator` (`A2ACoordinatorNode`) receives proposals
   from all horizon desks + risk assessments → capital allocation decisions.
7. **Classical sizing:** `position_sizer` (classical node) computes exact sizes.
8. **HITL gate:** configured autonomy level determines disposition (see §9).
9. **Execution:** `execution_prep` (classical) → broker adapter → DataFlow record.
10. **Post-trade reflection:** async after close → episodic memory write (embargo-stamped).

---

## §9 HITL Gate — Autonomy Ladder (C5)

**C5 — Pre-committed autonomy-ladder gates, CI-aware.**

The autonomy ladder is a PACT governance concern. Kaizen provides the pause point
(`HumanInLoopStrategy` + `ask_user_question`). PACT provides the governance envelope
(who may approve at each level, immutable audit of every gate outcome, bounded-autonomy
hard limits).

### §9.1 Autonomy Levels

| Level | Behavior | Earned by |
|-------|----------|-----------|
| `PAPER_ONLY` | Log decision; never execute. | Starting state. |
| `HITL_REQUIRED` | Every trade requires human approval via `ask_user_question`. | Manual promotion by founder. |
| `BOUNDED_AUTONOMOUS` | Auto-execute within pre-set limits; escalate outside. | Proven edge over N live-paper trades. |
| `FULL_AUTONOMOUS` | Execute everything (fund-grade). | Forward live-track-record gate (future). |

### §9.2 HITL Decision Packet

Sent via Nexus to the user (API + CLI + MCP channels). Minimum required fields:

- Instrument, direction, proposed size (% of portfolio + $), horizon
- Entry, stop, target, R/R ratio
- Thesis summary (from ThesisRecord.reasoning_trace, plain language)
- Key risks (from ThesisRecord.key_risks)
- Quant signal alignment (from swing_signal_validator output)
- Debate outcome (rounds completed, prevailing stance)
- Options: `[APPROVE] [REJECT] [MODIFY] [DEFER]`

### §9.3 Bounded-Autonomy Limits (user-configured per asset class + horizon)

- Max position size as % of portfolio
- Max daily loss (circuit breaker → auto-pause to HITL_REQUIRED)
- Max drawdown trigger (auto-pause autonomy)
- Asset-class carve-outs (e.g., no autonomous crypto trades above $X)
- News blackout periods (HITL required during high-impact scheduled events)

### §9.4 HITL Gate for Evolved Strategies — Always Required

Any strategy promoted by the evolution loop MUST pass through `HITL_REQUIRED`
regardless of the current autonomy level. Human reviews: original strategy, modified
strategy, backtest aggregate metrics, narrator's explanation. Approved strategies
enter paper trading before live deployment.

**Test gate:** Assert that at /redteam no test path reaches `execution_prep` from the
evolution loop without a logged HITL approval record in PACT audit trail.

---

## §10 Strategy Evolution Loop

Drawing from MadEvolve architecture (arXiv:2605.23007). The loop runs as a cyclic Core SDK
workflow with convergence detection.

### §10.1 Loop Stages

1. `post_trade_reflection` entries accumulate in intermediate/deep episodic memory.
2. `strategy_proposer` RAG-queries past episodes + current strategy code.
   LLM proposes a modification within `EVOLVE-BLOCK-START/END` markers.
   Output: `{strategy_id, modification_type, proposed_code, hypothesis}`.
3. `hypothesis_critic` (second LLM instance) adversarially critiques the proposal.
4. `backtest_orchestrator` (classical, NO LLM in eval path) runs walk-forward backtest.
   Returns aggregate metrics only. Outcome embargo applies: test-window returns
   not available to training-window memory queries.
5. `strategy_narrator` writes human-readable explanation of the change.
6. HITL gate (always required — see §9.4).
7. Approved strategy enters paper trading. Promotion to live requires forward
   live-paper performance gate (D-RT1).

### §10.2 EVOLVE-BLOCK Discipline

Only code regions marked `EVOLVE-BLOCK-START/END` are mutable by the LLM.
The backtest harness, data loading, PnL accounting, and simulation logic are
immutable. This prevents the LLM from gaming the fitness function.

**Test gate:** At /redteam, assert the `backtest_orchestrator` node returns only
aggregate metrics (Sharpe, drawdown, win rate, trade count). Assert it never
returns raw price series or raw P&L time-series in any code path.

### §10.3 GT-Score Fitness (must build)

Custom fitness function fed to `GeneticOptimizationStrategy` [INSTALLED].
Must NOT use raw Sharpe as the sole fitness signal (susceptible to luck).
Design: significance-gated composite including out-of-sample consistency ratio.
Calibration of the significance threshold is a /todos task, not a default.

---

## §11 C6 — Counterparty / Key-API SPOF + Dead-Man's Switch

**C-C6:** The desk must not depend on a single exchange or data provider as a
single point of failure.

- Per-venue exposure caps survivable to total single-venue failure (D-RT3 + FTX-class sizing).
- Each tool in the information layer (market data, news, macro) must have a fallback
  provider declared in configuration. Tool-level, not agent-level.
- Dead-man's-switch: if no valid market data heartbeat within a configurable window,
  the autonomy level auto-drops to `PAPER_ONLY` until the operator manually restores.

**Test gate:** At /redteam, assert that setting the primary market-data tool to error
triggers the fallback provider, and that setting ALL providers to error triggers
auto-drop to `PAPER_ONLY`.

---

## §12 C9 — Own-Account Autonomy + CFTC Reg-166.3 Minimums

**C-C9 (single-operator, own-capital phase):** Even in BOUNDED_AUTONOMOUS mode,
the system must maintain audit logs sufficient for the CFTC Reg-166.3-shaped minimum:
every agent decision, every HITL gate outcome, every execution, every deviation from
stated risk limits. Immutable audit trail via PACT (see D4 / scoping.md §D4).

The founder is simultaneously owner, approver, and beneficiary. The audit trail
protects against future regulatory review and enables the fund/RIA path.

---

## §13 C10 — Deep-Memory Beliefs: Evidence-Tagged + Scheduled Audit

**C-C10:** All semantic memory entries in the `KnowledgeGraphMemory` (strategy
library beliefs, regime models, instrument universe facts) MUST be tagged with:

- `source`: citation (paper, filing, live observation, LLM-extracted)
- `extracted_at`: timestamp
- `confidence`: low / medium / high
- `last_audited`: timestamp

Scheduled audit: once per month (or on model version upgrade), the `postmortem` agent
re-examines all deep-memory beliefs with `confidence=high` to check for staleness or
contradicting recent evidence. Stale beliefs are flagged for human review, not
silently retained.

**Test gate:** At /redteam, assert no semantic memory entry lacks a `source` tag.
Assert the scheduled audit fixture fires and produces a non-empty review list when
seeded with a belief older than 30 days.

---

## §14 Out of Scope

- True HFT / market-making (sub-millisecond) — latency incompatible with LLMs.
- LLM fine-tuning (Align framework) — deferred to Phases 5+.
- Multi-operator coordination — substrate deactivated (SINGLE-OPERATOR mode).

---

## §15 Open Items for /todos (not gaps — decisions)

1. **Install `kaizen-agents`** alongside `kailash-kaizen`. Recommended yes; enables
   `Delegate` autonomous tool loop + `GovernedSupervisor` constraint envelopes.
   Without it, hand-rolling the autonomous tool loop is blocked by framework-first.md.
2. **Verify registered node strings** (`PythonCodeExecutorNode`, `ConditionalNode`)
   against the installed `kailash` core registry at /implement — do not assume.
3. **Outcome embargo wrapper** — highest-priority custom memory piece (§6.2).
4. **GT-Score fitness function** — custom, fed to `GeneticOptimizationStrategy` (§10.3).
5. **Backtest engine integration** (NautilusTrader as deterministic node) — largest build item.
6. **RAG package-root import friction** — file upstream bug per zero-tolerance.md Rule 4.
7. **Optimal debate round count** — start with 3; calibrate per asset class based on
   live decision quality metrics. Do not fix in code; expose as config.
8. **Memory embargo period calibration** — defaults in §6.2 are starting points; calibrate
   once live-paper episode data exists.
