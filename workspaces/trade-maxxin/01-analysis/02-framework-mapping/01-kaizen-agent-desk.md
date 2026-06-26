# Framework Mapping: Kaizen Agent Desk

**Domain:** kaizen-agent-desk
**Date:** 2026-06-25
**Maps:** The LLM-agent trading desk (research 09 + 12) onto Kaizen + Core SDK.
**Substrate verified against:** `kailash-kaizen 2.3.0` + `kailash` core (both installed and
import-probed this session). Every API in this document is tagged with its verification status:
**[INSTALLED]** = importable in this environment now; **[PKG: kaizen-agents]** = real,
pip-installable (`kaizen-agents` 0.9.11 on the index), NOT installed here, ships the high-level
`Delegate`/`Pipeline`/`GovernedSupervisor` surface; **[PHANTOM]** = cited in research but resolves
against NO installed surface — flagged so we do not build against it.

---

## 0. Why this verification matters (and what the research files got wrong)

Research file 09 (§4.2) and 12 (§7.1) cite a `Pipeline.debate()` / `Pipeline.consensus()` API
imported as `from kaizen.orchestration.pipeline import Pipeline`, and a Core SDK string node
`workflow.add_node("KaizenAgent", ...)` plus `NexusHITLGate` / `HITLNode`. I import-probed the
installed tree. Findings, quoted from the live probe:

- `from kaizen.orchestration.pipeline import Pipeline` → `ModuleNotFoundError: No module named
  'kaizen.orchestration'`. **There is no `kaizen.orchestration` package in 2.3.0.**
- `Pipeline` class: `grep -rl "class Pipeline"` over the installed `kaizen/` tree returns **nothing**.
  `Pipeline` lives in the separate **`kaizen-agents`** package (`kaizen_agents.patterns.pipeline`),
  which is **not installed** here.
- `workflow.add_node("KaizenAgent", ...)`: there is **no node registered under the string
  `"KaizenAgent"`**. The registered Core-SDK agent nodes (via `@register_node()`) are
  `LLMAgentNode`, `IterativeLLMAgentNode`, `A2AAgentNode`, `A2ACoordinatorNode`,
  `SelfOrganizingAgentNode`, `OrchestrationManagerNode`, `ConvergenceDetectorNode`, the RAG nodes, etc.
- `NexusHITLGate` / `HITLNode`: no such registered node. HITL is delivered differently (§7 below).

This is not a criticism of the research — those files correctly captured the *conceptual* Kaizen
surface from the skill docs. This mapping corrects the *concrete* API citations against the live
package so the architecture team builds against real symbols, per `spec-accuracy.md` MUST-1
(every citation resolves against working code). The corrected surface is, if anything, **richer**:
the installed package exposes the multi-agent machinery as **Core SDK workflow nodes** (A2A,
self-organizing, orchestration), which is a *better* fit for "multi-agent orchestration as Core
SDK workflows" than the high-level `Pipeline` facade would be.

**Practical install decision (a real decision for /todos, not a default):**

I recommend installing **both** `kailash-kaizen` (have it) and **`kaizen-agents`** (the
high-level layer). Rationale: the desk needs both the low-level `BaseAgent`/node surface (for
the custom signature-driven trading agents) AND the high-level `Delegate`/`GovernedSupervisor`
surface (for autonomous research/evolution agents with tool loops + budget governance). The
con: two packages to version-pin and keep compatible. The alternative — `kailash-kaizen` only —
forces us to hand-roll the autonomous tool loop and budget tracking that `Delegate` provides out
of the box, which is exactly the framework-first anti-pattern (`framework-first.md`). Install both.

---

## 1. The governing constraint: LLM-first reasoning (non-negotiable)

The locked AI philosophy ("LLMs do NOT predict prices; LLM agents own the fuzzy/strategic layer,
classical AI owns the numeric/fast layer") maps directly onto Kaizen's own architectural rule
(`agent-reasoning.md`): **the LLM reasons, tools fetch.** This is not a coincidence — it is the
same principle stated from two directions, and it constrains every agent below:

| Locked philosophy says                          | Kaizen `agent-reasoning.md` enforces                          |
| ----------------------------------------------- | ------------------------------------------------------------- |
| LLM reads info, forms thesis, reasons on regime | LLM-first: every decision via `self.run()`, never `if/else`   |
| Classical AI computes signals/sizing/risk       | Tools are dumb data endpoints — no decision logic inside them |
| LLM must NOT emit price predictions             | Signature design excludes price-prediction OutputFields       |

**Concrete enforcement in this desk:** no agent contains keyword routing, regex intent matching,
or dispatch tables in its decision path. Where the research draft showed a Python `HITLGate`
class with `if self.level == Level.PAPER_ONLY:` branches (research 09 §3.8), that is **permitted**
— it is *configuration branching* on a structural enum (`agent-reasoning.md` permitted-exception
#5), not reasoning about input content. But the `SwingThesisAgent` deciding bull-vs-bear, the
`RiskOfficerAgent` assessing risk, the `MetaAllocatorAgent` splitting capital, and the
`PostMortemAgent` classifying failure — all reason exclusively through `self.run()` over rich
signatures. The `failure_type` field in `PostMortemSignature` is an LLM OutputField, never an
`if pnl < 0:` branch.

---

## 2. Specialist trading agents → `BaseAgent` + `Signature` [INSTALLED]

Every desk agent (analyst / thesis / risk / PM / execution-prep / postmortem) is a `BaseAgent`
subclass with a typed `Signature`. Verified surface:

```python
# VERIFIED [INSTALLED]:
from kaizen.core.base_agent import BaseAgent           # imports OK
from kaizen.signatures import Signature, InputField, OutputField  # imports OK
# BaseAgent.run signature (probed): run(self, **inputs) -> Dict[str, Any]
```

The research §4.1 `SwingThesisAgent` pattern is correct against the installed surface — the
signature class, the `@dataclass` config, the `super().__init__(config=config, signature=...)`
call, and the sync `self.run(**inputs)` entry all match. The one correction: drive `model` and
`llm_provider` from `.env`, never hardcoded (`env-models.md`):

```python
import os
from dataclasses import dataclass
from kaizen.core.base_agent import BaseAgent
from kaizen.signatures import Signature, InputField, OutputField

class SwingThesisSignature(Signature):
    event_description: str = InputField(description="Catalyst event to analyze")
    market_context: str  = InputField(description="Current regime + recent price action")
    relevant_news: str   = InputField(description="RAG-retrieved news chunks for the event")
    stance: str          = InputField(description="Bull or Bear — assigned perspective")
    thesis: str          = OutputField(description="Detailed thesis arguing the assigned stance")
    key_evidence: str    = OutputField(description="Top 3-5 supporting evidence items (JSON list)")
    key_risks: str       = OutputField(description="Top 2-3 risks to this thesis (JSON list)")
    conviction: float    = OutputField(description="Conviction 0.0-1.0 (NOT a price target)")
    # ^ Deliberately NO price_target field — the locked philosophy forbids it (research 09 §5.2).

@dataclass
class ThesisAgentConfig:
    llm_provider: str = os.environ["LLM_PROVIDER"]   # from .env, never hardcoded
    model: str        = os.environ["LLM_MODEL"]
    temperature: float = 0.7

class SwingThesisAgent(BaseAgent):
    def __init__(self, config: ThesisAgentConfig, stance: str):
        self.stance = stance
        super().__init__(config=config, signature=SwingThesisSignature())
    def argue(self, event: str, context: str, news: str) -> dict:
        return self.run(event_description=event, market_context=context,
                        relevant_news=news, stance=self.stance)   # LLM owns all reasoning
```

**Two execution layers, deliberately split (per `kaizen-delegate-vs-baseagent.md`):**

- **`BaseAgent` subclass [INSTALLED]** — for the *deterministic-structure* trading agents whose
  I/O contract is fixed and whose output schema must exclude price predictions: thesis agents,
  risk officer, meta-allocator, postmortem, strategy narrator. Custom signature is the whole point.
- **`Delegate` [PKG: kaizen-agents]** — for the *autonomous, tool-looping* agents that decide
  which tools to call and iterate: `ThematicResearchAgent` (RAG + web over many sources),
  `StrategyIdeatorAgent` (reads memory, proposes hypotheses), `ReAct`-style investigation. These
  benefit from `Delegate`'s built-in TAOD loop, auto-wired tool registry, typed streaming events,
  and budget tracking — all of which we would otherwise hand-roll (the anti-pattern).

`BaseEagent` extension classification (per the skill's autonomous/interactive split): the
intraday context/veto agents and the structured thesis/risk agents are **interactive**
(`SingleShotStrategy` — one reasoned pass); the research and evolution agents are **autonomous**
(`MultiCycleStrategy` — iterate until convergence). Both strategies are **[INSTALLED]**:
`from kaizen.strategies import SingleShotStrategy, MultiCycleStrategy, HumanInLoopStrategy`.

---

## 3. Multi-agent orchestration → Core SDK workflows with Kaizen agent-nodes [INSTALLED]

This is where the research citations need the most correction, and where the installed surface is
actually *strongest*. The desk's multi-agent coordination is expressed as **Core SDK workflows**
whose nodes are Kaizen's registered agent-nodes. Execution is the canonical Core SDK pattern:

```python
# VERIFIED [INSTALLED]:
from kailash.workflow.builder import WorkflowBuilder   # imports OK
from kailash.runtime.local import LocalRuntime         # imports OK
# CRITICAL: runtime.execute(workflow.build()) — NEVER workflow.execute(runtime)
runtime = LocalRuntime()
results, run_id = runtime.execute(workflow.build())
```

**Registered Kaizen agent-nodes** (verified via `@register_node()` grep + import) usable as
`workflow.add_node("<NodeName>", "<id>", {...})`:

| Registered node [INSTALLED]   | Desk role                                                              |
| ----------------------------- | --------------------------------------------------------------------- |
| `LLMAgentNode`                | Single-shot LLM reasoning node (interactive desk agents)              |
| `IterativeLLMAgentNode`       | Multi-cycle ReAct/TAOD loop (research, strategy-ideation, investigation)|
| `A2AAgentNode`                | An agent exposing an A2A capability card for semantic routing         |
| `A2ACoordinatorNode`          | Coordinates a team of A2A agents (the desk supervisor primitive)      |
| `SharedMemoryPoolNode`        | The shared-state rendezvous the TradingAgents "global state" needs    |
| `SelfOrganizingAgentNode`     | Agent that joins a dynamically-formed team                            |
| `TeamFormationNode`           | Forms a horizon-desk team for a given problem                         |
| `AgentPoolManagerNode`        | Manages the roster of available desk agents                           |
| `ProblemAnalyzerNode`         | Decomposes a trigger into sub-problems                                |
| `OrchestrationManagerNode`    | Top-level orchestration manager                                       |
| `ConvergenceDetectorNode`     | Detects convergence in iterative/debate loops                         |
| `SolutionEvaluatorNode`       | Scores candidate solutions (debate facilitation, evolution scoring)   |

**[PHANTOM correction]** Research used `workflow.add_node("KaizenAgent", "id", {"agent": obj})`.
There is no `"KaizenAgent"` registered node. The correct pattern wraps each desk agent as an
`LLMAgentNode` / `IterativeLLMAgentNode` (config-driven), OR registers a thin custom
`@register_node()` wrapper around a `BaseAgent` subclass. The swing decision cycle, corrected:

```python
from kailash.workflow.builder import WorkflowBuilder
from kailash.runtime.local import LocalRuntime

def build_swing_decision_workflow() -> WorkflowBuilder:
    wf = WorkflowBuilder()

    # Parallel information collection — independent nodes the runtime fans out
    wf.add_node("LLMAgentNode", "news_agent",      {"system_prompt": NEWS_INGEST_PROMPT})
    wf.add_node("LLMAgentNode", "sentiment_agent", {"system_prompt": SENTIMENT_PROMPT})
    wf.add_node("LLMAgentNode", "market_data_agent",{"system_prompt": MARKET_DATA_PROMPT})

    # Context synthesis — fan-in
    wf.add_node("LLMAgentNode", "context_synth", {"system_prompt": CONTEXT_SYNTH_PROMPT})
    wf.add_connection("news_agent", "response", "context_synth", "news")
    wf.add_connection("sentiment_agent", "response", "context_synth", "sentiment")
    wf.add_connection("market_data_agent", "response", "context_synth", "market")

    # Parallel bull/bear thesis (separate instances → separate reasoning)
    wf.add_node("LLMAgentNode", "bull_thesis", {"system_prompt": BULL_PROMPT})
    wf.add_node("LLMAgentNode", "bear_thesis", {"system_prompt": BEAR_PROMPT})
    wf.add_connection("context_synth", "context", "bull_thesis", "context")
    wf.add_connection("context_synth", "context", "bear_thesis", "context")

    # Debate facilitation — an IterativeLLMAgentNode runs n rounds; ConvergenceDetectorNode stops it
    wf.add_node("IterativeLLMAgentNode", "debate_facilitator",
                {"system_prompt": FACILITATOR_PROMPT, "max_iterations": 3})
    wf.add_connection("bull_thesis", "response", "debate_facilitator", "bull")
    wf.add_connection("bear_thesis", "response", "debate_facilitator", "bear")

    # Risk officer
    wf.add_node("LLMAgentNode", "risk_officer", {"system_prompt": RISK_OFFICER_PROMPT})
    wf.add_connection("debate_facilitator", "thesis_record", "risk_officer", "thesis")

    return wf

runtime = LocalRuntime()
results, run_id = runtime.execute(build_swing_decision_workflow().build())
```

**The TradingAgents-style orchestration flow** (Analysts → Debate → Trader → Risk → Fund Manager
→ Execute) maps onto this node graph cleanly: each box is a node, each arrow a `wf.add_connection`,
the parallel analyst team is independent nodes the runtime fans out, and the bull/bear debate is
an `IterativeLLMAgentNode` + `ConvergenceDetectorNode` pair. The "global shared state" that the
TradingAgents paper uses to avoid passing full histories is the `SharedMemoryPoolNode` (§5).

### 3.1 The high-level alternative for orchestration [PKG: kaizen-agents]

If `kaizen-agents` is installed, the same coordination is also expressible with the higher-level
`Pipeline` and `GovernedSupervisor` facades (research §4.2's `Pipeline.debate()` etc.). These
are **real** in `kaizen_agents.patterns` — just not installed here. The decision (§0) is to install
`kaizen-agents` and use:

- `Pipeline.router(...)` / A2A semantic routing → **MetaAllocator** routing capital to horizon desks.
- `Pipeline` debate/consensus patterns → bull/bear debate, 3-agent risk-team consensus.
- `GovernedSupervisor` → the desk supervisor with **budget caps + constraint envelopes** (this is
  the natural home for per-asset-class spend limits and the autonomy ladder's hard bounds).

Both layers compose: `Pipeline`/`GovernedSupervisor` for the autonomous teams, the Core SDK node
graph for the deterministic decision-cycle pipeline where we need explicit connect-level control
(point-in-time discipline, HITL node placement). **Honor LLM-first either way**: A2A/`Pipeline.router`
routing is *semantic LLM routing over capability cards*, NOT a dispatch table — which is exactly
what `agent-reasoning.md` MUST-Rule-5 requires.

---

## 4. A2A capability cards → semantic agent matching [INSTALLED]

The desk's agents advertise capabilities via Kaizen's A2A protocol (Google Agent-to-Agent), which
is the LLM-first mechanism for the MetaAllocator to route work without a dispatch table.

```python
# VERIFIED [INSTALLED]: A2AAgentCard dataclass fields (probed):
#   agent_id, agent_name, agent_type, version, primary_capabilities,
#   secondary_capabilities, emerging_capabilities, collaboration_style,
#   preferred_team_size, compatible_agents, incompatible_agents, performance,
#   resources, description, tags, created_at, updated_at, specializations
from kaizen import A2AAgentCard, Capability, CollaborationStyle, CapabilityLevel
```

`BaseAgent` auto-generates an A2A capability card (per the skill's key-concepts). This lets the
`MetaAllocatorAgent` / `A2ACoordinatorNode` semantically match "I need a swing thesis on EURUSD"
to the `SwingThesisAgent` via `SemanticAgentMatchingNode` [INSTALLED] — capability reasoning by
the LLM, not keyword lookup. The `compatible_agents` / `incompatible_agents` fields let us encode
"the bull and bear thesis agents must be distinct instances" structurally.

---

## 5. Agent memory (episodic + semantic) → Kaizen memory tiers + SharedMemoryPool [INSTALLED]

The FinMem-inspired three-layer memory (shallow/intermediate/deep = intraday/swing/position) maps
onto Kaizen's installed memory system. Full verified surface:

```python
# VERIFIED [INSTALLED]: from kaizen.memory import ...
HotMemoryTier, WarmMemoryTier, ColdMemoryTier,   # 3-tier hot/warm/cold
TierManager, MemoryTier, MemorySystemConfig,
VectorMemory, KnowledgeGraphMemory,              # episodic (vector) + relational (graph)
EnterpriseMemorySystem, KaizenMemory,
SharedMemoryPool,                                # multi-agent coordination
BufferMemory, SummaryMemory, PersistentBufferMemory
```

**The mapping (research 09 §3.3 + 12 §2.3), grounded in installed tiers:**

| Desk memory layer (FinMem)             | Kaizen primitive [INSTALLED]                          | Horizon  |
| -------------------------------------- | ----------------------------------------------------- | -------- |
| Working memory (current decision cycle)| `BufferMemory` / `HotMemoryTier` (<1ms in-memory)     | all      |
| Shallow episodic (recent ticks/news)   | `WarmMemoryTier` + `VectorMemory`, high decay         | intraday |
| Intermediate episodic (swing outcomes) | `WarmMemoryTier` + `VectorMemory`, medium decay       | swing    |
| Deep episodic (regime/narrative)       | `ColdMemoryTier` + `VectorMemory`, low decay          | position |
| Semantic (instruments, strategy lib)   | `KnowledgeGraphMemory` (the MEME narrative-mode graph)| all      |
| Cross-agent shared state               | `SharedMemoryPool` / `SharedMemoryPoolNode`           | all      |

**SharedMemoryPool** [INSTALLED] is the rendezvous for the multi-agent desk — the verified
`write_to_memory(content, tags, importance)` / `read_relevant(agent_id, tags, exclude_own, limit)`
contract (per `kaizen-shared-memory.md`) is exactly the TradingAgents "global state" mechanism:

```python
from kaizen.memory.shared_memory import SharedMemoryPool
desk_pool = SharedMemoryPool()
# Analyst writes a finding; risk officer reads it, excluding its own writes:
self.write_to_memory(content=thesis_record, tags=["swing", "EURUSD"], importance=0.9)
insights = desk_pool.read_relevant(agent_id="risk_officer", tags=["swing"],
                                   exclude_own=True, limit=5)
```

**Outcome embargo (the Oracle Fallacy defense, research 09 §5.1 + 12 §2.3) — what must be built.**
Kaizen's memory tiers support tagging/filtering but do NOT ship a built-in `available_from`
embargo predicate that prevents look-ahead in backtests. This is a **GAP to build**: a custom
memory-write wrapper that stamps every episodic entry with `available_from = trade_close + k`, and
a retrieval filter `available_from <= query_timestamp`. The point-in-time enforcement itself lives
at the **DataFlow** layer (separate mapping); Kaizen's contribution is the embargo *tag* on the
episodic record and the *retrieval filter* in the memory tool. This is the single most important
custom piece in the memory layer — without it, the evolution loop overfits to leaked outcomes.

---

## 6. RAG over information sources → Kaizen RAG nodes [INSTALLED, with import caveat]

The continuously-updated RAG knowledge base over news/filings/transcripts/social maps onto
Kaizen's RAG node suite. Verified the node classes exist on disk (the `kaizen.nodes.rag.__init__`
aggregator currently raises an `ImportError` on a `Node` re-export, so import the node modules
directly, not the package root — a real friction worth noting for /implement):

```python
# VERIFIED [INSTALLED] (class definitions present; import per-module, not via rag package root):
#   kaizen.nodes.rag.agentic   → AgenticRAGNode, ToolAugmentedRAGNode, ReasoningRAGNode
#   kaizen.nodes.rag.graph     → GraphRAGNode, GraphBuilderNode, GraphQueryNode
#   kaizen.nodes.rag.router    → RAGStrategyRouterNode, RAGQualityAnalyzerNode, RAGPerformanceMonitorNode
#   kaizen.nodes.rag.{advanced,conversational,federated,multimodal,privacy,realtime,similarity}
from kaizen.retrieval import SimpleVectorStore   # [INSTALLED] basic vector store
```

| Desk RAG need (research 09 §3.4)            | Kaizen node [INSTALLED]                                    |
| ------------------------------------------- | --------------------------------------------------------- |
| Retrieve news/filings by event+asset+recency| `AgenticRAGNode` (agent decides retrieval strategy)       |
| Tool-augmented retrieval (RAG + live tools) | `ToolAugmentedRAGNode`                                     |
| Graph RAG over MEME narrative-mode relations| `GraphRAGNode` + `GraphBuilderNode` + `GraphQueryNode`    |
| Route query to best RAG strategy            | `RAGStrategyRouterNode` (LLM routing, not dispatch table)  |
| Real-time news stream RAG                   | `realtime` module nodes                                   |
| Multi-modal (charts, filings PDFs, audio)   | `multimodal` module nodes                                 |
| Per-tenant privacy isolation (fund path)    | `privacy` + `federated` module nodes                      |

**Chunking strategy** (research 09 §3.4 table: paragraph for news, Q&A-pair for transcripts, Item
for 10-Ks, sentence for macro) is configuration on the ingestion side — the information agents
chunk-and-embed, the RAG nodes retrieve. The `RAGQualityAnalyzerNode` / `RAGPerformanceMonitorNode`
give us the retrieval-quality telemetry the desk needs to know its information layer is healthy.

**LLM-first note:** `RAGStrategyRouterNode` selecting a retrieval strategy is *LLM semantic
routing*, which is permitted and correct — NOT a keyword dispatch. Keep it that way.

---

## 7. HITL gates → Kaizen `HumanInLoopStrategy` + `BaseAgent.ask_user_question` + Nexus [INSTALLED]

The graduated-autonomy ladder (paper → HITL → bounded → full) is delivered through three real
mechanisms, NOT the `NexusHITLGate`/`HITLNode` the research cited (those are [PHANTOM]):

1. **`HumanInLoopStrategy` [INSTALLED]** (`from kaizen.strategies import HumanInLoopStrategy`) —
   the agent execution strategy that injects a human checkpoint into the agent's loop. This is the
   primitive that makes an agent *pause for approval* mid-execution.

2. **`BaseAgent.ask_user_question` [INSTALLED]** — verified signature:
   `ask_user_question(self, question: str, options: Optional[List[str]] = None,
   timeout: float = 60.0) -> str`. This is the in-agent HITL call. The HITL decision packet
   (research 09 §3.8) is formatted as the `question`; the `[APPROVE]/[REJECT]/[MODIFY]/[DEFER]`
   buttons are the `options` list; the `timeout` is the autonomy-ladder timeout.

3. **Nexus** (separate framework) — the multi-channel surface (API + CLI + MCP) that *delivers* the
   question to the human and returns the response. The desk registers the HITL workflow with Nexus
   so the user can approve via web, CLI, or an MCP client — the "discuss with me" requirement.

**Corrected HITL gate** — the autonomy-level branching is *configuration branching* (permitted
per `agent-reasoning.md` exception #5), the human decision is delegated to `ask_user_question`:

```python
from kaizen.strategies import HumanInLoopStrategy
from enum import Enum

class AutonomyLevel(Enum):
    PAPER_ONLY = "paper"; HITL_REQUIRED = "hitl"
    BOUNDED_AUTONOMOUS = "bounded"; FULL_AUTONOMOUS = "full"

class HITLGateAgent(BaseAgent):
    def __init__(self, config, level: AutonomyLevel):
        super().__init__(config=config, signature=HITLGateSignature(),
                         strategy=HumanInLoopStrategy())   # [INSTALLED] strategy
        self.level = level

    def gate(self, proposal: dict) -> dict:
        # Config branching on a structural enum — NOT reasoning about content. Permitted.
        if self.level == AutonomyLevel.PAPER_ONLY:
            return {"decision": "logged", "executed": False}
        if self.level == AutonomyLevel.HITL_REQUIRED:
            packet = self._format_decision_packet(proposal)   # output formatting, permitted
            answer = self.ask_user_question(                  # [INSTALLED] real HITL call
                question=packet, options=["APPROVE","REJECT","MODIFY","DEFER"], timeout=3600.0)
            return {"decision": answer, "executed": answer == "APPROVE"}
        if self.level == AutonomyLevel.BOUNDED_AUTONOMOUS:
            if self._within_limits(proposal):                 # limit check = safety guard, permitted
                return {"decision": "auto_approve", "executed": True}
            answer = self.ask_user_question(question=self._escalation_packet(proposal),
                                            options=["APPROVE","REJECT"], timeout=3600.0)
            return {"decision": answer, "executed": answer == "APPROVE"}
        # FULL_AUTONOMOUS reserved for the fund path; not reached yet.
```

**The autonomy ladder's enforcement** (who may approve at each level, the bounded-autonomy hard
limits, the immutable audit of every gate outcome) is a **PACT** concern, not Kaizen's — it is
referenced here and owned in the PACT mapping. Kaizen provides the *pause point*; PACT provides
the *governance envelope*. (`GovernedSupervisor` from `kaizen-agents` [PKG] additionally provides
a `ConstraintEnvelope` that rejects out-of-bounds proposals *before* LLM cost is incurred — a
useful second layer for the bounded-autonomous spend caps, per the SKILL.md governance docs.)

---

## 8. Tool-calling for data/backtest → `BaseAgent` tool methods + MCP [INSTALLED]

The dumb-data-endpoint tool inventory (research 09 §3.6: `get_ohlcv`, `compute_technical_signal`,
`run_backtest`, `read_episodes`, etc.) maps onto `BaseAgent`'s verified tool surface:

```python
# VERIFIED [INSTALLED] BaseAgent tool methods (probed signatures):
execute_tool(self, tool_name: str, params: Dict, timeout: Optional[float]) -> Dict
call_mcp_tool(self, tool_id: str, arguments: Dict, timeout: float = 30.0,
              store_in_memory: bool = True) -> Dict
discover_tools(self) ; discover_mcp_tools(self) ; execute_mcp_tool(self, ...)
expose_as_mcp_server(self, ...)   # an agent can itself be an MCP server
```

Two delivery paths, both [INSTALLED]:

- **Native Kaizen tools** — registered tool definitions (`from kaizen.tools import ToolDefinition,
  ToolParameter, ToolResult, ToolCategory, DangerLevel`), invoked via `execute_tool`. The
  `DangerLevel` enum is the natural home for marking execution/order tools as requiring approval.
- **MCP tools** — market-data adapters, broker adapters, backtest engines exposed as MCP servers,
  consumed via `call_mcp_tool`. The autonomous research agents (`Delegate` [PKG]) auto-discover and
  auto-connect MCP tools.

**LLM-first discipline (the load-bearing constraint):** every tool is a pure fetch/compute/store
endpoint. The LLM decides *which* tool to call from its signature reasoning; the tool returns data
and decides nothing. `run_backtest` returns *aggregate metrics only* (never raw P&L time-series the
LLM could mine for look-ahead — research 09 §3.6, 12 §3.1) — that aggregation is a property of the
*tool implementation*, enforced at the tool boundary, not a decision the LLM makes. The
`ToolDefinition` validation hook (`ToolValidationFunc`) is where we assert "backtest tool never
returns raw series." Deprecation note: the old `ToolRegistry`/`ToolExecutor` are REMOVED in current
Kaizen — use MCP or the native `ToolDefinition` surface (per the skill's deprecation table).

---

## 9. The evolve / reflection loop → cyclic Core SDK workflow + Kaizen optimization [INSTALLED]

The strategy-evolution loop (research 12 §3.1, the MadEvolve-style Track-A loop) is the desk's
learning mechanism. It maps onto a **cyclic Core SDK workflow** whose reasoning nodes are Kaizen
agents and whose evaluation nodes are deterministic, plus Kaizen's installed optimization engine.

**Verified optimization surface [INSTALLED]** (`from kaizen.optimization import ...`):

```python
GeneticOptimizationStrategy, BayesianOptimizationStrategy, RandomSearchStrategy,
OptimizationEngine, AutoOptimizationEngine, OptimizationStrategyRegistry,
LearningEngine, FeedbackSystem, FeedbackType, FeedbackEntry,   # the reflection substrate
PerformanceTracker, PerformancePatternAnalyzer, AnomalyDetector, QualityMetrics
```

This is a strong fit and was under-cited in the research:

| Evolve-loop stage (research 12 §3.1)        | Kaizen / Core SDK primitive                                       |
| ------------------------------------------- | ----------------------------------------------------------------- |
| `StrategyIdeatorAgent` (hypothesis gen)     | `BaseAgent`/`Delegate` over deep+intermediate memory (LLM reasons)|
| `HypothesisCritiqueAgent` (adversarial)     | `BaseAgent` — second instance, adversarial signature              |
| Population / MAP-Elites mutation operator   | `GeneticOptimizationStrategy` [INSTALLED] (LLM as mutation guide)  |
| `BacktestOrchestrator` (deterministic eval) | Custom backtest node (NautilusTrader) — NO LLM in eval path       |
| Fitness scoring (GT-Score, not raw Sharpe)  | Custom fitness fn fed to the optimization strategy — **GAP, build**|
| OOS gate (generalization ratio threshold)   | `ConditionalNode`-style structural check (Core SDK)               |
| `PostMortemAgent` (failure self-critique)   | `BaseAgent` over `PostMortemSignature` (LLM classifies failure)   |
| Reflection accumulation across cycles       | `FeedbackSystem` + `LearningEngine` [INSTALLED]                    |
| `MemoryUpdateAgent` (route lesson to layer) | `BaseAgent` + memory-tier write (LLM picks the layer)             |
| HITL gate for evolved strategies (always)   | `HumanInLoopStrategy` + `ask_user_question` (§7)                  |

**Cyclic execution** — the Core SDK runtime supports cyclic workflows with convergence detection,
which is the loop's shape. The corrected version of research 12 §7.1 (dropping `"KaizenAgent"` and
phantom node strings, using registered nodes + a custom backtest/fitness node):

```python
from kailash.workflow.builder import WorkflowBuilder

def build_evolution_cycle() -> WorkflowBuilder:
    wf = WorkflowBuilder()
    wf.add_node("IterativeLLMAgentNode", "strategy_ideator",
                {"system_prompt": IDEATOR_PROMPT, "max_iterations": 4})   # LLM reasoning
    wf.add_node("LLMAgentNode", "hypothesis_critic", {"system_prompt": CRITIC_PROMPT})
    # Code-gen + backtest are DETERMINISTIC custom nodes — no LLM in the eval path:
    wf.add_node("PythonCodeExecutorNode", "strategy_coder", {"param_budget_cap": 20})
    wf.add_node("PythonCodeExecutorNode", "backtester",
                {"engine": "nautilustrader", "data_mode": "point_in_time", "fitness_fn": "gt_score"})
    wf.add_node("LLMAgentNode", "postmortem_analyst", {"system_prompt": POSTMORTEM_PROMPT})

    wf.add_connection("strategy_ideator", "hypothesis", "hypothesis_critic", "hypothesis")
    wf.add_connection("hypothesis_critic", "approved", "strategy_coder", "spec")
    wf.add_connection("strategy_coder", "strategy", "backtester", "strategy")
    wf.add_connection("backtester", "metrics", "postmortem_analyst", "trade_record")
    return wf
# Driven cyclically by the runtime with convergence detection on the fitness metric.
```

`PythonCodeExecutorNode` is a Core SDK node name used illustratively for the deterministic
code-gen/backtest stages; the load-bearing requirement is that these stages carry **no LLM** and
the LLM never sees raw P&L series. Verify the exact registered name at /implement against the
installed `kailash` core registry before wiring (do not assume the string).

**The EVOLVE-BLOCK discipline** (research 12 §2.1: only `EVOLVE-BLOCK-START/END` regions are
mutable; the harness/data-loading/PnL-accounting is immutable) maps onto Core SDK node
parameterization — the workflow execution layer is the immutable "harness," mutable strategy logic
lives in the strategy node's parameters. This prevents the LLM from gaming the fitness function by
editing the measurement — the structural guarantee the whole evolve loop rests on.

---

## 10. Out-of-the-box vs must-build — the honest ledger

| Capability                                    | OOTB? | Where it comes from                                            |
| --------------------------------------------- | ----- | ------------------------------------------------------------- |
| Typed agent I/O (signatures)                  | OOTB  | `BaseAgent` + `Signature` [INSTALLED]                          |
| Sync single-shot + multi-cycle execution      | OOTB  | `SingleShotStrategy` / `MultiCycleStrategy` [INSTALLED]        |
| Autonomous tool-loop agent (TAOD)             | OOTB  | `Delegate` [PKG: kaizen-agents]                                |
| Multi-agent coordination as workflows         | OOTB  | A2A nodes + orchestration nodes [INSTALLED] / `Pipeline` [PKG] |
| Semantic capability routing (no dispatch table)| OOTB  | A2A cards + `SemanticAgentMatchingNode` [INSTALLED]            |
| Shared cross-agent state                      | OOTB  | `SharedMemoryPool` [INSTALLED]                                 |
| 3-tier memory (hot/warm/cold) + vector + graph | OOTB  | `kaizen.memory` tiers [INSTALLED]                              |
| RAG node suite (agentic, graph, router, realtime)| OOTB | `kaizen.nodes.rag.*` [INSTALLED, import per-module]            |
| HITL pause + ask-user                         | OOTB  | `HumanInLoopStrategy` + `ask_user_question` [INSTALLED]        |
| Tool-calling (native + MCP)                   | OOTB  | `execute_tool` / `call_mcp_tool` [INSTALLED]                   |
| Evolution: genetic/bayesian optimization + reflection | OOTB | `kaizen.optimization` [INSTALLED]                     |
| Budget/constraint governance                  | OOTB  | `GovernedSupervisor` / `MonitoredAgent` [PKG: kaizen-agents]   |
| **Outcome embargo (look-ahead defense)**      | BUILD | Custom memory-write stamp + retrieval filter (§5); PIT at DataFlow|
| **GT-Score fitness function**                 | BUILD | Custom fitness fn fed to `GeneticOptimizationStrategy` (§9)    |
| **Backtest engine integration (NautilusTrader)**| BUILD | Custom deterministic Core SDK node (§9)                       |
| **Point-in-time data discipline**             | BUILD | DataFlow layer (separate mapping) — Kaizen consumes it         |
| **Autonomy-ladder governance + immutable audit**| BUILD | PACT layer (separate mapping) — Kaizen provides the pause point|
| **Price-prediction exclusion in schemas**     | BUILD | Signature design discipline (no `price_target` OutputFields)   |
| **`run_backtest` returns aggregates only**    | BUILD | Tool-boundary validation (`ToolValidationFunc`) (§8)           |

**Reading of the ledger:** Kaizen provides the *entire agent + orchestration + memory + RAG + HITL
+ tool + evolution-optimization substrate* out of the box. What must be built is precisely the
**trading-domain leakage-prevention discipline** — outcome embargo, GT-Score, the backtest engine,
and the signature/tool constraints that keep the LLM out of the numeric-prediction lane. That is
the right division: the framework gives us the machinery; we supply the financial-correctness
guardrails the locked AI philosophy demands.

---

## 11. LLM-first compliance audit (per `agent-reasoning.md`)

Every routing/decision surface in this mapping was checked against the no-deterministic-routing rule:

| Surface                          | Mechanism                                  | Compliant? | Why                                            |
| -------------------------------- | ------------------------------------------ | ---------- | ---------------------------------------------- |
| MetaAllocator routing capital    | A2A semantic match / `Pipeline.router`     | YES        | LLM reasons over capability cards, not keywords|
| Bull-vs-bear thesis              | `self.run()` over signature                | YES        | LLM owns the stance reasoning                  |
| Risk assessment / sizing guidance| `RiskOfficerAgent.run()`                   | YES        | LLM reasons; classical sizer computes separately|
| RAG strategy selection           | `RAGStrategyRouterNode` (LLM)              | YES        | semantic routing, not dispatch table           |
| Postmortem failure classification| `PostMortemAgent.run()` → `failure_type`   | YES        | LLM classifies; no `if pnl<0` branch           |
| HITL autonomy-level branching    | `if self.level == ...` on structural enum  | YES        | config branching (permitted exception #5)      |
| Bounded-autonomy limit check     | `_within_limits()` numeric guard           | YES        | safety guard (permitted exception #4)          |
| Intraday news veto               | `IntradayNewsVetoAgent.run()`              | YES        | LLM reasons about veto; classical signal separate|

No `if/else` intent routing, no keyword/regex on agent inputs, no dispatch tables in any decision
path. The only conditionals are structural (autonomy enum, numeric limit guards, output
formatting) — all permitted exceptions. The desk is LLM-first by construction.

---

## 12. Open items for /todos (decisions, not defaults)

1. **Install `kaizen-agents`** alongside `kailash-kaizen` (§0). Recommended yes; the con is two
   packages to version-pin. Without it we hand-roll the autonomous tool loop + budget governance.
2. **Backtest engine** — NautilusTrader as the deterministic eval node (research 12 names it).
   Build as a custom Core SDK node with `data_mode=point_in_time`. This is the largest build item.
3. **GT-Score fitness function** — custom, fed to `GeneticOptimizationStrategy`. Calibrate the
   `ln(z)` significance gate + r² consistency thresholds to the desk's capital scale (research 12 §9).
4. **Outcome-embargo wrapper** — the look-ahead defense (§5). Highest-priority custom memory piece.
5. **RAG package-root import friction** — `kaizen.nodes.rag.__init__` raises on import in 2.3.0;
   import node modules directly. File upstream if it blocks (it is a real SDK bug, not a workaround
   target — per `zero-tolerance.md` Rule 4, deep-dive and fix, don't route around).
6. **Verify deterministic-node string names** (`PythonCodeExecutorNode`, `ConditionalNode`) against
   the installed `kailash` core registry at /implement — do not assume the strings.

---

## 13. Citation verification record (per `verify-claims-before-write.md` MUST-1)

Every Kaizen API in this document was import-probed against `kailash-kaizen 2.3.0` this session.
Tags: **[INSTALLED]** import-verified now; **[PKG: kaizen-agents]** real on the PyPI index (0.9.11),
not installed here; **[PHANTOM]** cited in research, resolves against no surface (corrected above).

Phantom citations corrected (so the desk is not built against them):

- `from kaizen.orchestration.pipeline import Pipeline` → no `kaizen.orchestration` module.
- `Pipeline.debate()` / `.consensus()` / `.ensemble()` as `kaizen.*` → live in `kaizen_agents.patterns`.
- `workflow.add_node("KaizenAgent", ...)` → no `"KaizenAgent"` registered node; use `LLMAgentNode`
  / `IterativeLLMAgentNode` / A2A nodes, or a custom `@register_node()` `BaseAgent` wrapper.
- `NexusHITLGate` / `HITLNode` / `NexusHTILGate` workflow nodes → not registered; HITL is
  `HumanInLoopStrategy` + `ask_user_question` + Nexus delivery.

Real APIs confirmed importable this session: `BaseAgent.run/ask_user_question/execute_tool/
call_mcp_tool/expose_as_mcp_server`, `Signature`/`InputField`/`OutputField`, `SharedMemoryPool`,
`Hot/Warm/ColdMemoryTier`, `VectorMemory`, `KnowledgeGraphMemory`, `EnterpriseMemorySystem`,
`SingleShotStrategy`/`MultiCycleStrategy`/`HumanInLoopStrategy`, `A2AAgentCard`/`A2AAgentNode`/
`A2ACoordinatorNode`/`SharedMemoryPoolNode`/`SelfOrganizingAgentNode`/`TeamFormationNode`/
`OrchestrationManagerNode`/`ConvergenceDetectorNode`/`SemanticAgentMatchingNode`,
`GeneticOptimizationStrategy`/`BayesianOptimizationStrategy`/`LearningEngine`/`FeedbackSystem`/
`PerformanceTracker`, `ToolDefinition`/`ToolParameter`/`DangerLevel`, RAG node classes (per-module),
and `kailash` core `WorkflowBuilder`/`LocalRuntime`.
