# T4 — AI Agent Engineering

**Track purpose:** Teach the learner to build the LLM-agent layer of the trade-maxxin desk — from a single RAG-powered analyst to a full multi-agent debate system with memory, self-critique, and the EVOLVE loop.

**Prerequisites:** T1 (markets + instruments), T2 (strategies + quant foundations), T3 (backtesting, risk, autonomy)

---

## Module Map

| # | Module | Track tag | Est. (fast) | Est. (deep) |
|---|--------|-----------|-------------|-------------|
| M1 | The LLM-First Principle | FAST-TRACK CORE | 1.5 h | 3 h |
| M2 | Agent Anatomy: BaseAgent, Signatures, Verified API | FAST-TRACK CORE | 2 h | 4 h |
| M3 | Tools as Dumb Endpoints + RAG Integration | FAST-TRACK CORE | 2 h | 4 h |
| M4 | Building a Single Analyst Agent with RAG | FAST-TRACK CORE | 3 h | 6 h |
| M5 | Multi-Agent Orchestration: The Debate Pattern | FAST-TRACK CORE | 3 h | 6 h |
| M6 | Agent Memory Architecture: FinMem → Kaizen | FAST-TRACK CORE | 2 h | 4 h |
| M7 | The Oracle Fallacy and Outcome Embargo | DEEP SET | 1.5 h | 3 h |
| M8 | The EVOLVE Loop: Strategy Generation with LLMs | DEEP SET | 3 h | 6 h |
| M9 | GT-Score and Anti-Overfitting Discipline | DEEP SET | 2 h | 4 h |
| M10 | PostMortem Self-Critique: Reflexion Pattern | DEEP SET | 2 h | 4 h |
| M11 | HITL Autonomy Ladder | DEEP SET | 2 h | 3 h |
| CAPSTONE | Full Swing Desk: Putting It All Together | — | 4 h | 8 h |

**Fast-track total (M1–M6 + Capstone):** ~18 hours
**Deep total (all modules + Capstone):** ~55 hours

---

## M1 — The LLM-First Principle

**Leverage rank: 1 (FAST-TRACK CORE)**

This is the single most important idea in the whole track. Everything else depends on getting this right.

#### Learning Objectives

After this module you can:
- Articulate exactly what LLMs should and should not do in a trading system
- Identify where classical AI belongs versus where LLMs belong
- Spot "oracle fallacy" thinking in system designs before it causes failures
- Explain why LLMs cannot predict prices — and what they can do instead

#### Core Concepts (the leverage 20%)

1. **The two-layer architecture** — The desk has two distinct intelligence layers. The LLM layer owns everything fuzzy: reading text, forming theses, debating ideas, synthesising qualitative signals, generating strategy hypotheses. The classical AI layer owns everything numeric: signal generation, risk limits, execution timing, position sizing. These two layers must never swap roles.

2. **LLMs as reasoning machines, not oracles** — A language model cannot predict whether EURUSD will be up or down in 4 hours. What it can do is read an earnings transcript, compare it to analyst expectations, evaluate management tone, synthesise news context, and form a directional thesis with stated confidence and key risks. That thesis is the input to the classical layer — not a trade signal itself.

3. **Tools are dumb data endpoints** — In a well-designed agent, the LLM reasons; tools merely fetch or write data. A tool called `get_ohlcv` returns a price series and does nothing else. The LLM decides what to do with that data. There must be no if-else routing, no keyword matching, no classification logic inside tools.

4. **The oracle fallacy** — A common mistake: asking the LLM "should I buy or sell?" as if it can see the future. The correct question is "given this information, what is the strongest case for each side, and what would invalidate each case?" The LLM forms the thesis; classical models evaluate the signal.

5. **Deterministic logic is blocked in agent decision paths** — Any if-else branch in the agent's reasoning path is a red flag. The LLM should handle all conditional logic through its natural language reasoning. Rule-based shortcuts belong in tools, not in the agent's decision loop.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — Section "LLM-First Compliance Audit" (the 8-surface compliance table near the end of the file)
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — Sections "Information Layer" and "Agent Design Philosophy"

**External:**
- TradingAgents paper (arXiv:2412.20138) — Read the abstract, Section 2 (system overview), and Section 3 (agent roles). Focus on how each agent role is defined in terms of *what it reasons about*, not what it computes. ~45 min.
- Agentic Trading Survey (arXiv:2605.19337) — Section 2 "Taxonomy of Agentic Approaches". Read for the contrast between rule-based bots (classical), learning-based models (ML), and reasoning-based agents (LLMs). ~20 min.

#### Hands-On Build Exercise

**Identify LLM-first violations in a hypothetical design**

You are reviewing a trading agent design proposal. The proposal includes:
- An agent that receives a news headline and returns "BUY", "SELL", or "HOLD"
- A tool called `classify_sentiment(text)` that returns 1, 0, or -1
- An agent that checks `if sentiment > 0: buy else: sell`
- A prompt that includes "predict whether the price will go up or down"

1. Write down each of the four items above on separate lines.
2. For each one, write whether it violates the LLM-first principle and exactly why.
3. Rewrite each violation so it is compliant. For example: rewrite the `classify_sentiment` tool so it is a dumb data endpoint, and rewrite the agent prompt so the LLM forms a thesis rather than predicts a direction.
4. Write one paragraph describing what the system should do instead: what the LLM's job is, what the tool's job is, and where the actual buy/sell decision comes from.

**Expected outcome:** A short written document (bullet points are fine) that you could hand to a new engineer joining the team to explain what the LLM-first principle means in practice.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. A colleague says: "Our sentiment agent should take a news headline and return BUY, SELL, or HOLD directly — that's what LLMs are great at." What is wrong with this, and how do you fix it?

2. In the TradingAgents architecture, four parallel analyst agents run simultaneously. What does each analyst actually *produce*? (Not prices — what kind of output?)

3. You are designing a `get_price_forecast` tool for your agent. The tool calls a statistical model and returns a probability distribution over next-day returns. Is this LLM-first compliant? Why or why not?

4. Complete this sentence in one sentence: "The LLM's job is to ______; the classical layer's job is to ______."

**Fast (read + exercise + mastery check):** 1.5 hours
**Deep (all readings in full + worked examples + extended exercise):** 3 hours

---

## M2 — Agent Anatomy: BaseAgent, Signatures, Verified API

**Leverage rank: 2 (FAST-TRACK CORE)**

Before you build anything, you need to know which APIs actually exist. The research files contain some APIs that were never implemented. This module teaches you to verify before you build.

#### Learning Objectives

After this module you can:
- Write a working `BaseAgent` subclass with a typed `Signature`
- Distinguish verified Kaizen APIs from phantom ones that do not exist
- Use `SingleShotStrategy` and `MultiCycleStrategy` correctly
- Avoid the most common import mistake with the RAG module

#### Core Concepts (the leverage 20%)

1. **BaseAgent is the entry point** — Every agent you build inherits from `kaizen.core.base_agent.BaseAgent`. It takes a `config` (which must read `LLM_PROVIDER` and `LLM_MODEL` from `.env`, never hardcoded) and a `signature` that declares typed input and output fields.

2. **Signatures enforce the LLM contract** — A `Signature` is the typed interface between the calling code and the LLM. `InputField` declares what the LLM receives; `OutputField` declares what it must return. This is what prevents "just return BUY/SELL" — if your `OutputField` is typed `thesis: str` and `conviction: float`, the LLM cannot return a raw direction.

3. **Verified vs phantom APIs** — The framework mapping file (`01-kaizen-agent-desk.md`) audited the live `kailash-kaizen 2.3.0` installation. APIs marked `[INSTALLED]` exist and work. The node string `"KaizenAgent"` and the class `Pipeline` are **phantom** — they appear in some research notes but do not exist in the package. Always verify before you use.

4. **The RAG import caveat** — `from kaizen.nodes.rag import *` raises `ImportError`. You must import per-module: `from kaizen.nodes.rag.agentic import ...`, `from kaizen.nodes.rag.semantic import ...`, etc.

5. **Three execution strategies** — `SingleShotStrategy` runs the LLM once and returns the result (good for analyst agents). `MultiCycleStrategy` runs multiple times with refinement (good for debate facilitation). `HumanInLoopStrategy` pauses for human input (good for approval gates).

6. **Environment variables are the only model source** — `.env` must contain `LLM_PROVIDER` and `LLM_MODEL`. Any string like `"gpt-4"` or `"claude-3-opus"` hardcoded in source code is a violation of the single source of truth rule.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The full "Verified Kaizen API Surface" section (the table listing INSTALLED vs phantom APIs). Read this carefully before writing any code.
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — The "SwingThesisAgent" implementation section and the "Tool Inventory" section.

**External:**
- Kailash Kaizen documentation (pip install kailash-kaizen; then `python -c "import kaizen; help(kaizen)"`) — Run this yourself on your machine. Seeing the live package is worth more than any document. ~20 min.

#### Hands-On Build Exercise

**Write a MinimalNewsAnalystSignature and MinimalNewsAnalystAgent**

1. Create `workspaces/trade-maxxin/03-implementation/agents/news_analyst.py`

2. Define a `Signature` called `NewsAnalystSignature` with:
   - `InputField`: `headline: str` (the news headline to analyse)
   - `InputField`: `context: str` (recent price action and market regime, one paragraph)
   - `OutputField`: `market_impact: str` (what this news means for the relevant market)
   - `OutputField`: `affected_instruments: str` (JSON list of ticker symbols likely affected)
   - `OutputField`: `direction_bias: str` (BULLISH, BEARISH, or NEUTRAL — with a one-sentence reason)
   - `OutputField`: `confidence: float` (0.0–1.0)
   - Note: no `price_target` field. The LLM gives direction and reasoning, not a price.

3. Define a `NewsAnalystAgent(BaseAgent)` class that:
   - Reads `LLM_PROVIDER` and `LLM_MODEL` from `os.environ` (never hardcoded)
   - Accepts the signature in `__init__`
   - Has an `analyse(headline: str, context: str) -> dict` method that calls `self.run(...)`

4. Write a short test (not a unit test file — just a `if __name__ == "__main__":` block) that instantiates the agent and calls it with a sample headline. Check that the output has all four expected fields.

5. Verify it runs: `python workspaces/trade-maxxin/03-implementation/agents/news_analyst.py`

**Expected outcome:** A working Python file that you can run and that produces structured output with the correct fields.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. What happens if you write `from kaizen.nodes.rag import VectorStore`? What should you write instead?

2. You want to build an agent that runs the LLM three times to refine a thesis. Which strategy class do you use?

3. A colleague's code has `model="claude-3-opus-20240229"` in the agent config. What rule does this violate and how do you fix it?

4. What is the difference between `InputField` and `OutputField` in a Signature, and why does having a typed `OutputField` help enforce the LLM-first principle?

**Fast (read + exercise + mastery check):** 2 hours
**Deep (all readings in full + worked examples + extended exercise):** 4 hours

---

## M3 — Tools as Dumb Endpoints + RAG Integration

**Leverage rank: 3 (FAST-TRACK CORE)**

Tools are the bridge between the LLM's reasoning and the outside world. Getting the boundary right is the most error-prone part of agent design.

#### Learning Objectives

After this module you can:
- Write tools that fetch data without making decisions
- Integrate a RAG query tool so agents can retrieve relevant news and research
- Explain the chunking strategy for each information source type
- Connect RAG retrieval output to an agent's `InputField`

#### Core Concepts (the leverage 20%)

1. **A tool is a pure data function** — A tool takes a query, fetches data from an external source, and returns it. No if-else logic. No decisions. No thresholds. `get_ohlcv(symbol, start, end)` returns a price series. `search_news(query, max_results)` returns a list of article snippets. `rag_query(query, collection)` returns a list of retrieved chunks.

2. **The canonical tool inventory for trade-maxxin** — The verified tool list is: `get_ohlcv`, `search_news`, `rag_query`, `write_episode` (write to memory), `read_episodes` (read from memory), `run_backtest`. Each is a simple function — the LLM decides when to call it and what to do with the result.

3. **RAG chunking strategy by source type** — Different information sources require different chunking:
   - News articles: paragraph-level chunks (each paragraph is one chunk)
   - Earnings transcripts: Q&A-pair chunks (question + answer together)
   - SEC filings: item-level chunks (each Item section is one chunk)
   - Macro commentary: sentence-level chunks (each sentence can be retrieved independently)

4. **RAG retrieval connects to agent input** — The retrieval result (a list of text chunks) becomes the value of a `relevant_news: str` input field on the agent's signature. The agent then reasons over those chunks as part of forming its thesis.

5. **Memory tools follow the same pattern** — `write_episode` writes a structured observation to the agent's memory store. `read_episodes` retrieves relevant past observations. Both are dumb data functions; the LLM decides what is worth writing and which past observations are relevant to the current situation.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — The "Tool Inventory (Dumb Data Endpoints)" section and the "RAG Chunking Strategy" section.
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "RAG Integration" section showing the corrected import path.

**External:**
- FinMem paper (arXiv:2311.13743) — Read Section 3.2 "Profiling Module" and Section 3.3 "Memory Module". Focus on how retrieved memory chunks are formatted and passed to the LLM — this is the pattern trade-maxxin follows. ~30 min.

#### Hands-On Build Exercise

**Build the `rag_query` and `search_news` tools**

1. Create `workspaces/trade-maxxin/03-implementation/tools/information_tools.py`

2. Implement `search_news(query: str, max_results: int = 5) -> str`:
   - For now, return a formatted string of mock news snippets (3–5 paragraphs about the query topic)
   - The function should accept a query and return a multi-paragraph string — no logic, just data
   - Add a docstring explaining this is a dumb data endpoint

3. Implement `rag_query(query: str, collection: str, top_k: int = 5) -> str`:
   - For now, return a formatted string of mock retrieved chunks
   - Include the chunk source (e.g. "Source: Reuters 2024-01-15, paragraph 3") for each chunk
   - The function should accept a query and collection name and return retrieved text — no logic

4. Update your `news_analyst.py` from M2:
   - Add `relevant_news: str` as an `InputField` to `NewsAnalystSignature`
   - Update `analyse()` to call `search_news(headline)` and `rag_query(headline, "news")` before calling `self.run()`
   - Pass the combined retrieval results as the `relevant_news` field to the agent

5. Run the updated agent and verify the news context appears in the agent's input.

**Expected outcome:** An agent that retrieves context before reasoning, with clean separation between data fetching (tools) and reasoning (LLM).

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. Why should a `get_ohlcv` tool not have an `if price_change > 0: return "bullish"` branch inside it?

2. You are chunking an earnings transcript for RAG. Should you chunk by paragraph, Q&A pair, sentence, or something else? Why?

3. How does RAG retrieval output connect to the agent? What field type is it, and where does it go in the Signature?

4. Name the six canonical tools in the trade-maxxin tool inventory (from memory).

**Fast (read + exercise + mastery check):** 2 hours
**Deep (all readings in full + worked examples + extended exercise):** 4 hours

---

## M4 — Building a Single Analyst Agent with RAG

**Leverage rank: 4 (FAST-TRACK CORE — first real build)**

This module brings M1–M3 together into a complete, runnable swing-thesis analyst. This is the first real piece of trade-maxxin you will build.

#### Learning Objectives

After this module you can:
- Build a complete `SwingThesisAgent` following the verified implementation
- Wire RAG retrieval into the agent's input pipeline
- Run the agent end-to-end and inspect its structured output
- Explain why the `conviction` field replaces a `price_target` field

#### Core Concepts (the leverage 20%)

1. **The SwingThesisSignature** — The verified signature for swing analysis has inputs: `event_description`, `market_context`, `relevant_news`, `stance`. Outputs: `thesis` (the full argument), `key_evidence` (JSON list of 3–5 supporting items), `key_risks` (JSON list of 2–3 risks), `conviction` (float 0.0–1.0). There is deliberately no `price_target` field — a price target would make the LLM an oracle.

2. **Stance assignment** — The agent is given an assigned stance (`"Bull"` or `"Bear"`) and must argue that side. This is intentional: by forcing each agent to argue one direction, the system avoids confirmation bias and ensures both sides of every thesis are fully developed before a decision is made.

3. **Conviction vs price target** — `conviction` (0.0–1.0) tells the downstream system how strongly the agent believes its own argument. It is not a probability of the price going up — it is how defensible the argument is given the available evidence. A high-conviction bear thesis combined with a low-conviction bull thesis is a signal, not a price prediction.

4. **End-to-end flow** — The full flow for one agent run: (1) retrieve news via `search_news`; (2) retrieve relevant past analysis via `rag_query`; (3) assemble inputs (event, context, news, stance); (4) call `self.run(...)` and get structured output; (5) return the output dict.

5. **Config reads from `.env`** — The `ThesisAgentConfig` dataclass reads `LLM_PROVIDER` and `LLM_MODEL` from `os.environ`. The values come from the `.env` file. No model strings appear in the source code.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "SwingThesisAgent Implementation" section (the complete verified code block). This is the ground truth — build exactly this.
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — The "Swing Horizon: Multi-Agent Debate" section.

**External:**
- TradingAgents paper (arXiv:2412.20138) — Section 4 "Analyst Agents". Read how the four parallel analyst roles are defined and what each one's output format looks like. ~20 min.

#### Hands-On Build Exercise

**Build the complete SwingThesisAgent**

1. Create `workspaces/trade-maxxin/03-implementation/agents/swing_thesis_agent.py`

2. Implement `SwingThesisSignature` exactly as specified in `01-kaizen-agent-desk.md` — copy the field names and types precisely. Do not add a `price_target` field.

3. Implement `ThesisAgentConfig` as a dataclass that reads `LLM_PROVIDER` and `LLM_MODEL` from `os.environ`.

4. Implement `SwingThesisAgent(BaseAgent)` with an `argue(event, context, news, stance)` method.

5. Wire up the full pipeline in a `run_swing_analysis(event_description: str, market_context: str) -> dict` function:
   - Call `search_news(event_description)` to get news context
   - Call `rag_query(event_description, "swing_history")` to get past similar events
   - Combine into `relevant_news` string
   - Instantiate `SwingThesisAgent` with stance `"Bull"` and call `argue(...)`
   - Print the structured output

6. Add a `if __name__ == "__main__":` block with a test event (e.g. "Federal Reserve signals rate cut pause") and run it.

7. Verify the output has all four required fields: `thesis`, `key_evidence`, `key_risks`, `conviction`.

**Expected outcome:** A runnable agent that produces a structured bull thesis for any input event, with conviction score and explicit risks — ready to be paired with a bear agent in M5.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. Why is there no `price_target` field in `SwingThesisSignature`? What does `conviction` mean instead?

2. What is the purpose of assigning a `stance` to the agent rather than letting it decide which direction to argue?

3. Walk through the five steps of the end-to-end flow (from "receive an event description" to "return structured output") without looking at the code.

4. A colleague's SwingThesisAgent has `model_name="gpt-4-turbo"` in its config. Identify the violation and write the correct one-line fix.

**Fast (read + exercise + mastery check):** 3 hours
**Deep (all readings in full + worked examples + extended exercise):** 6 hours

---

## M5 — Multi-Agent Orchestration: The Debate Pattern

**Leverage rank: 5 (FAST-TRACK CORE — second real build)**

The debate pattern is the core architectural pattern of the trade-maxxin desk. Two agents argue opposite sides; a facilitator synthesises the debate; a risk officer stress-tests the conclusion. This module builds that system.

#### Learning Objectives

After this module you can:
- Build a two-agent debate using `WorkflowBuilder` and `LocalRuntime`
- Connect multiple `LLMAgentNode` instances with typed connections
- Add a facilitator node using `IterativeLLMAgentNode`
- Execute the workflow with `runtime.execute(workflow.build())`

#### Core Concepts (the leverage 20%)

1. **WorkflowBuilder is the orchestration primitive** — In the Kailash Core SDK, multi-agent workflows are built with `WorkflowBuilder`. You add nodes with `wf.add_node("NodeType", "node_id", {"param": "value"})` and connect them with `wf.add_connection("source_id", "output_field", "target_id", "input_field")`.

2. **Registered node strings** — The correct node type strings are: `"LLMAgentNode"` (single-shot LLM call), `"IterativeLLMAgentNode"` (multi-round with self-refinement), `"A2AAgentNode"` (agent-to-agent), `"A2ACoordinatorNode"` (coordination hub). The string `"KaizenAgent"` does not exist — it is a phantom from earlier research.

3. **Canonical execution pattern** — ALWAYS: `results, run_id = runtime.execute(workflow.build())`. NEVER: `workflow.execute(runtime)`. The runtime executes the workflow; the workflow does not execute the runtime.

4. **The debate workflow shape** — The verified swing decision workflow has: (1) three parallel information agents (news, sentiment, market data) feeding into a context synthesiser; (2) two thesis agents (bull, bear) reading the synthesised context; (3) an `IterativeLLMAgentNode` facilitator that reads both theses and runs up to 3 debate rounds; (4) a risk officer that reads the facilitator's output. This is the full debate pipeline.

5. **`IterativeLLMAgentNode` for facilitation** — The facilitator runs multiple rounds of deliberation. It receives the bull thesis and bear thesis, identifies the strongest points from each, probes the weakest assumptions, and converges on a position. `max_iterations: 3` is the standard setting.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "Corrected Swing Decision Workflow" section (the full `WorkflowBuilder` code block using registered node strings).
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — The "Swing Horizon: Multi-Agent Debate" and "Analysis Layer" sections.

**External:**
- TradingAgents paper (arXiv:2412.20138) — Section 5 "Bull and Bear Researcher Agents" and Section 6 "Trading Agent and Risk Team". Focus on the facilitation mechanism and how the fund manager integrates risk team output. ~30 min.

#### Hands-On Build Exercise

**Build a 2-agent bull-bear debate with facilitator**

1. Create `workspaces/trade-maxxin/03-implementation/workflows/swing_debate.py`

2. Implement `build_swing_debate_workflow() -> WorkflowBuilder`:
   - Add a `"LLMAgentNode"` with id `"bull_thesis"` and a prompt that instructs the LLM to argue the bull case given the provided context
   - Add a `"LLMAgentNode"` with id `"bear_thesis"` and a prompt that instructs the LLM to argue the bear case
   - Add an `"IterativeLLMAgentNode"` with id `"facilitator"`, `max_iterations: 3`, and a prompt instructing it to identify the strongest argument from each side, probe weaknesses, and reach a verdict with stated confidence
   - Connect: `bull_thesis.response` → `facilitator.bull`; `bear_thesis.response` → `facilitator.bear`

3. In a `run_debate(event: str, context: str)` function:
   - Retrieve news for the event using your tools from M3
   - Build the workflow
   - Execute it: `results, run_id = LocalRuntime().execute(workflow.build())`
   - Print the facilitator's output

4. Run a test debate on a sample macro event.

5. Inspect the facilitator output: does it identify the strongest argument, probe weaknesses, and reach a verdict? If the output is vague, refine the facilitator prompt.

**Expected outcome:** A working two-agent debate that produces a structured facilitator verdict, demonstrating that the LLM can resolve genuine uncertainty between two opposing positions.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. Write the correct Python code to execute a workflow (one line, from memory).

2. What is `IterativeLLMAgentNode` used for in the debate workflow, and what does `max_iterations: 3` control?

3. A colleague writes `wf.add_node("KaizenAgent", "bull")`. What is wrong with this?

4. What is the shape of the full swing decision workflow? Name the node types in order from information ingestion to final output.

**Fast (read + exercise + mastery check):** 3 hours
**Deep (all readings in full + worked examples + extended exercise):** 6 hours

---

## M6 — Agent Memory Architecture: FinMem → Kaizen

**Leverage rank: 6 (FAST-TRACK CORE)**

An agent without memory repeats the same mistakes. This module teaches the three-layer memory system from the FinMem paper and shows how it maps to Kaizen's verified memory APIs.

#### Learning Objectives

After this module you can:
- Explain the three FinMem memory layers and what each one stores
- Map each FinMem layer to the correct Kaizen memory API
- Write to agent memory after a completed analysis
- Read relevant past episodes before starting a new analysis

#### Core Concepts (the leverage 20%)

1. **The three FinMem layers** — FinMem organises agent memory into three tiers based on how quickly information decays: Shallow (intraday observations, high decay — gone within hours), Intermediate (swing-level observations, medium decay — persist for days to weeks), Deep (thematic and position-level knowledge, low decay — persist for months). Each trading horizon in trade-maxxin maps to one layer.

2. **The five memory types in Kaizen** — The verified Kaizen memory APIs are: `HotMemoryTier` (fast, in-memory, current session), `WarmMemoryTier` (medium-term, persisted), `ColdMemoryTier` (long-term, persisted), `VectorMemory` (semantic search over past episodes), `KnowledgeGraphMemory` (relationship-structured knowledge), `SharedMemoryPool` (cross-agent shared state).

3. **The mapping** — Working memory → `HotMemoryTier` + `BufferMemory`. Shallow episodic (intraday) → `WarmMemoryTier` + `VectorMemory` with high decay. Intermediate episodic (swing) → `WarmMemoryTier` + `VectorMemory` with medium decay. Deep episodic (thematic) → `ColdMemoryTier` + `VectorMemory` with low decay. Semantic knowledge → `KnowledgeGraphMemory`. Cross-agent state → `SharedMemoryPool`.

4. **SharedMemoryPool for agent coordination** — When a swing thesis agent writes its analysis, it writes to the `SharedMemoryPool` so the risk officer can read it. This is the cross-agent communication channel. The write uses `self.write_to_memory(content, tags, importance)` and the read uses `desk_pool.read_relevant(agent_id, tags, exclude_own=True, limit=5)`.

5. **Decay and relevance** — Memory retrieval is not just a search — it weights results by recency and importance. An episodic memory from three months ago with high importance may rank higher than one from yesterday with low importance. The `importance` parameter on writes controls this.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — The "Memory Architecture" section (the FinMem layer descriptions and the outcome embargo section).
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "Memory Architecture: FinMem → Kaizen Mapping" section (the five-row mapping table and the SharedMemoryPool usage code).

**External:**
- FinMem paper (arXiv:2311.13743) — Read Sections 3.3–3.5 (memory module, retrieval, and the three-layer architecture). The key insight is how the three layers have different retrieval weights and decay rates. ~40 min.
- Reflexion paper (Shinn et al., 2023) — Read the abstract and Section 3 (the Reflexion method). Focus on how episodic memory from past failures is used to improve future performance. ~20 min.

#### Hands-On Build Exercise

**Add memory to your SwingThesisAgent**

1. Update `workspaces/trade-maxxin/03-implementation/agents/swing_thesis_agent.py`:

2. After the `argue()` method completes and returns a thesis, add a `remember(thesis_record: dict)` method that writes the thesis to the agent's memory using `self.write_to_memory(content=thesis_record, tags=["swing", event_type], importance=conviction_score)`.

3. Before the `argue()` method calls `self.run(...)`, add a `recall(event: str) -> str` method that reads relevant past episodes using `VectorMemory` and returns them as a formatted string to include in the agent's context.

4. Update the `run_swing_analysis` function to:
   - Call `recall(event)` before the agent runs and include past episodes in the `market_context` input
   - Call `remember(result)` after the agent runs to store the new analysis

5. Run the analysis twice on the same event and verify that the second run includes the first run's result as context.

**Expected outcome:** An agent that learns from its own previous analyses — the second run produces better-informed output because it has access to what it said previously.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. The three FinMem memory layers are Shallow, Intermediate, and Deep. What does each one store, and what is the approximate decay timescale for each?

2. Which Kaizen memory class would you use to share the risk officer's assessment with the portfolio manager agent?

3. You write a memory entry with `importance=0.3`. Three days later, you write another with `importance=0.9`. Which one is more likely to be retrieved first, and why?

4. What is the difference between `VectorMemory` and `KnowledgeGraphMemory` in terms of what they are good for?

**Fast (read + exercise + mastery check):** 2 hours
**Deep (all readings in full + worked examples + extended exercise):** 4 hours

---

## M7 — The Oracle Fallacy and Outcome Embargo

**Leverage rank: 7 (DEEP SET)**

This module addresses the most dangerous memory bug in agentic trading: accidentally teaching your agent about the future. This is the oracle fallacy at the memory layer.

#### Learning Objectives

After this module you can:
- Explain what the oracle fallacy is and why it corrupts episodic memory
- Implement an outcome embargo wrapper that prevents future information leakage
- Write memory retrieval that filters by `available_from` timestamp

#### Core Concepts (the leverage 20%)

1. **The oracle fallacy in memory** — When an agent writes a memory entry after a trade closes, that entry contains post-hoc information: "I bought EURUSD and it went up 1.2% over three days." If the agent can retrieve this memory when making future decisions, it has inadvertently seen the future — because the outcome was written after the event, not before.

2. **Outcome embargo** — The fix is to embargo outcome information: a memory entry written at trade close must not be retrievable until the embargo period has passed. The implementation stamps each memory write with `available_from = trade_close_timestamp + embargo_k`, where `embargo_k` is a buffer period (typically 1–5 trading days). Retrieval filters by `available_from <= query_timestamp`.

3. **Two separate memory writes** — The clean pattern is: (1) write the *thesis* at thesis-formation time (before the trade) — this is immediately retrievable; (2) write the *outcome* at trade close — this has the embargo timestamp. The thesis memory tells future agents what you thought; the outcome memory tells future agents what happened. Only the thesis is immediately available for retrieval.

4. **Why this matters for backtesting** — If you train or evaluate your agent on historical data and your memory system leaks outcomes, your backtest results will be optimistic. The agent appears to perform well because it has access to information that was not available at decision time.

5. **The Agentic Trading Survey's warning** — The survey (arXiv:2605.19337) documents that most published agentic trading systems do not implement outcome embargo and therefore suffer from look-ahead bias in their results.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — The "Memory Architecture: Outcome Embargo" section.
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "Open Items" section noting outcome embargo as a required build.

**External:**
- Agentic Trading Survey (arXiv:2605.19337) — Section 4.2 "Data Leakage and Look-Ahead Bias". Read carefully — this is a primary source for why outcome embargo is not optional. ~20 min.

#### Hands-On Build Exercise

**Implement the outcome embargo wrapper**

1. Create `workspaces/trade-maxxin/03-implementation/memory/outcome_embargo.py`

2. Implement `write_thesis_memory(agent, thesis: dict, event: str, timestamp: datetime)`:
   - Writes the thesis to memory immediately with `available_from = timestamp`
   - Tags with `["thesis", "swing", event]`

3. Implement `write_outcome_memory(agent, outcome: dict, trade_close: datetime, embargo_days: int = 3)`:
   - Computes `available_from = trade_close + timedelta(days=embargo_days)`
   - Writes the outcome with this future `available_from` timestamp
   - Tags with `["outcome", "swing"]`

4. Implement `retrieve_available_memories(agent, query: str, query_timestamp: datetime, top_k: int = 5) -> list`:
   - Retrieves memories where `available_from <= query_timestamp`
   - Filters out embargoed outcomes
   - Returns the top-k results

5. Test the embargo: write a thesis and an outcome at the same timestamp. Retrieve immediately — only the thesis should appear. Advance the timestamp by 4 days and retrieve again — both should appear.

**Expected outcome:** A memory system that correctly separates what the agent knew before the trade from what it learned after, preventing look-ahead bias.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. An agent writes an outcome memory entry after a trade closes: "Bought EURUSD at 1.0850, exited at 1.0920, +70 pips." Why is this dangerous if it is immediately retrievable?

2. What is the `available_from` field, and how does it solve the oracle fallacy?

3. At what point in time should a thesis memory be written, and what should it contain?

4. Name one published finding that quantifies how much look-ahead bias affects agentic trading results.

**Fast (read + exercise + mastery check):** 1.5 hours
**Deep (all readings in full + worked examples + extended exercise):** 3 hours

---

## M8 — The EVOLVE Loop: Strategy Generation with LLMs

**Leverage rank: 8 (DEEP SET)**

The EVOLVE loop is how the desk generates new strategies. LLMs propose hypotheses; classical backtests evaluate them; winners survive. This module builds that loop.

#### Learning Objectives

After this module you can:
- Describe the 8-stage EVOLVE loop and the role of LLMs at each stage
- Build the evolution cycle workflow using `WorkflowBuilder`
- Explain the EVOLVE-BLOCK-START/END marker pattern from MadEvolve
- Distinguish between strategy ideation (LLM) and strategy evaluation (classical)

#### Core Concepts (the leverage 20%)

1. **The 8-stage EVOLVE loop** — The verified evolution cycle is: (1) StrategyIdeator (LLM, iterative) → (2) HypothesisCritic (LLM, single-shot) → (3) StrategyCoder (classical executor) → (4) Backtester (classical, NautilusTrader) → (5) PostMortemAnalyst (LLM) → (6) memory update → (7) fitness evaluation (GT-Score) → (8) selection and mutation.

2. **LLMs as mutation operators** — The MadEvolve paper (arXiv:2605.23007) shows that LLMs can serve as intelligent mutation operators in evolutionary strategy search. Instead of random parameter mutation, the LLM proposes targeted mutations based on understanding *why* a strategy failed — this is qualitatively better than random search.

3. **EVOLVE-BLOCK-START/END markers** — The MadEvolve pattern marks which parts of the strategy code are subject to LLM mutation. The LLM only modifies code inside these markers, leaving the scaffold (data loading, execution engine calls) untouched. This keeps mutations focused and prevents the LLM from breaking the infrastructure.

4. **The StrategyIdeatorSignature** — The ideator receives: `regime_context` (current market regime), `recent_shallow_memory` (recent intraday observations), `recent_intermediate_memory` (swing-level observations), `deep_semantic_knowledge` (long-term thematic knowledge). It outputs: `hypothesis` (the strategy concept), `entry_conditions`, `exit_conditions`, `risk_rules`, `param_ranges`, `expected_regime`.

5. **Evaluation is classical, not LLM** — The backtester uses NautilusTrader with point-in-time data (no look-ahead bias in historical prices) and evaluates fitness using GT-Score (covered in M9). The LLM never evaluates the backtest results numerically — it reads the results and provides qualitative interpretation via the PostMortem analyst.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/01-research/12-evolve-mechanism.md` — The full "EVOLVE Loop" and "StrategyIdeatorSignature" sections. Read the complete 8-stage description.
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "Evolution Cycle Workflow" code block.

**External:**
- MadEvolve paper (arXiv:2605.23007) — Abstract, Section 2 (LLMs as mutation operators), and Section 3 (MAP-Elites + Island model). Focus on the EVOLVE-BLOCK-START/END pattern. ~40 min.

#### Hands-On Build Exercise

**Build the evolution cycle workflow**

1. Create `workspaces/trade-maxxin/03-implementation/workflows/evolution_cycle.py`

2. Implement `build_evolution_cycle() -> WorkflowBuilder` following the verified code in `01-kaizen-agent-desk.md`:
   - Add `"IterativeLLMAgentNode"` for `strategy_ideator` (`max_iterations: 4`)
   - Add `"LLMAgentNode"` for `hypothesis_critic`
   - Add `"PythonCodeExecutorNode"` for `strategy_coder` (`param_budget_cap: 20`)
   - Add `"PythonCodeExecutorNode"` for `backtester` (`fitness_fn: "gt_score"`)
   - Add `"LLMAgentNode"` for `postmortem_analyst`
   - Wire the connections in sequence

3. Write a short prompt for the `strategy_ideator` system prompt (5–10 sentences) that:
   - Instructs it to reason about market regime and memory before proposing a hypothesis
   - Explicitly forbids price prediction ("Do not predict whether prices will go up or down")
   - Asks for entry conditions, exit conditions, risk rules, and parameter ranges

4. Write a short prompt for the `hypothesis_critic` (3–5 sentences) that:
   - Checks the hypothesis against known overfitting patterns
   - Asks: "Does this strategy have a clear reason why it should work that is not curve-fitted to past data?"

5. Run the workflow with a sample regime description and memory context. Inspect the hypothesis and critic feedback.

**Expected outcome:** A working evolution cycle that produces strategy hypotheses with explicit entry/exit conditions and a critic assessment — the beginning of an automated strategy discovery system.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. What are the 8 stages of the EVOLVE loop in order?

2. What is the purpose of the EVOLVE-BLOCK-START/END markers? What happens to code outside those markers?

3. In the evolution cycle, who evaluates strategy performance numerically — the LLM or the classical layer? Why?

4. What three types of memory does the StrategyIdeator receive as input, and why does it need all three?

**Fast (read + exercise + mastery check):** 3 hours
**Deep (all readings in full + worked examples + extended exercise):** 6 hours

---

## M9 — GT-Score and Anti-Overfitting Discipline

**Leverage rank: 9 (DEEP SET)**

Raw Sharpe ratios encourage overfitting. GT-Score is the multi-factor fitness metric that penalises fragile strategies and rewards generalisation. This module teaches the metric and wires it into the backtest pipeline.

#### Learning Objectives

After this module you can:
- Compute GT-Score from backtest results
- Explain why GT-Score outperforms raw Sharpe for strategy selection
- Apply the three-stage capital throttling protocol for live strategies
- Identify the walk-forward validation parameters for trade-maxxin

#### Core Concepts (the leverage 20%)

1. **The GT-Score formula** — `GT-Score = (μ · ln(z) · r²) / σ_d` where: `μ` is annualised return, `z` is the number of trades (penalises data mining on few trades), `r²` is the coefficient of determination of the equity curve (rewards smooth, predictable growth), `σ_d` is drawdown volatility (penalises erratic drawdowns). A strategy with high Sharpe but few trades and an erratic drawdown will score poorly.

2. **Why Sharpe alone fails** — A strategy can be optimised to maximise Sharpe on in-sample data by finding parameter combinations that happen to fit historical noise. GT-Score's `ln(z)` term penalises strategies with too few trades to be statistically meaningful, and `r²` penalises strategies that only work in specific conditions.

3. **Walk-forward validation windows** — Trade-maxxin uses: 3-year training window / 6-month validation window / 6-month test window, rolling forward one quarter at a time. A strategy must pass all three windows before it is considered for live deployment.

4. **The three capital throttling stages** — Stage 1 (early warning): Sharpe declining from peak → reduce position size by 50%. Stage 2 (concern): negative returns over 30 consecutive trading days → halt new position entries. Stage 3 (retirement): negative returns over 60 consecutive trading days → retire strategy from live trading and return capital to pool.

5. **GT-Score 98% improvement** — The GT-Score paper (arXiv:2602.00080) reports that strategies selected by GT-Score show 98% better out-of-sample generalisation ratio versus strategies selected by raw Sharpe. This is the empirical justification for using it.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/01-research/12-evolve-mechanism.md` — The "GT-Score" section and the "Capital Throttling Stages" section.
- `workspaces/trade-maxxin/01-analysis/01-research/12-evolve-mechanism.md` — The "Walk-Forward Validation" section.

**External:**
- GT-Score paper (arXiv:2602.00080) — Abstract, Section 2 (the formula derivation), and Section 4 (empirical results). The 98% generalisation improvement result is in Section 4. ~30 min.

#### Hands-On Build Exercise

**Implement the GT-Score function**

1. Create `workspaces/trade-maxxin/03-implementation/evaluation/gt_score.py`

2. Implement `compute_gt_score(returns: list[float], trades: list[dict]) -> float`:
   - Compute `μ` (annualised mean return from the returns series)
   - Compute `z` (number of completed trades)
   - Compute `r²` (coefficient of determination of the equity curve; you can approximate as 1 minus the ratio of residual variance to total variance of the cumulative returns)
   - Compute `σ_d` (standard deviation of drawdown series — compute drawdown at each step as distance from the running peak)
   - Return `(μ * math.log(z) * r_squared) / sigma_d` — handle edge cases (z < 1, sigma_d = 0)

3. Write a `compare_strategies(strategy_results: list[dict]) -> list[dict]` function that:
   - Takes a list of backtest result dicts (each with `returns` and `trades` fields)
   - Adds a `gt_score` field to each
   - Returns the list sorted by `gt_score` descending

4. Test with three synthetic strategies:
   - Strategy A: high Sharpe, but only 8 trades — should score poorly
   - Strategy B: moderate Sharpe, 200 trades, smooth equity curve — should score well
   - Strategy C: high Sharpe, 150 trades, but erratic drawdowns — should score moderately

5. Verify that Strategy B ranks highest, demonstrating that GT-Score rewards generalisation over curve-fitting.

**Expected outcome:** A working GT-Score implementation that correctly ranks strategies by expected out-of-sample generalisation, penalising data-mining on few trades and erratic drawdowns.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. Write the GT-Score formula from memory and explain what each variable penalises or rewards.

2. A strategy has Sharpe 2.1 with 6 completed trades over 3 years. Why does GT-Score penalise this relative to a strategy with Sharpe 1.4 and 250 trades?

3. What happens at Stage 2 of the capital throttling protocol, and what must be true for 30 consecutive trading days to trigger it?

4. What are the walk-forward validation windows (train/validate/test lengths) and how often do they roll forward?

**Fast (read + exercise + mastery check):** 2 hours
**Deep (all readings in full + worked examples + extended exercise):** 4 hours

---

## M10 — PostMortem Self-Critique: Reflexion Pattern

**Leverage rank: 10 (DEEP SET)**

After a losing trade, the desk should learn from the failure — not just record it. This module teaches the self-critique loop that converts losing trades into memory updates that improve future reasoning.

#### Learning Objectives

After this module you can:
- Implement the `PostMortemSignature` for structured failure analysis
- Classify failures into the canonical taxonomy (thesis error, timing error, regime error, execution error)
- Write memory updates that encode actionable regime lessons
- Connect the postmortem loop into the evolution cycle

#### Core Concepts (the leverage 20%)

1. **The PostMortemSignature** — After a losing trade, the PostMortem agent receives the trade record (entry, exit, P&L, market context at entry). It produces: `failure_type` (one of: thesis_error, timing_error, regime_misread, execution_error, black_swan), `root_cause` (the specific reason this trade failed), `regime_lesson` (what market condition to watch for), `memory_update` (a structured fact to write to deep memory), `hypothesis_refinement` (how to adjust the strategy hypothesis generator).

2. **Reflexion-style learning** — The Reflexion paper (Shinn et al., 2023) shows that LLM agents can improve by explicitly reflecting on past failures and storing those reflections in accessible memory. The key is that the reflection must be *specific and actionable* — "the thesis was wrong" is not useful; "the thesis failed because earnings guidance was revised down two days after entry, which historical analysis shows happens in 30% of rate-sensitive events" is useful.

3. **Memory update format** — The `memory_update` output is a structured dict with: `lesson` (one sentence), `trigger` (what market condition), `expected_outcome` (what this condition predicts), `confidence` (0.0–1.0), `evidence` (the failed trade as supporting evidence). This goes into the agent's deep memory with low decay.

4. **Failure taxonomy** — The five failure types create a structured classification: thesis errors (the fundamental analysis was wrong), timing errors (the thesis was right but entry was too early or late), regime misreads (the market was in a different regime than assumed), execution errors (the strategy logic was correct but implementation failed), black swans (unforeseeable events).

5. **Hypothesis refinement** — The `hypothesis_refinement` output feeds back into the StrategyIdeator's memory. If timing errors dominate, the ideator should start generating hypotheses with tighter timing constraints. This is the feedback loop that makes the system improve over time.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/01-research/12-evolve-mechanism.md` — The "PostMortemSignature" section and the "Self-Critique Loop" section.
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "PostMortemAgent in the Evolution Cycle" section.

**External:**
- Reflexion paper (Shinn et al., 2023, arXiv:2303.11366) — Read the full paper (~20 pages). This is the foundational work for this pattern. Pay special attention to Section 4 (the verbal reinforcement learning framework) and the AlfWorld results. ~1 hour.

#### Hands-On Build Exercise

**Build the PostMortemAgent**

1. Create `workspaces/trade-maxxin/03-implementation/agents/postmortem_agent.py`

2. Implement `PostMortemSignature` with inputs: `trade_record: str` (JSON of the trade), `thesis_at_entry: str` (what the agent thought before the trade), `market_context_at_entry: str`, `market_context_at_exit: str`. Outputs: `failure_type: str`, `root_cause: str`, `regime_lesson: str`, `memory_update: str` (JSON dict), `hypothesis_refinement: str`.

3. Implement `PostMortemAgent(BaseAgent)` with an `analyse_loss(trade_record: dict, thesis: str, context_at_entry: str, context_at_exit: str) -> dict` method.

4. Write a test with a sample losing trade (e.g. "bought EURUSD bullish thesis on Fed meeting; exited -1.5% after hawkish surprise"):
   - Construct a plausible `thesis_at_entry` (the bull thesis from M4)
   - Provide market context at entry (bullish regime, weak USD expectations) and at exit (hawkish surprise, USD surge)
   - Run the PostMortem agent
   - Inspect the `failure_type`, `root_cause`, and `regime_lesson`

5. Take the `memory_update` output and write it to the agent's deep memory using your outcome embargo wrapper from M7.

**Expected outcome:** A structured postmortem analysis of a losing trade that produces an actionable memory update, ready to inform future strategy generation.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. What are the five failure types in the PostMortem taxonomy? Give a one-sentence example of each.

2. What is the difference between `root_cause` and `regime_lesson` in the PostMortemSignature output?

3. How does the Reflexion paper describe the "verbal reinforcement" mechanism? What replaces the gradient update?

4. The `hypothesis_refinement` output feeds into which component of the EVOLVE loop, and how does it improve future strategy generation?

**Fast (read + exercise + mastery check):** 2 hours
**Deep (all readings in full + worked examples + extended exercise):** 4 hours

---

## M11 — HITL Autonomy Ladder

**Leverage rank: 11 (DEEP SET)**

The desk should not trade live on its first day. This module teaches the four-level autonomy ladder and the human-in-the-loop gate that governs how much the desk can do without approval.

#### Learning Objectives

After this module you can:
- Implement the four autonomy levels (paper only, HITL required, bounded autonomous, full autonomous)
- Use `HumanInLoopStrategy` and `BaseAgent.ask_user_question()` correctly
- Build a HITL gate that escalates to human approval when needed
- Explain why the autonomy ladder exists and how to progress up it

#### Core Concepts (the leverage 20%)

1. **The four autonomy levels** — `PAPER_ONLY`: all trade proposals are logged but never executed — for paper trading and validation. `HITL_REQUIRED`: every trade requires explicit human approval before execution. `BOUNDED_AUTONOMOUS`: trades within pre-approved limits (size, instrument, loss) execute automatically; trades outside limits escalate to human. `FULL_AUTONOMOUS`: all trades execute automatically within the defined operating envelope.

2. **HumanInLoopStrategy + ask_user_question** — The verified HITL mechanism uses `HumanInLoopStrategy` as the strategy parameter on `BaseAgent`, and `self.ask_user_question(question, options, timeout)` to pause and wait for human input. The timeout (e.g. `3600.0` seconds) defines how long to wait before the proposal expires.

3. **The phantom APIs to avoid** — `NexusHITLGate` and `HITLNode` do not exist in the installed packages. The correct mechanism is `HumanInLoopStrategy` + `ask_user_question`. The framework mapping file documents this correction.

4. **Decision packet format** — When escalating to human, the HITL gate sends a structured decision packet: the proposed trade, the reasoning (thesis + conviction), the risk metrics (max loss, position size), and the current autonomy level context. The human approves, rejects, modifies, or defers.

5. **Progressing up the ladder** — The correct progression is: start at `PAPER_ONLY` for at least one full month of clean paper trading results; advance to `HITL_REQUIRED` after paper results meet minimum criteria (Sharpe > 0.8, max drawdown < 8%); advance to `BOUNDED_AUTONOMOUS` after three months of consistent HITL results; `FULL_AUTONOMOUS` only after sustained performance over at least six months.

#### Primary Readings

**KB files:**
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` — The "HITLGateAgent (Corrected)" section (the complete implementation using `HumanInLoopStrategy` and `ask_user_question`).
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — The "HITL Gate" and "Autonomy Levels" sections.

**External:**
- No specific paper for this module. The HITL pattern is trade-maxxin-specific. Instead, read the Nexus documentation (`pip show kailash-nexus; python -c "import nexus; help(nexus)"`) to understand the deployment context. ~20 min.

#### Hands-On Build Exercise

**Implement the HITLGateAgent**

1. Create `workspaces/trade-maxxin/03-implementation/agents/hitl_gate_agent.py`

2. Implement the `AutonomyLevel` enum with four values: `PAPER_ONLY`, `HITL_REQUIRED`, `BOUNDED_AUTONOMOUS`, `FULL_AUTONOMOUS`.

3. Implement `HITLGateAgent(BaseAgent)` following the verified implementation in `01-kaizen-agent-desk.md`:
   - Use `HumanInLoopStrategy()` as the strategy parameter
   - Implement `gate(proposal: dict) -> dict`
   - For `PAPER_ONLY`: return `{"decision": "logged", "executed": False}` immediately
   - For `HITL_REQUIRED`: format the proposal into a readable decision packet and call `self.ask_user_question(...)` with options `["APPROVE", "REJECT", "MODIFY", "DEFER"]` and 1-hour timeout
   - For `BOUNDED_AUTONOMOUS`: auto-approve if within limits; escalate if not

4. Implement `_within_limits(proposal: dict) -> bool` that checks position size ≤ 2% of capital and instrument is in the approved list.

5. Test the gate at `PAPER_ONLY` level — verify proposals are logged but never executed. Then test at `HITL_REQUIRED` level — the gate should pause and wait for your input.

**Expected outcome:** A working HITL gate that can operate at any of the four autonomy levels, correctly logging, escalating, or auto-approving trades depending on the configured level and proposal characteristics.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. What is the difference between `HITL_REQUIRED` and `BOUNDED_AUTONOMOUS`? In what situation does `BOUNDED_AUTONOMOUS` escalate to human approval?

2. Two phantom APIs appear in the research notes. Name them and name the correct replacements.

3. A colleague proposes jumping straight from paper trading to `FULL_AUTONOMOUS` after two weeks of good paper results. What is the correct progression and why?

4. What happens if the human does not respond within the `timeout` period in `ask_user_question`? What should your code do in that case?

**Fast (read + exercise + mastery check):** 2 hours
**Deep (all readings in full + worked examples + extended exercise):** 3 hours

---

## CAPSTONE — Full Swing Desk: Putting It All Together

This capstone integrates everything from M1–M11 into a complete, end-to-end swing trading desk with multi-agent debate, memory, self-critique, HITL gating, and a first evolution cycle.

#### Capstone Objectives

After completing this capstone you have:
- A running swing analysis pipeline from information ingestion to trade proposal
- A working two-agent debate with facilitator and risk officer
- Memory with outcome embargo wired into the pipeline
- A postmortem agent that analyses losing trades and writes memory updates
- A HITL gate at `PAPER_ONLY` level gating all proposals
- One completed EVOLVE cycle that proposes and backtests one strategy hypothesis

#### What You Build

**Phase 1 — Information Layer (1 hour)**

Assemble the information pipeline:
- `news_analyst.py` from M2/M3: retrieves and analyses news
- `search_news` and `rag_query` tools from M3
- The pipeline retrieves relevant news for a given instrument and event

**Phase 2 — Debate Layer (1 hour)**

Wire the debate workflow:
- `swing_thesis_agent.py` from M4: two instances (bull and bear)
- `swing_debate.py` from M5: the full debate workflow with facilitator
- Run a complete debate on one real event (e.g. a recent central bank announcement)
- Inspect the facilitator's verdict and conviction score

**Phase 3 — Memory and Postmortem (1 hour)**

Wire the memory pipeline:
- `outcome_embargo.py` from M7: write theses immediately, embargo outcomes
- `postmortem_agent.py` from M10: analyse one losing trade (use the synthetic losing trade from M10's exercise)
- Write the postmortem's memory update to deep memory
- Retrieve relevant past episodes at the start of the next debate run

**Phase 4 — HITL Gate and Paper Trading (30 min)**

Add the autonomy gate:
- `hitl_gate_agent.py` from M11 at `PAPER_ONLY` level
- Route every trade proposal from the debate through the gate
- Verify all proposals are logged but not executed

**Phase 5 — First EVOLVE Cycle (30 min)**

Run one iteration of the evolution cycle:
- Use `evolution_cycle.py` from M8
- Provide the market regime and your accumulated memory as input to the ideator
- Let the ideator propose one strategy hypothesis
- Run the hypothesis through the critic
- Inspect the hypothesis and critic feedback

#### Mastery Gate

Before declaring the capstone complete, answer these five questions from memory:

1. Draw the full architecture of the swing desk: list every component, what it does, and what it connects to. Include the information layer, debate layer, memory layer, HITL gate, and evolution cycle.

2. Where exactly in the pipeline does the LLM-first principle get enforced? Name three specific places where classical logic takes over from LLM reasoning.

3. If the facilitator's verdict comes back with conviction 0.3 (low confidence), what should the downstream risk officer do, and why?

4. What is the correct execution pattern for running the swing debate workflow? Write the two critical lines from memory.

5. You have been running the desk on paper for four weeks. The paper Sharpe is 1.2 and maximum drawdown is 5%. Are you ready to advance to `HITL_REQUIRED`? What criteria determine when you can advance?

**Fast (phases 1–5 + mastery gate):** 4 hours
**Deep (full build with extended prompts, real news data, multiple evolution cycles):** 8 hours

---

## Reference: Key Papers

| Paper | What It Teaches | Where Used |
|-------|-----------------|------------|
| TradingAgents (arXiv:2412.20138) | Multi-agent firm architecture; 4 analysts + 3-agent risk team | M1, M5 |
| FinMem (arXiv:2311.13743) | 3-layer memory with decay; retrieval weighting | M6 |
| MadEvolve (arXiv:2605.23007) | LLMs as mutation operators; EVOLVE-BLOCK markers | M8 |
| GT-Score (arXiv:2602.00080) | Anti-overfitting fitness metric | M9 |
| Reflexion (arXiv:2303.11366) | Verbal reinforcement; failure-based memory updates | M10 |
| Agentic Trading Survey (arXiv:2605.19337) | Look-ahead bias; oracle fallacy; outcome embargo | M1, M7 |

## Reference: Verified Kaizen API Quick-Reference

The following APIs are confirmed installed in `kailash-kaizen 2.3.0`. Use only these.

```
[INSTALLED] BaseAgent, Signature, InputField, OutputField
[INSTALLED] SingleShotStrategy, MultiCycleStrategy, HumanInLoopStrategy
[INSTALLED] ask_user_question(question, options, timeout)
[INSTALLED] SharedMemoryPool, HotMemoryTier, WarmMemoryTier, ColdMemoryTier
[INSTALLED] VectorMemory, KnowledgeGraphMemory
[INSTALLED] GeneticOptimizationStrategy, FeedbackSystem, LearningEngine

[PHANTOM — do not exist]
Pipeline.debate(), Pipeline.consensus()
"KaizenAgent" (node string)
NexusHITLGate, HITLNode
GovernedSupervisor, Delegate
```

## Reference: Core SDK Node Strings

Use these exact strings in `wf.add_node(...)`:

```
"LLMAgentNode"
"IterativeLLMAgentNode"
"A2AAgentNode"
"A2ACoordinatorNode"
"SharedMemoryPoolNode"
"SelfOrganizingAgentNode"
"TeamFormationNode"
"ConvergenceDetectorNode"
"SolutionEvaluatorNode"
"PythonCodeExecutorNode"
```

## Reference: Canonical Execution Pattern

```python
from kailash.workflow.builder import WorkflowBuilder
from kailash.runtime.local import LocalRuntime

wf = WorkflowBuilder()
# ... add nodes and connections ...
runtime = LocalRuntime()
results, run_id = runtime.execute(wf.build())  # ALWAYS this order
# NEVER: wf.execute(runtime)
```
