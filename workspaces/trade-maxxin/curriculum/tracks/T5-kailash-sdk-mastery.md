# T5: Kailash SDK Mastery — Build the Trading Desk

**Track goal.** By the end of this track you can BUILD every layer of trade-maxxin using the Kailash Python SDK. Not configure — build. You will wire a WorkflowBuilder pipeline, define a DataFlow market-data model, stand up a Kaizen agent, register a Nexus API endpoint with HITL approval, configure a PACT autonomy envelope, and run a kailash-ml signal pipeline. Every module ends in a real piece of trade-maxxin that runs.

**Philosophy.** The fastest learning path is building the actual system. Toy examples are banned. Every hands-on exercise produces a file that lives in `workspaces/trade-maxxin/`.

---

## Prerequisites

**Required knowledge (before starting)**

- Python intermediate: type hints, dataclasses, async/await, decorators, virtual environments
- Markets basics: what a price bar (OHLCV) is, what a trade signal means — T1 or equivalent
- Shell literacy: can run `pip install`, `pytest`, read a traceback

**Required installs (run before Module 1)**

```bash
pip install kailash
pip install kailash-kaizen
pip install kailash-dataflow
pip install kailash-nexus
pip install kailash-pact
pip install kailash-ml
pip install kaizen-agents   # SEPARATE package — not bundled with kailash-kaizen
pip install polars pyportfolioopt   # required by M4 + M5 exercises
```

**Confirm your environment**

```python
import kailash, kailash_kaizen, kailash_dataflow, kailash_nexus, kailash_pact, kailash_ml
print("all imports OK")
```

---

## Fast-Track Path

If you are time-constrained, do M1 + M2 + M3 in order and stop. Those three modules give you the full build loop: orchestration, agents, and data. You can add M4–M6 later without rework.

| Module | Fast-track? | Leverage |
|--------|-------------|---------|
| M1 Core SDK | YES (required) | Highest — everything runs on this |
| M2 Kaizen | YES (required) | Highest — the agent desk |
| M3 DataFlow | YES (required) | Highest — the data spine |
| M4 Kailash ML | PARTIAL (M4a only) | High — signal production |
| M5 Nexus | NO (deep set) | Medium — deployment surface |
| M6 PACT | NO (deep set) | Medium — governance |
| Capstone | After M1–M3 minimum | — |

---

## Module 1 — Core SDK Foundations

**Fast-track: YES | Time: 4–6 h fast / 8–12 h deep**

### Learning Objectives

After this module you can:

- Build a multi-node workflow using `WorkflowBuilder` with string-based node registration
- Execute a workflow with `LocalRuntime` and `AsyncLocalRuntime` using the correct call pattern
- Pass parameters between nodes via the parameter-scoping rules
- Build a cyclic (iterative) workflow for a price-bar loop
- Add OpenTelemetry tracing to a workflow
- Explain WHY `runtime.execute(workflow.build())` and never the reverse

### Core Concepts (the 20%)

**The one pattern you must never forget:**

```python
# ALWAYS — runtime drives the workflow
runtime = LocalRuntime()
results, run_id = runtime.execute(workflow.build())

# NEVER — this will error or silently do the wrong thing
workflow.execute(runtime)  # BLOCKED
```

**String-based nodes only.** All node types are registered as strings. There is no import of node classes at the call site:

```python
workflow.add_node("PythonCodeNode", "fetch_bars", {"code": "..."})
#                  ^type string     ^id string    ^params dict
```

**Parameter scoping.** Output from node `A` reaches node `B` via the connection system, not via shared state. Always map outputs explicitly:

```python
workflow.add_connection("fetch_bars", "result", "normalize", "data")
```

**Cyclic workflows.** For iterative processing (e.g. a bar-by-bar loop), use `add_connection` with a `cycle=True` flag and a convergence condition. The runtime handles the loop — you do not write a Python loop.

**Async runtime.** For I/O-bound or concurrent workflows (e.g. fetching from multiple exchanges):

```python
runtime = AsyncLocalRuntime()
results, run_id = await runtime.execute_workflow_async(workflow.build(), inputs={})
```

**MCP integration.** Core SDK ships MCP server/client nodes. Use them when you need to expose a workflow as an MCP tool — do not write custom MCP code.

**OpenTelemetry.** Core SDK has native OTEL support. Pass an OTEL exporter config to the runtime — no custom instrumentation code.

### Primary Readings

**KB files (read in order):**

1. `.claude/skills/01-core-sdk/runtime-execution.md` — the runtime pattern, LocalRuntime vs AsyncLocalRuntime, the `workflow.build()` contract
2. `.claude/skills/01-core-sdk/core-workflow-dag.md` — WorkflowBuilder, node registration, connections, DAG vs cyclic
3. `.claude/skills/01-core-sdk/node-patterns-common.md` — the most-used built-in node types and their parameter shapes
4. `.claude/skills/01-core-sdk/param-passing-quick.md` — parameter scoping, connection mapping, input/output shapes
5. `.claude/skills/01-core-sdk/parameter-scoping.md` — deep dive on scoping rules when you hit ambiguity
6. `.claude/skills/01-core-sdk/cycle-workflows-basics.md` — iterative workflows, convergence conditions
7. `.claude/skills/01-core-sdk/async-workflow-patterns.md` — AsyncLocalRuntime, concurrent fan-out
8. `.claude/skills/01-core-sdk/mcp-integration-guide.md` — MCP node types, exposing workflows as tools
9. `.claude/skills/01-core-sdk/otel-tracing.md` — OpenTelemetry integration
10. `.claude/skills/01-core-sdk/kailash-imports.md` — correct import paths (avoid phantom imports)

**External resources:**

1. Kailash Python SDK README — github.com/terrene-foundation/kailash (auth required) — the authoritative node-type registry
2. OpenTelemetry Python docs — opentelemetry.io/docs/languages/python — for OTEL collector setup
3. Python `asyncio` docs — docs.python.org/3/library/asyncio.html — prerequisite for AsyncLocalRuntime

### Hands-On Build Exercise

**Build: `workspaces/trade-maxxin/core-sdk/pipeline_hello.py`**

A three-node linear workflow that represents the first stage of trade-maxxin's data ingestion pipeline:

1. `fetch_bars` node — a `PythonCodeNode` that produces a hardcoded list of 5 OHLCV bars for BTC/USDT (dict format: `{"symbol": "BTC/USDT", "bars": [...]}`)
2. `validate_bars` node — a `PythonCodeNode` that checks each bar has the required keys (`open`, `high`, `low`, `close`, `volume`, `timestamp`) and raises `ValueError` on malformed input
3. `log_summary` node — a `PythonCodeNode` that prints bar count, symbol, and date range to stdout

Connect them in sequence. Execute with `LocalRuntime`. Assert that `results["log_summary"]` contains the expected output.

Then extend it: wrap the same workflow in `AsyncLocalRuntime` and call `execute_workflow_async`. Verify both paths produce identical results.

**Acceptance test:** `pytest workspaces/trade-maxxin/core-sdk/test_pipeline_hello.py` passes.

### Mastery Check

Answer these without looking at the readings:

1. Write the two-line snippet that correctly executes any Kailash workflow. Why is the reversed form wrong?
2. You have two nodes, `A` and `B`. Node A outputs `{"price": 100.0}`. Write the `add_connection` call that makes `price` available to node B as its `input_price` parameter.
3. What is the difference between `LocalRuntime` and `AsyncLocalRuntime`? When would you use each in trade-maxxin?
4. You want to process price bars one at a time in a loop until a signal fires. Which workflow pattern handles this? Name the key method you add.
5. A colleague writes `workflow.execute(runtime)`. What happens and why is it wrong?

---

## Module 2 — Kaizen: The Agent Desk

**Fast-track: YES | Time: 6–8 h fast / 12–18 h deep**

### Learning Objectives

After this module you can:

- Define a Kaizen agent using `BaseAgent` + `Signature` + `InputField` / `OutputField`
- Wire an `LLMAgentNode` into a workflow (NOT `"KaizenAgent"` — that node does not exist)
- Implement human-in-the-loop approval using `HumanInLoopStrategy` and `ask_user_question`
- Connect agents in agent-to-agent (A2A) patterns using `A2AAgentNode` and `A2ACoordinatorNode`
- Use `SharedMemoryPool` for session memory across agent invocations
- Apply the LLM-first principle: LLM reasons, tools are dumb data endpoints, no if/else routing in agent decision paths

### Core Concepts (the 20%)

**The LLM-first principle (ABSOLUTE rule).** The LLM does ALL reasoning. Tools do NOT filter, classify, or route. No if/else in agent decision paths:

```python
# CORRECT — LLM reasons, tool just fetches
class FetchPriceTool:
    def execute(self, symbol: str) -> dict:
        return {"price": self.db.get_latest_price(symbol)}  # dumb fetch, no logic

# WRONG — tool is doing reasoning
class FetchPriceTool:
    def execute(self, symbol: str) -> dict:
        if symbol.endswith("USDT"):  # BLOCKED — routing in tool
            return ...
```

**Agent definition.** Always use `BaseAgent` + `Signature`:

```python
from kailash_kaizen import BaseAgent, Signature, InputField, OutputField

class MacroAnalystAgent(BaseAgent):
    signature = Signature(
        inputs=[InputField(name="market_summary", type=str)],
        outputs=[OutputField(name="regime", type=str),
                 OutputField(name="rationale", type=str)]
    )
```

**Node type for agents.** In a workflow, agents are wired via `LLMAgentNode` or `IterativeLLMAgentNode`. The string `"KaizenAgent"` does NOT exist as a registered node type — using it will raise a runtime error:

```python
# CORRECT
workflow.add_node("LLMAgentNode", "macro_analyst", {"agent_class": MacroAnalystAgent})

# WRONG — "KaizenAgent" does not exist
workflow.add_node("KaizenAgent", "macro_analyst", {...})  # WILL ERROR
```

**HITL (Human-in-the-loop).** Use `HumanInLoopStrategy`, not a phantom `NexusHITLGate`:

```python
from kailash_kaizen import HumanInLoopStrategy

strategy = HumanInLoopStrategy(
    question_template="Approve trade: {proposal}?",
    timeout_seconds=300
)
agent = MacroAnalystAgent(hitl_strategy=strategy)
```

**Memory tiers.** `SharedMemoryPool` gives agents session memory (working memory across tool calls within a session). For longer-horizon memory, wire a DataFlow-backed store.

**A2A patterns.** Multi-agent coordination uses `A2AAgentNode` (a single agent that can send tasks to other agents) and `A2ACoordinatorNode` (the orchestrating hub). The `kaizen-agents` package (separate install) adds `Delegate`, `Pipeline`, and `GovernedSupervisor` for higher-level orchestration.

### Primary Readings

**KB files (read in order):**

1. `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — verified API surface for kailash-kaizen 2.3.0; critical phantom-node list; HITL patterns
2. `.claude/skills/04-kaizen/kaizen-baseagent-quick.md` — `BaseAgent`, `Signature`, `InputField`, `OutputField` quickstart
3. `.claude/skills/04-kaizen/kaizen-agent-patterns.md` — common agent patterns for trade-maxxin
4. `.claude/skills/04-kaizen/kaizen-agent-execution.md` — `LLMAgentNode`, `IterativeLLMAgentNode`, execution lifecycle
5. `.claude/skills/04-kaizen/kaizen-a2a-protocol.md` — `A2AAgentNode`, `A2ACoordinatorNode`, multi-agent coordination
6. `.claude/skills/04-kaizen/kaizen-agents-governance.md` — `kaizen-agents` package: `Delegate`, `Pipeline`, `GovernedSupervisor`
7. `.claude/skills/04-kaizen/kaizen-advanced-patterns.md` — memory tiers, `SharedMemoryPool`, RAG integration
8. `.claude/skills/04-kaizen/kaizen-agent-reference.md` — full API reference
9. `.claude/rules/agent-reasoning.md` — the LLM-first rule (ABSOLUTE); what counts as reasoning vs tool

**External resources:**

1. Anthropic "Building effective agents" — anthropic.com/research/building-effective-agents — canonical framing of LLM-first agent design
2. ReAct paper (Yao et al., 2022) — arxiv.org/abs/2210.03629 — the reasoning-action loop Kaizen agents implement
3. OpenAI function-calling docs — platform.openai.com/docs/guides/function-calling — useful for understanding tool-call contracts

### Hands-On Build Exercise

**Build: `workspaces/trade-maxxin/agents/macro_analyst.py`**

A macro regime analyst agent for trade-maxxin's information layer:

1. Define `MacroAnalystAgent(BaseAgent)` with:
   - Input: `market_summary: str` (a text summary of current market conditions)
   - Output: `regime: str` (one of: "risk-on", "risk-off", "neutral"), `rationale: str`, `confidence: float`

2. Give it two dumb tools (no reasoning inside tools):
   - `GetVIXLevel` — returns `{"vix": 18.5}` (hardcoded for now; DataFlow-backed in M3)
   - `GetCorrelationMatrix` — returns a hardcoded correlation dict for BTC/ETH/SPX

3. Wire the agent into a workflow using `LLMAgentNode`

4. Add `HumanInLoopStrategy` so the agent asks for human confirmation when `confidence < 0.7`

5. Run the workflow with `LocalRuntime` and a test market summary string

6. Extend: add a second agent `RiskSentimentAgent` and wire it as a downstream `A2AAgentNode` that receives the macro regime and returns a position-sizing multiplier

**Acceptance test:** `pytest workspaces/trade-maxxin/agents/test_macro_analyst.py` passes, including a test that the HITL gate fires when confidence is 0.6.

### Mastery Check

Answer without looking:

1. What node type string do you use to put a Kaizen agent in a workflow? Name one that does NOT exist but sounds plausible.
2. The LLM-first rule says tools are "dumb data endpoints." Give a concrete example of what a tool MUST NOT do in a trade-maxxin agent.
3. Write the `BaseAgent` + `Signature` definition for an agent that takes a `signal_strength: float` and outputs `position_size: float` and `stop_loss: float`.
4. When does `HumanInLoopStrategy` fire? How does the agent behave while waiting for a human response?
5. What package (not `kailash-kaizen`) do you install to get `Delegate`, `Pipeline`, and `GovernedSupervisor`?

---

## Module 3 — DataFlow: The Data Spine

**Fast-track: YES | Time: 4–6 h fast / 10–14 h deep**

### Learning Objectives

After this module you can:

- Define a DataFlow model using the `@db.model` decorator
- Use the 11 generated node types (`{Model}CreateNode`, `{Model}GetNode`, etc.) to build CRUD workflows
- Write point-in-time safe queries that prevent look-ahead bias in backtesting
- Implement multi-tenancy isolation for a multi-strategy setup
- Use `bulk_create` for high-throughput OHLCV ingestion
- Know which DataFlow 1.2.0 features are VERIFIED vs which are documented in skills but absent in the installed version

### Core Concepts (the 20%)

**The `@db.model` pattern.** This is how you define your market-data schema:

```python
from kailash_dataflow import DataFlow

db = DataFlow()

@db.model
class OHLCVBar:
    symbol: str
    timestamp: datetime
    open: float
    high: float
    low: float
    close: float
    volume: float
    tenant_id: str   # multi-tenancy field — ALWAYS include
```

**11 generated nodes.** Every `@db.model` class automatically creates 11 workflow node types:
`OHLCVBarCreateNode`, `OHLCVBarGetNode`, `OHLCVBarListNode`, `OHLCVBarUpdateNode`, `OHLCVBarDeleteNode`, `OHLCVBarBulkCreateNode`, `OHLCVBarBulkDeleteNode`, `OHLCVBarCountNode`, `OHLCVBarExistsNode`, `OHLCVBarFilterNode`, `OHLCVBarAggregateNode`

**Point-in-time discipline.** Every query that feeds a backtest MUST supply an `as_of` timestamp. This is the central leakage-prevention mechanism — it ensures you never see data that would not have been available at the moment of a historical decision:

```python
workflow.add_node("OHLCVBarListNode", "fetch_bars", {
    "symbol": "BTC/USDT",
    "as_of": "2024-01-15T09:30:00Z",  # only bars available at this time
    "tenant_id": "strategy-momentum-01"
})
```

**CRITICAL: `Nexus(auto_discovery=False)`.** If you ever combine DataFlow with Nexus (you will in M5), you MUST pass `auto_discovery=False` to the Nexus constructor. Without it, Nexus auto-discovers DataFlow routes and creates conflicts:

```python
app = Nexus(auto_discovery=False)  # MANDATORY when DataFlow is present
```

**Version-skew awareness.** DataFlow 1.2.0 (installed) has a verified surface. The skills docs describe features from a different release line. Features that are **absent in 1.2.0**: Data Fabric Engine (`db.source()`), Derived Models, Retention engine, EventBus, Provenance. Do not write code that uses these — they will not import.

Features that are **present in 1.2.0**: `@db.model`, all 11 generated nodes, Express CRUD, `bulk_create`, `bulk_delete`, multi-tenancy, transactions, schema discovery.

### Primary Readings

**KB files (read in order):**

1. `workspaces/trade-maxxin/01-analysis/02-framework-mapping/03-dataflow-data-platform.md` — VERIFIED vs SKILL-DOC surface for DataFlow 1.2.0; version-skew findings; evidence posture system
2. `.claude/skills/02-dataflow/dataflow-crud-operations.md` — `@db.model`, generated nodes, CRUD workflow patterns
3. `.claude/skills/02-dataflow/dataflow-bulk-operations.md` — `bulk_create`, `bulk_delete`, high-throughput ingestion
4. `.claude/skills/02-dataflow/dataflow-compliance.md` — multi-tenancy, `tenant_id` discipline, isolation patterns
5. `.claude/skills/02-dataflow/dataflow-connection-config.md` — connection setup, dialect support
6. `.claude/skills/02-dataflow/dataflow-aggregation.md` — aggregate queries, time-series patterns
7. `.claude/skills/02-dataflow/dataflow-async-lifecycle.md` — async DataFlow operations
8. `.claude/skills/02-dataflow/dataflow-advanced-patterns.md` — transactions, schema discovery

**External resources:**

1. SQLAlchemy Core docs — docs.sqlalchemy.org/en/20/core/ — DataFlow uses SQLAlchemy under the hood; useful when debugging connection issues
2. TimescaleDB concepts — docs.timescale.com/getting-started/ — recommended backing store for OHLCV time-series
3. PostgreSQL `tsrange` docs — postgresql.org/docs/current/rangetypes.html — for point-in-time range queries

### Hands-On Build Exercise

**Build: `workspaces/trade-maxxin/data/market_data_store.py`**

The OHLCV market data store — trade-maxxin's data spine:

1. Define two models using `@db.model`:
   - `OHLCVBar` — fields: `symbol`, `timestamp`, `open`, `high`, `low`, `close`, `volume`, `tenant_id`
   - `SignalRecord` — fields: `symbol`, `timestamp`, `signal_name`, `signal_value: float`, `strategy_id`, `tenant_id`

2. Build a `DataIngestionWorkflow` that:
   - Accepts a list of raw bar dicts as input
   - Validates each bar (required fields check)
   - Uses `OHLCVBarBulkCreateNode` to insert them in one operation
   - Returns the count of inserted bars

3. Build a `PointInTimeQueryWorkflow` that:
   - Accepts `symbol`, `as_of: str`, `lookback_days: int`, `tenant_id`
   - Uses `OHLCVBarListNode` with the `as_of` filter
   - Returns bars sorted ascending by timestamp

4. Write a test that verifies point-in-time isolation: insert bars for 2024-01-01 through 2024-01-31, then query with `as_of="2024-01-15"` and assert no bars after 2024-01-15 appear in the result.

**Acceptance test:** `pytest workspaces/trade-maxxin/data/test_market_data_store.py` passes, including the point-in-time isolation test.

### Mastery Check

Answer without looking:

1. You define `@db.model class Trade`. Name three of the eleven node types that DataFlow automatically generates for it.
2. What is `as_of` and why is it the central leakage-prevention mechanism for backtesting?
3. You need to ingest 10,000 OHLCV bars in one operation. Which generated node do you use?
4. You combine DataFlow and Nexus in the same application. What one parameter MUST you pass to the Nexus constructor, and what happens if you forget it?
5. A colleague reads the DataFlow skills doc and wants to use `db.source()` to build a Data Fabric Engine. What do you tell them about DataFlow 1.2.0?

---

## Module 4 — Kailash ML: Classical Quant Signals

**Fast-track: PARTIAL (complete M4a; M4b is deep-set) | Time: 6–8 h fast (M4a) / 12–16 h deep (M4a + M4b)**

### Learning Objectives

After this module you can:

- Build a `FeatureStore` backed by a `ConnectionManager` (polars-native, leakage-safe)
- Define and run a `TrainingPipeline` using allowlisted estimators (sklearn, lightgbm, xgboost)
- Register and retrieve models via `ModelRegistry`
- Run drift detection with `DriftMonitor`
- Track experiments with `ExperimentTracker`
- Serve predictions via `InferenceServer`
- Wrap a non-native portfolio optimizer (`PyPortfolioOpt`) as a desk node for HRP/Kelly (the gap in kailash-ml v1)

### Core Concepts (the 20%)

**FeatureStore is polars-native.** All feature engineering in kailash-ml uses Polars DataFrames, not pandas. Conversions (when unavoidable) go through `interop.py`:

```python
from kailash_ml import FeatureStore
from kailash_ml.interop import polars_to_pandas  # only when downstream lib requires pandas
```

**Point-in-time discipline in FeatureStore.** The `ConnectionManager` design is the backtest look-ahead defense. When you build features for a historical point in time, the FeatureStore's ConnectionManager ensures only data available at that time is used. This is the ML-layer analogue of DataFlow's `as_of`.

**Allowlisted estimators.** kailash-ml integrates: `sklearn`, `lightgbm`, `xgboost`, `catboost`, `torch`, `lightning`. Do NOT write custom training loops or custom feature stores — use the framework.

**Portfolio optimization gap (v1 design decision).** kailash-ml does not ship an HRP (Hierarchical Risk Parity), Black-Litterman, or Kelly criterion optimizer as a built-in engine. For v1 of trade-maxxin, wrap `PyPortfolioOpt` as a standalone desk node:

```python
# CORRECT v1 pattern — wrap external lib as a node
class HRPOptimizerNode:
    def execute(self, returns_matrix: dict) -> dict:
        from pypfopt import HRPOpt
        opt = HRPOpt(returns=pd.DataFrame(returns_matrix))
        return {"weights": opt.optimize()}
```

Do not write `"HRPOptimizationNode"` as a workflow node string — that node type does not exist in kailash-ml.

**HMM/changepoint regime detection gap.** kailash-ml does not ship HMM or changepoint detection. For M4b (deep-set), use `hmmlearn` or `ruptures` wrapped as desk nodes, same pattern as above.

### Primary Readings

**M4a — fast-track readings:**

1. `workspaces/trade-maxxin/01-analysis/02-framework-mapping/02-ml-quant-layer.md` — documented kailash-ml API, gaps, portfolio optimization gap, HMM gap; evidence posture (`[DOCUMENTED]` vs `[VERIFIED]`)
2. `.claude/skills/34-kailash-ml/ml-feature-pipelines.md` — FeatureStore, ConnectionManager, polars-native feature engineering
3. `.claude/skills/34-kailash-ml/ml-training-pipeline.md` — `TrainingPipeline`, allowlisted estimators, cross-validation
4. `.claude/skills/34-kailash-ml/ml-model-registry.md` — `ModelRegistry`, versioning, retrieval
5. `.claude/skills/34-kailash-ml/ml-inference-server.md` — `InferenceServer`, prediction serving

**M4b — deep-set readings:**

6. `.claude/skills/34-kailash-ml/ml-drift-monitoring.md` — `DriftMonitor`, feature drift, concept drift
7. `.claude/skills/34-kailash-ml/SKILL.md` — overview, m1-release-wave context, what shipped vs what is planned
8. `.claude/skills/34-kailash-ml/ml-agent-guardrails.md` — connecting ML inference to the Kaizen agent desk

**External resources:**

1. PyPortfolioOpt docs — pyportfolioopt.readthedocs.io — HRP, Black-Litterman, Kelly; needed for the portfolio optimization gap
2. Polars user guide — docs.pola.rs — essential for M4a; kailash-ml is polars-native throughout
3. LightGBM docs — lightgbm.readthedocs.io — the recommended estimator for tabular signal models in trade-maxxin

### Hands-On Build Exercise

**M4a Build: `workspaces/trade-maxxin/ml/momentum_signal.py`**

A momentum signal pipeline for trade-maxxin's classical AI layer:

1. Build a `MomentumFeatureStore` using `FeatureStore` + `ConnectionManager` that computes:
   - `returns_5d` — 5-day log return
   - `returns_20d` — 20-day log return
   - `volume_ratio` — current volume / 20-day average volume
   - `rsi_14` — 14-period RSI
   All features are computed in Polars; `as_of` is passed through to the ConnectionManager.

2. Define a `MomentumSignalPipeline` using `TrainingPipeline` with a `LightGBMClassifier` target:
   - Target: `signal = 1 if next_5d_return > 0 else 0`
   - Features: the four above
   - Cross-validation: time-series split (no future data leakage)

3. Register the trained model in `ModelRegistry` with version tag `"v1.0-btc-usdt"`

4. Build an inference node that loads the model from `ModelRegistry` and returns `{"signal": 1, "probability": 0.73}`

**M4b Build (deep-set): `workspaces/trade-maxxin/ml/hrp_optimizer.py`**

Wrap `PyPortfolioOpt`'s HRP optimizer as a trade-maxxin desk node and wire it into a workflow that:
- Accepts a `returns_matrix` (dict of symbol → list of daily returns)
- Returns `{"weights": {"BTC": 0.4, "ETH": 0.3, "SPX": 0.3}, "method": "HRP"}`

**Acceptance test:** `pytest workspaces/trade-maxxin/ml/test_momentum_signal.py` passes with a time-series split and no data leakage assertion.

### Mastery Check

Answer without looking:

1. kailash-ml is polars-native. What does this mean for your feature engineering code? When (and only when) do you convert to pandas?
2. Explain how the `ConnectionManager` in `FeatureStore` prevents look-ahead bias.
3. Name three allowlisted estimators in kailash-ml. Name two that are NOT built-in engines (gaps you must wrap externally).
4. You want to use HRP portfolio optimization in trade-maxxin v1. Which kailash-ml node type do you use? (Trick question — answer carefully.)
5. You trained a momentum model last week. Today's market data distribution looks different. Which kailash-ml component alerts you to this?

---

## Module 5 — Nexus: The API and Approval Channel

**Fast-track: NO | Time: 8–10 h fast / 16–20 h deep**

### Learning Objectives

After this module you can:

- Register a handler with `@app.handler(...)` that serves on API, CLI, and MCP simultaneously from one registration
- Build a WebSocket endpoint for live P&L streaming
- Configure `NexusAuthPlugin` for JWT-based authentication
- Build a trade-proposal approval gateway (the "discuss with me" HITL channel)
- Deploy Nexus alongside DataFlow with `auto_discovery=False`
- Explain the multi-channel architecture: one handler, three surfaces

### Core Concepts (the 20%)

**One registration, three channels.** This is the core Nexus proposition. One `@app.handler(...)` call makes your endpoint available as:
- A REST API endpoint
- A CLI command (via `kailash nexus serve`)
- An MCP tool (for LLM agents to call)

```python
from kailash_nexus import Nexus

app = Nexus(auto_discovery=False)  # MANDATORY when DataFlow present

@app.handler("trade.propose", input_schema=TradeProposalSchema)
async def handle_trade_proposal(proposal: TradeProposalSchema) -> dict:
    return {"status": "pending_approval", "proposal_id": proposal.id}
```

**WebSocket for live streaming.** Use `WebSocketTransport` for the live P&L dashboard. Do not write a custom WebSocket server:

```python
from kailash_nexus import WebSocketTransport

app.register_transport(WebSocketTransport(path="/ws/pnl"))
```

**Authentication progression.** Start with `NexusAuthPlugin` basic JWT. Trade-maxxin's auth ladder:
1. v1: JWT with `NexusAuthPlugin` (ship it)
2. v2: SaaS multi-tenant auth (add later)
3. v3: Enterprise SSO (when needed)

**Session management.** For multi-turn "discuss with me" conversations:

```python
session = await app.create_session(user_id="trader-01", context={})
```

**HITL via Kaizen, not via Nexus.** Trade-maxxin's HITL approval is handled by `HumanInLoopStrategy` in the Kaizen agent (M2). Nexus is the transport that delivers the question to the human and routes the answer back. There is no `NexusHITLGate` node — that does not exist.

### Primary Readings

**KB files (read in order):**

1. `workspaces/trade-maxxin/01-analysis/02-framework-mapping/04-nexus-api-ux.md` — Nexus component table, `auto_discovery=False` rationale, multi-channel architecture, HITL approval loop design
2. `.claude/skills/03-nexus/nexus-architecture.md` — multi-channel architecture, handler registration lifecycle
3. `.claude/skills/03-nexus/nexus-essential-patterns.md` — `@app.handler`, response shapes, error handling
4. `.claude/skills/03-nexus/nexus-api-patterns.md` — REST API patterns, input/output schemas
5. `.claude/skills/03-nexus/nexus-auth-plugin.md` — `NexusAuthPlugin`, JWT configuration, session management
6. `.claude/skills/03-nexus/nexus-dataflow-integration.md` — combining Nexus + DataFlow; `auto_discovery=False` mechanics
7. `.claude/skills/03-nexus/nexus-handler-support.md` — WebSocket, webhook, streaming transports
8. `.claude/skills/03-nexus/nexus-agent-reference.md` — MCP tool exposure, agent-accessible endpoints
9. `.claude/skills/03-nexus/nexus-enterprise-features.md` — multi-tenant, rate limiting, CORS

**External resources:**

1. FastAPI docs — fastapi.tiangolo.com — useful comparison; Nexus replaces FastAPI for trade-maxxin (do not use FastAPI directly, but the docs explain REST concepts)
2. JWT.io introduction — jwt.io/introduction — JWT concepts for `NexusAuthPlugin` configuration
3. WebSocket RFC 6455 — tools.ietf.org/html/rfc6455 — for understanding `WebSocketTransport` behavior under the hood

### Hands-On Build Exercise

**Build: `workspaces/trade-maxxin/api/trade_approval_api.py`**

The trade proposal approval gateway — the "discuss with me" HITL channel:

1. Initialize Nexus with `auto_discovery=False` and `NexusAuthPlugin` JWT auth

2. Register these handlers:
   - `trade.propose` — accepts a `TradeProposal` (symbol, direction, size, rationale) and stores it in DataFlow (`SignalRecord` from M3), returns `proposal_id`
   - `trade.approve` — accepts `proposal_id` + `approved: bool` + `trader_note: str`; updates the record status; triggers the Kaizen agent's HITL callback
   - `trade.list_pending` — returns all proposals with status "pending_approval" for the requesting `tenant_id`

3. Add a WebSocket handler at `/ws/pnl` that streams mock P&L updates every 5 seconds (hardcoded for now; live DataFlow feed in the capstone)

4. Test the approval flow end-to-end: POST a proposal, GET pending list, POST an approval, verify status update

**Acceptance test:** `pytest workspaces/trade-maxxin/api/test_trade_approval_api.py` passes, including the WebSocket connection test.

### Mastery Check

Answer without looking:

1. Write the minimal Nexus initialization for a trade-maxxin app that also uses DataFlow.
2. The `@app.handler(...)` decorator creates one handler. On how many surfaces is it available? Name them.
3. Where does HITL approval logic live in trade-maxxin — in Nexus, or in Kaizen? Explain the division.
4. A colleague wants to add a live P&L dashboard. Which Nexus transport do they use?
5. You forget `auto_discovery=False` when using DataFlow + Nexus. What breaks and why?

---

## Module 6 — PACT: Governance and the Autonomy Ladder

**Fast-track: NO | Time: 6–8 h fast / 12–16 h deep**

### Learning Objectives

After this module you can:

- Configure PACT governance envelopes for a graduated-autonomy trading desk
- Define the four-rung autonomy ladder for trade-maxxin: paper → HITL → bounded → full
- Implement RBAC for strategy operators vs risk officers vs system admins
- Generate an immutable audit trail for every trade decision (required for regulatory compliance)
- Integrate PACT with Kaizen agents so autonomy level controls agent decision scope

### Core Concepts (the 20%)

**The autonomy ladder.** trade-maxxin's core safety mechanism. Four rungs:

| Rung | Name | Agent authority | Human gate |
|------|------|----------------|------------|
| 1 | Paper | Can propose; never executes | Human executes every trade |
| 2 | HITL | Can propose + request approval | Human approves each trade |
| 3 | Bounded | Executes within pre-approved envelope (size, drawdown limits) | Human reviews ex-post |
| 4 | Full | Executes within strategy envelope; no pre-approval | Human monitors only |

PACT governs which rung each strategy operates at and enforces the boundaries structurally.

**Governance envelopes.** An envelope defines the operating boundary for a strategy:

```python
from kailash_pact import GovernanceEnvelope

momentum_envelope = GovernanceEnvelope(
    strategy_id="momentum-01",
    autonomy_rung=2,  # HITL
    max_position_size_usd=10_000,
    max_daily_drawdown_pct=2.0,
    allowed_symbols=["BTC/USDT", "ETH/USDT"],
    tenant_id="strategy-momentum-01"
)
```

**RBAC roles for trade-maxxin:**
- `strategy_operator` — can view signals, view pending approvals, approve at rung 2
- `risk_officer` — can view all strategies, override envelope limits, escalate rung
- `system_admin` — can modify envelopes, change autonomy rungs, manage users

**Audit trail.** Every trade decision — proposal, approval, rejection, execution — must produce an immutable PACT audit record. This is the regulatory compliance layer.

**Auth split.** Remember: Nexus owns authentication (JWT sessions). PACT owns authorization (who can approve what, which rung a strategy is at). Do not blur these.

### Primary Readings

**KB files (read in order):**

1. `.claude/skills/29-pact/pact-quickstart.md` — GovernanceEnvelope, basic RBAC, first audit record
2. `.claude/skills/29-pact/pact-envelopes.md` — envelope structure, rung configuration, limit types
3. `.claude/skills/29-pact/pact-governance-engine.md` — the engine that enforces envelope boundaries at runtime
4. `.claude/skills/29-pact/pact-access-enforcement.md` — RBAC enforcement, role definitions, access checks
5. `.claude/skills/29-pact/pact-governed-agents.md` — wiring PACT to Kaizen agents; `GovernedSupervisor` integration
6. `.claude/skills/29-pact/pact-enforcement-modes.md` — paper / HITL / bounded / full enforcement mechanics
7. `.claude/skills/29-pact/pact-kaizen-integration.md` — PACT + Kaizen integration patterns
8. `.claude/skills/29-pact/pact-mcp-governance.md` — governance for MCP-exposed agents

**External resources:**

1. OWASP RBAC cheat sheet — cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet — RBAC design principles
2. UK FCA Algorithmic Trading guidelines — fca.org.uk/firms/algorithmic-trading — regulatory context for autonomy rungs in a trading system
3. EU MiFID II — esma.europa.eu/trading/algorithmic-and-high-frequency-trading — audit trail requirements relevant to the PACT audit layer

### Hands-On Build Exercise

**Build: `workspaces/trade-maxxin/governance/autonomy_config.py`**

The autonomy ladder configuration for trade-maxxin v1:

1. Define `GovernanceEnvelope` instances for two strategies:
   - `momentum-01`: rung 2 (HITL), max position $10k, max daily drawdown 2%, symbols: BTC/USDT + ETH/USDT
   - `mean-reversion-01`: rung 1 (paper only), max position $5k, symbols: BTC/USDT

2. Define PACT RBAC roles: `strategy_operator`, `risk_officer`, `system_admin`

3. Wire the `momentum-01` envelope to the `MacroAnalystAgent` from M2 so the agent's approval requests are gated by the envelope's autonomy rung

4. Generate an audit record for a simulated trade event: proposal created → HITL approval requested → approved → executed

5. Assert that attempting to execute a trade that exceeds `max_position_size_usd` is blocked by the envelope at runtime (not by application code)

**Acceptance test:** `pytest workspaces/trade-maxxin/governance/test_autonomy_config.py` passes, including the envelope enforcement test.

### Mastery Check

Answer without looking:

1. Name the four rungs of trade-maxxin's autonomy ladder. What does "bounded" mean in this context?
2. In trade-maxxin, which framework owns authentication (JWT, sessions)? Which owns authorization (who can approve a trade)?
3. A strategy on rung 1 tries to execute a trade directly. What does PACT do?
4. Why does every trade decision need an immutable PACT audit record? Name one regulatory regime that requires it.
5. A risk officer wants to escalate `momentum-01` from rung 2 to rung 3. Where does this change live — in application code, or in a PACT envelope configuration?

---

## Capstone — Full Desk Integration

**Time: 8–12 h | Prerequisites: M1 + M2 + M3 minimum; M4–M6 recommended**

**Build: `workspaces/trade-maxxin/desk/integrated_desk.py`**

Wire all completed modules into a running trade-maxxin desk. The capstone is not a new system — it is the integration of everything you built:

### What you integrate

1. **Core SDK (M1)** — the WorkflowBuilder orchestration layer ties everything together. Every cross-component data flow moves through workflows.

2. **DataFlow market store (M3)** — replace the hardcoded data in M1 and M2 exercises with live reads from your `OHLCVBar` model. The `MacroAnalystAgent`'s tools now call DataFlow nodes instead of returning hardcoded values.

3. **Kaizen agent desk (M2)** — `MacroAnalystAgent` + `RiskSentimentAgent` running in A2A coordination. The macro analyst reads from DataFlow; the risk agent receives the macro regime and generates a position multiplier.

4. **Momentum signal (M4, if completed)** — the `MomentumSignalPipeline` feeds its signal output into the agent desk as a third input. The LLM agent reasons over both the macro regime AND the classical signal; the classical signal does NOT make routing decisions.

5. **Trade proposal approval via Nexus (M5, if completed)** — when the agent desk produces a trade proposal, it routes through the Nexus `trade.propose` handler. The HITL approval channel is the WebSocket endpoint you built.

6. **PACT governance (M6, if completed)** — the `momentum-01` envelope governs the agent desk. Proposals that exceed envelope limits are blocked before reaching the Nexus handler.

### The integration test

Write `workspaces/trade-maxxin/desk/test_integrated_desk.py` with this scenario:

1. Insert 30 days of BTC/USDT OHLCV bars into DataFlow
2. Run the agent desk workflow: macro analyst reads bars → produces regime "risk-on" with confidence 0.8
3. Momentum signal (M4) returns `signal=1, probability=0.73`
4. Agent desk produces trade proposal: BUY BTC/USDT, size $8,000
5. Nexus receives the proposal (M5), stores it, returns `proposal_id`
6. PACT envelope (M6) validates: $8,000 < $10,000 limit → passes
7. Approve via Nexus `trade.approve` handler
8. Assert audit record exists in PACT

If M4–M6 are not complete, the scenario ends at step 3 with the proposal printed to stdout — that is an acceptable capstone for the fast-track path.

**Acceptance test:** `pytest workspaces/trade-maxxin/desk/test_integrated_desk.py -v` passes at whatever depth you have built.

---

## Module Leverage Rankings

Ranked by impact on trade-maxxin build velocity:

1. **M1 Core SDK** — everything runs on this; cannot build anything without it
2. **M2 Kaizen** — the information and strategy layer; the desk's intelligence
3. **M3 DataFlow** — the data spine; without it, agents use hardcoded data
4. **M4 Kailash ML** — classical signal layer; adds quantitative rigor to agent reasoning
5. **M5 Nexus** — production deployment surface; needed for real human interaction
6. **M6 PACT** — compliance and safety; essential for live trading, optional for backtesting

---

## Time Budget Summary

| Path | Modules | Total time |
|------|---------|-----------|
| Fast-track minimum | M1 + M2 + M3 + Capstone | 22–32 hours (4–6 days part-time) |
| Standard | M1–M4 + Capstone | 36–50 hours (1–2 weeks part-time) |
| Deep set (full track) | M1–M6 + Capstone | 55–80 hours (2–3 weeks part-time) |

Part-time assumes ~4 focused hours per day. Full-time (8 h/day) cuts these in half.

---

## Common Failure Modes

Read these before you start. They will save you hours of debugging.

| Mistake | Symptom | Fix |
|---------|---------|-----|
| `workflow.execute(runtime)` | AttributeError or silent no-op | Reverse it: `runtime.execute(workflow.build())` |
| `"KaizenAgent"` node string | Runtime KeyError or NodeNotFound | Use `"LLMAgentNode"` |
| `"HRPOptimizationNode"` string | Runtime KeyError | That node does not exist; wrap PyPortfolioOpt manually |
| Nexus + DataFlow without `auto_discovery=False` | Route conflicts, 500 errors | Always: `Nexus(auto_discovery=False)` |
| `db.source()` on DataFlow 1.2.0 | ImportError or AttributeError | Fabric Engine not in 1.2.0; check `03-dataflow-data-platform.md` |
| Reasoning in a tool method | Wrong results, LLM reasoning bypassed | Move routing logic out of tools; tools are dumb data endpoints |
| `kaizen-agents` not installed | ImportError on `Delegate`, `Pipeline` | `pip install kaizen-agents` (separate package) |
| Pandas in kailash-ml features | TypeError or silent wrong results | Use Polars; convert only via `interop.py` when strictly necessary |
