# Research: LLM Agent Architecture for the Multi-Asset Trading Desk

**Domain:** llm-agent-architecture
**Date:** 2026-06-25
**Scope:** Multi-agent trading desk design — role specialization, debate/consensus, memory, RAG,
tool-use, HITL gates, orchestration workflow, and Kailash Kaizen mapping.

---

## 1. The Governing Principle: LLMs Do the Reasoning, Tools Are Dumb Endpoints

Before any architecture discussion, the locked AI philosophy must frame everything:

> **LLMs do NOT predict prices.** LLM agents own the fuzzy/unstructured/strategic layer
> (information synthesis, hypothesis generation, regime reasoning, desk orchestration,
> strategy evolution). Classical AI owns the fast/numeric/disciplined layer (signal
> extraction, sizing, risk, portfolio optimization, execution).

This principle is not aesthetic — it is structural. It determines what every agent in the
desk is allowed to do:

- An LLM agent reading a Fed statement and reasoning about rate-regime implications = correct.
- An LLM agent predicting "BTC will go up 3% today" and sizing a position from that = wrong.
- A classical signal node computing an RSI crossover and returning a numeric score = correct.
- A classical signal node "deciding" whether to trade based on narrative context = wrong.

Every architecture pattern below must honor this split. The LLM reasons about what information
means; the quant system computes what that means for position sizes, risk, and orders.

---

## 2. Surveyed Research: What the Academic Field Has Built

### 2.1 TradingAgents (Xiao et al., 2024 — Oral at Multi-Agent AI in the Real World)

**Paper:** arXiv:2412.20138 (revised June 2025, v6)

The most directly applicable academic framework. Models a professional trading firm as a
multi-agent system. Key architecture:

**Analyst Team (four parallel agents):**
- Fundamental Analyst: company financials, earnings reports, insider transactions
- Sentiment Analyst: social media, Reddit, sentiment scores
- News Analyst: macroeconomic events, major news, article processing
- Technical Analyst: MACD, RSI, price patterns, indicator calculations

All four run concurrently, feeding structured reports into shared state.

**Researcher Team (bull/bear debate):**
- One bullish researcher, one bearish researcher
- n rounds of natural-language dialogue, each arguing their thesis
- A facilitator agent monitors the debate, selects the prevailing perspective, and records it
  as a structured entry in the global state
- This is the adversarial deliberation that stress-tests hypotheses before a trade decision

**Trader Agents (multiple, with varied risk profiles):**
- Synthesize analyst reports + debate outcome
- Determine timing, direction, and initial sizing
- Produce a structured decision report with full reasoning trace

**Risk Management Team (three agents: risk-seeking, neutral, risk-conservative):**
- Three-way deliberation on the trader's decision
- Apply risk constraints, challenge sizing, check exposure
- Produce a risk-adjusted recommendation

**Fund Manager:**
- Reviews risk team output
- Approves and authorizes final execution

**Orchestration flow:**
```
Analyst Team (parallel) → Researcher Debate → Trader Decision → Risk Team → Fund Manager → Execute
```

**Communication protocol:** Hybrid — structured documents for reports/summaries, natural
language dialogue only during debates. A global shared state avoids passing full message
histories between agents, keeping context manageable.

**Tool use:** All agents use ReAct-style prompting (Reason + Act). Tools include:
- YFin API for price data
- Technical indicator libraries (MACD, RSI computation)
- News aggregation APIs (Bloomberg, Yahoo Finance)
- Web search and Reddit APIs for sentiment

**Explainability:** Every agent decision is accompanied by a detailed reasoning trace — this
is the mechanism for human oversight without an explicit HITL gate in the base design.

**Verified performance results** (test stocks AAPL, GOOGL, AMZN; June–November 2024):
- Cumulative returns: 23.21–26.62% vs. buy-and-hold
- Sharpe ratio: 5.60–8.21
- Maximum drawdown: 0.91–2.11%
- Outperforms MACD, KDJ, SMA rule-based strategies on all metrics

**Critical gap:** Only tested on US equities, single-asset. No crypto, FX, ETF, or
multi-horizon handling. No HITL gate architecture. No strategy evolution loop.

---

### 2.2 FinMem (Yu et al., 2023 — ICLR Workshop LLM Agents 2024)

**Paper:** arXiv:2311.13743

The most important contribution to agent memory design. Three modules: Profiling, Memory,
Decision-making.

**Memory Architecture (the core innovation):**

*Working Memory:*
Three operations: Summarization (compress raw information), Observation (record new market
events), Reflection (synthesize patterns across observations). Capacity is configurable —
unlike human working memory's 7±2 limit, the agent's is tunable per market conditions.

*Layered Long-Term Memory:*
Organizes financial information by timeliness and decay rate, drawing from cognitive science:
- **Shallow layer:** High decay rate — recent news, intraday price moves, immediate sentiment.
  Relevant for hours to days.
- **Intermediate layer:** Medium decay — earnings summaries, sector rotation signals,
  macro shifts. Relevant for days to weeks.
- **Deep layer:** Low decay rate — long-term fundamentals, structural regime shifts,
  institutional ownership changes. Relevant for months.

Information is routed to layers based on its temporal sensitivity. Retrieval is decay-weighted
— shallower memories score higher when retrieved soon after encoding, fade faster over time.
Deep memories are consulted for long-horizon context.

**Why this matters for trade-maxxin:** The three-horizon desk (intraday / swing / position)
maps almost perfectly to FinMem's three memory layers. An intraday signal agent needs shallow
memory (recent tick patterns, today's news). A swing agent needs intermediate memory (this
week's earnings flow, macro shift). A position/thematic agent needs deep memory (regime state,
structural narrative). The memory layer governs which information is visible to which horizon.

**Character Design:** Agents have configurable risk profiles (conservative to aggressive) that
modulate how they interpret the same memory contents — same information, different behavioral
dispositions.

---

### 2.3 Orchestration Framework for Financial Agents (2024)

**Paper:** arXiv:2512.02227

The most complete pipeline mapping from classical algorithmic trading components to agentic
equivalents. Key contribution: strict information flow discipline to prevent data leakage.

**Agent hierarchy:**
- **Planner/Orchestrator:** Directs overall workflow; sends control messages via MCP
- **Data Agents:** Fetch, clean, and align market data (Polygon, yfinance)
- **Alpha Agents:** Propose trading signal structures based only on published research
- **Risk Agents:** Compute exposures, enforce constraints, gate decisions
- **Portfolio Agents:** Convert alpha signals to portfolio weights
- **Execution Agents:** Translate weights to orders with slippage/cost models
- **Backtest/Audit Agents:** Walk-forward evaluation; only these touch test-period data
- **Memory Agent:** Maintains state, prompts, decision logs across cycles

**Critical design principle — data leakage prevention:**
> "No agent accesses evaluation-window returns or future prices."
> "Only backtest agents touch test-set data; outputs are aggregated metrics only."

LLMs propose structures (what factors to combine, how to weight signals). Deterministic tools
execute (compute the actual numbers). This maps to the locked AI philosophy perfectly.

**Orchestrator sends control messages via MCP** to coordinate agents — relevant because Kailash
has native MCP support.

**Verified performance:**
- 7-stock portfolio (April–December 2024): 20.42% vs. S&P 500's 15.97%, Sharpe 2.63,
  max drawdown −3.59%
- BTC minute-level (17 days): 8.39% vs. buy-and-hold 3.80%

---

### 2.4 MadEvolve (2025)

**Paper:** arXiv:2605.23007

The strategy evolution system. Directly relevant to the "evolve strategies" requirement.

**Core idea:** LLMs serve as intelligent mutation operators over a population of trading
strategies, guided by backtester fitness signals.

**Evolution loop (5 stages):**
1. **Parent selection:** Sample a candidate strategy from a structured population database
2. **Inspiration retrieval:** Fetch high-performing and diverse neighbor strategies as context
3. **LLM mutation:** LLM generates code modifications (70% targeted patches, 30% full rewrites)
4. **Evaluation:** Run through backtesting simulator, compute impact-adjusted PnL
5. **Population update:** Scored candidates update the MAP-Elites grid and island archives

**Population management mechanisms:**
- MAP-Elites grid: partitions solutions by code complexity, diversity, and performance
- Island model: 5 semi-isolated subpopulations with periodic elite migration (~10% every 5 gens)
- Global elite archive: preserves top performers across all islands

**Key insight:** "An LLM proposing a new forecasting model is not sampling uniformly from
the space of possible regressions. It brings economic reasoning, knowledge of factor
literature, and the ability to synthesize information from multiple sources."

Only regions marked `EVOLVE-BLOCK-START/END` are mutable. Everything outside (data loading,
PnL accounting, simulation logic) is immutable — this is how the system prevents the LLM
from "cheating" by modifying the evaluation harness.

**What this means for trade-maxxin:** The evolution loop is the mechanism by which the
system improves over time. It is not the LLM predicting what will work — it is the LLM
proposing structural changes, with a backtester providing honest feedback. The LLM reasons
about strategy structure; the quant system (backtester) provides the ground truth.

---

### 2.5 Agentic Trading Survey (2025)

**Paper:** arXiv:2605.19337

Survey of the state of LLM agent architectures in financial trading. Key abstractions:

**Four-component decision pipeline:**
1. **Perception:** Market state acquisition — text (news/reports), time-series (OHLCV),
   multimodal fusion
2. **Memory/RAG:** Three-layer — working memory (immediate context), episodic memory
   (specific trading episodes), semantic memory (domain knowledge)
3. **Reasoning:** Three temporal paradigms:
   - Reactive (milliseconds): rules, shallow networks — NOT LLMs
   - Reflective (seconds): chain-of-thought — LLM sweet spot for event-driven
   - Strategic (minutes/hours): tree-search, MCTS, planning — LLM + classical
4. **Action/Execution:** Order mapping, cost modeling, latency awareness

**The Oracle Fallacy Risk (critical for backtesting):**
Retrieved episodic memories can expose post-hoc narratives explaining past failures with
information unavailable at decision time, inflating backtest performance. This is why
the outcome embargo concept from this survey must be implemented:

> "Episodes recorded at time t cannot expose their outcomes to retrieval until current time
> exceeds t+k, preventing look-ahead bias from retrieved narratives."

**Reproducibility crisis in the literature:**
Of 19 primary studies surveyed, only 2 report time-consistent data splits, 1 specifies
transaction-cost models, 1 documents universe/survivorship handling. **Zero reach
reproducibility level R3.** This is not a criticism of the field — it is a warning that
trade-maxxin must build its own reproducibility discipline into the architecture rather
than borrowing it from papers.

---

### 2.6 Multi-Agent Debate Pattern (cross-paper synthesis)

Multiple papers converge on structured debate as a mechanism for reducing LLM overconfidence
and improving decision quality. The pattern:

1. Two or more agents receive the same information with different role assignments
   (bull/bear, risk-seeking/risk-averse, contrarian/consensus)
2. They produce initial theses
3. They exchange arguments over n rounds
4. A facilitator/judge agent evaluates the exchange and selects or synthesizes a position
5. The output is a structured decision with attributed reasoning

**Evidence of value:** TradingAgents paper shows this produces more nuanced outputs than
single-agent systems. The debate forces each perspective to address weaknesses that would
not surface in a single-agent chain-of-thought.

**Trade-maxxin application:** Bull/bear debate is most valuable at the hypothesis generation
layer (swing trading, position trading) — not for intraday systematic signals where speed
matters. The debate mechanism is the LLM's way of doing adversarial validation.

---

## 3. The Trade-Maxxin Multi-Agent Desk Architecture

### 3.1 Design Principles

From research synthesis and locked scoping, five principles govern the architecture:

1. **LLM = reasoning engine; classical = computation engine.** Never swap these roles.
2. **Horizon-specific agent teams.** Intraday, swing, and position teams are distinct
   — different information sources, memory horizons, and decision cadences.
3. **Asset-class abstraction at the tool layer.** Agents reason about "instruments" and
   "signals"; tool implementations handle crypto vs. FX vs. equity specifics.
4. **HITL gates are first-class citizens.** Autonomy is graduated — every gate has a
   configurable autonomy level (paper / HITL / bounded-autonomous).
5. **Strategy evolution is a long-running loop, not a one-time setup.**

### 3.2 Agent Roster

#### Information Layer (always running, all horizons)

| Agent | Role | Primary Tools |
|-------|------|---------------|
| `MarketDataAgent` | Fetch and normalize OHLCV, order book snapshots | DataFlow market data nodes, exchange adapters |
| `NewsIngestAgent` | Pull and chunk news articles, press releases, regulatory filings | News APIs, SEC EDGAR, web scrapers |
| `SentimentAgent` | Social media, Reddit, StockTwits, crypto Twitter sentiment | Social APIs, sentiment models |
| `MacroAgent` | Central bank statements, economic indicators, regime classification | FRED, Bloomberg macro, CB APIs |
| `FundamentalsAgent` | Earnings, balance sheet, insider transactions (equities/ETFs) | SEC filings, earnings APIs |
| `AlternativeDataAgent` | Satellite imagery, web traffic, app downloads (where available) | Alternative data APIs |

These agents are dumb data fetchers + chunkers. The LLM reasoning is downstream. They run
continuously, updating a shared RAG knowledge base.

#### Analysis Layer (horizon-specific)

**Intraday Desk (minutes–hours, crypto + FX):**

| Agent | Role |
|-------|------|
| `IntradayRegimeAgent` | Reads macro context, classifies current market regime (trending/ranging/volatile). Outputs structured regime descriptor. |
| `IntradayNewsVetoAgent` | Monitors live news feed. Reasons about whether any active news warrants vetoing/pausing intraday classical signals. |
| `IntradayContextSynthesizer` | Combines regime + news veto into a structured context object that feeds classical signal layer. |

Note: Intraday LLM agents provide context and veto rights. They do NOT generate price
predictions or trade signals. Classical AI (ML nodes in Core SDK) generates the actual signals.

**Swing Desk (hours–days, all asset classes):**

| Agent | Role |
|-------|------|
| `EventDetectorAgent` | Identifies catalysts — earnings, Fed statements, regulatory decisions, geopolitical events. Classifies by asset class and urgency. |
| `SwingThesisAgent (Bull)` | Given an event + context, argues for a bullish swing thesis. Structured output: thesis, evidence, confidence, expiry. |
| `SwingThesisAgent (Bear)` | Same, bearish perspective. |
| `SwingDebateFacilitator` | Receives bull + bear theses, runs n rounds of argument, selects or synthesizes prevailing thesis. |
| `SwingSignalValidator` | Asks classical signal layer to validate the LLM thesis against quant signals. LLM does NOT override classical signals — it contextualizes them. |

**Position / Thematic Desk (days–months, ETF + equity + macro):**

| Agent | Role |
|-------|------|
| `ThematicResearchAgent` | Deep-dives one theme per cycle (AI buildout, energy transition, rates cycle). RAG over earnings calls, analyst reports, academic papers. |
| `RegimeAgent` | Long-horizon regime classification. Bull/bear market, rate regime, credit cycle. Uses deep memory layer. |
| `FXCarryAgent` | Analyzes interest rate differentials, carry opportunities across currency pairs. |
| `ETFRotationAgent` | Identifies sector/factor/thematic rotation opportunities using ETF price + flow data. |
| `PositionThesisSynthesizer` | Consolidates thematic research + regime + FX + ETF signals into a structured multi-week thesis. |

#### Risk and Portfolio Layer

| Agent | Role |
|-------|------|
| `PortfolioStateAgent` | Reads current positions, P&L, margin, correlation matrix from DataFlow. No reasoning — pure data endpoint. |
| `RiskOfficerAgent` | Reasons about risk. Reads: proposed trade, current portfolio, regime, concentration. Outputs: risk assessment, position limits, scenario analysis. |
| `MetaAllocatorAgent` | The desk's capital allocator. Receives proposals from all three horizon desks + risk assessment. Decides capital split. |
| `PositionSizerAgent` | Classical AI node — Kelly criterion, volatility scaling, max drawdown constraints. Receives LLM risk guidance, applies quant sizing. |

**Critical distinction:** `RiskOfficerAgent` reasons about risk (LLM). `PositionSizerAgent`
computes position sizes (classical). These must never be collapsed into one agent.

#### Execution and HITL Layer

| Agent | Role |
|-------|------|
| `HITLGateAgent` | At autonomy level HITL: formats proposed trade as a human-readable decision packet. Sends via Nexus to user. Waits for approval/modification/rejection. |
| `ExecutionPrep` | Translates approved trade into order parameters. Classical — no LLM. |
| `PostTradeReflectionAgent` | After trade closes, writes an episodic memory entry: what happened, why, what the thesis got right/wrong. This feeds the memory system. |

#### Evolution Layer (long-running background)

| Agent | Role |
|-------|------|
| `StrategyProposalAgent` | LLM proposes modifications to existing strategy code. Uses FinMem-style episodic memory of past trade outcomes. |
| `BacktestOrchestrator` | Manages the evolution loop: parent selection, fitness evaluation, population update. Classical — no LLM in the evaluation path. |
| `EvolvedStrategyValidator` | Before any evolved strategy goes live: runs walk-forward validation, checks for overfitting signals. |
| `StrategyNarratorAgent` | Writes human-readable explanation of what evolved strategies are doing and why they might work. Feeds HITL approval gate for new strategies. |

---

### 3.3 Memory Architecture

Drawing from FinMem's layered design, trade-maxxin needs a three-tier memory system
aligned with its three trading horizons:

```
┌─────────────────────────────────────────────────────────────┐
│                    AGENT MEMORY SYSTEM                       │
├─────────────────────────────────────────────────────────────┤
│  WORKING MEMORY (context window per agent)                  │
│  • Current market state snapshot                            │
│  • Active thesis + supporting evidence                      │
│  • Last N agent messages in session                         │
│  • Tool call results from current decision cycle            │
├─────────────────────────────────────────────────────────────┤
│  EPISODIC MEMORY (vector store, decay-weighted retrieval)   │
│  Shallow (intraday): Recent trades, today's news, tick data │
│  Intermediate (swing): Past swing trades + outcomes,         │
│    weekly news summaries, earnings reactions                 │
│  Deep (position): Regime histories, multi-month narratives, │
│    long-term thesis outcomes, structural market shifts       │
│  ⚠️  OUTCOME EMBARGO: Episode outcomes not retrievable       │
│     until t+k to prevent look-ahead bias in backtests       │
├─────────────────────────────────────────────────────────────┤
│  SEMANTIC MEMORY (structured knowledge base)                │
│  • Instrument universe: asset class, exchange, rules        │
│  • Strategy library: strategy definitions, parameters       │
│  • Regulatory context: broker rules, position limits        │
│  • Macro calendar: known scheduled events                   │
│  • LLM-extracted facts from research (RAG over documents)   │
└─────────────────────────────────────────────────────────────┘
```

**Point-in-time discipline:** All memory retrieval in the live/backtest path must be
point-in-time safe. No information from time T may enter a decision at time T' < T.
DataFlow's point-in-time data model enforces this at the infrastructure layer.

**Memory persistence:** Kaizen's 3-tier hierarchical storage (Hot/Warm/Cold) maps directly:
- Hot (in-memory, <1ms): Working memory for active decision cycle
- Warm (DataFlow-backed, 10–50ms): Episodic memory for recent episodes
- Cold (object storage, 100ms+): Long-term semantic knowledge archive

---

### 3.4 RAG Over Information Sources

The information layer feeds a continuously updated RAG knowledge base. Architecture:

```
Raw Sources → Chunking/Embedding → Vector Store → RAG Retrieval
                                                       ↓
                                          Agent receives: query + retrieved context
                                          LLM reasons over retrieved context
                                          (LLM does NOT know raw source URLs)
```

**Chunking strategy by source type:**

| Source | Chunk unit | Metadata |
|--------|-----------|----------|
| News articles | Paragraph | timestamp, ticker mentions, sentiment score |
| Earnings transcripts | Q&A pair + paragraph | company, quarter, speaker role |
| Analyst reports | Section | analyst firm, target price, rating change |
| SEC filings | Item (10-K Item 1A, etc.) | filing type, date, company |
| Macro statements | Sentence | source (Fed/ECB/etc.), meeting date |
| Reddit/Twitter | Thread or post | subreddit, score, ticker tags |

**Retrieval patterns for each agent type:**

- `SwingThesisAgent`: retrieves by (event_type, asset_class, recency)
- `RegimeAgent`: retrieves by (indicator_type, date_range, macro_source)
- `ThematicResearchAgent`: retrieves by (theme_tag, recency, relevance_score)
- `PostTradeReflectionAgent`: retrieves by (ticker, date_range) — reading past episodes
  to inform the new reflection

**Recency bias + decay:** Retrieval scoring should weight recency for shallow-layer queries,
de-emphasize recency for deep-layer queries (where structural knowledge matters more than
what happened yesterday).

---

### 3.5 Structured Debate Pattern

For swing and position decisions where deliberation adds value:

```
[Event or Thesis Trigger]
        ↓
[Bull ThesisAgent] ←── market data + RAG context
[Bear ThesisAgent] ←── same data, opposite framing
        ↓
    Round 1 exchange: each reads the other's thesis, generates counter-argument
    Round 2 exchange: rebuttals + concessions
    ... up to n rounds (2-3 in practice)
        ↓
[DebateFacilitator]
    - Reads full exchange
    - Identifies key unresolved uncertainties
    - Selects or synthesizes prevailing thesis
    - Outputs: structured ThesisRecord {
          direction: long|short|flat,
          conviction: 0-10,
          key_risks: [...],
          key_supports: [...],
          expiry: datetime,
          reasoning_trace: text
      }
        ↓
[RiskOfficerAgent] ← reviews ThesisRecord + portfolio state
        ↓
[HITL Gate or MetaAllocator depending on autonomy level]
```

**What the debate produces:** Not a price prediction. A structured hypothesis with
explicit risks, supports, and an expiry that forces re-evaluation. This is the LLM layer
doing what it is good at — synthesizing ambiguous information into a structured position
with explicit uncertainty quantification.

---

### 3.6 Tool Inventory (Dumb Data Endpoints)

All tools are stateless data fetchers and computation engines. No if/else routing. No
keyword matching. The LLM decides which tool to call and what to do with the result.

**Market data tools:**
```python
get_ohlcv(symbol: str, interval: str, start: datetime, end: datetime) → DataFrame
get_order_book(symbol: str, depth: int) → OrderBook
get_funding_rate(symbol: str) → float  # crypto
get_fx_spot(pair: str) → float
get_etf_holdings(ticker: str) → List[Holding]
```

**Signal tools (classical AI outputs):**
```python
compute_technical_signal(symbol: str, signal_type: str, params: dict) → SignalResult
run_classical_strategy(strategy_id: str, symbol: str, lookback: int) → StrategySignal
get_factor_score(symbol: str, factor: str) → float
```

**Information tools:**
```python
search_news(query: str, tickers: List[str], since: datetime, limit: int) → List[Article]
rag_query(query: str, collection: str, top_k: int) → List[Chunk]
get_earnings_calendar(tickers: List[str], date_range: Tuple) → List[Event]
get_macro_calendar(categories: List[str], date_range: Tuple) → List[Event]
```

**Portfolio/risk tools:**
```python
get_positions() → Portfolio
get_pnl(period: str) → PnLReport
compute_correlation(symbols: List[str], lookback: int) → CorrelationMatrix
check_position_limits(proposed_trade: Trade) → LimitCheckResult
estimate_market_impact(trade: Trade) → ImpactEstimate
```

**Memory tools:**
```python
write_episode(episode: TradeEpisode) → str  # returns episode_id
read_episodes(query: str, horizon: str, limit: int) → List[Episode]
write_semantic_fact(fact: SemanticFact) → str
read_semantic(query: str, category: str) → List[SemanticFact]
```

**Backtest tool (evolution loop only):**
```python
run_backtest(strategy_code: str, start: datetime, end: datetime) → BacktestResult
# Note: output returned to StrategyProposalAgent only as aggregate metrics,
# never as raw time-series that could be mined for look-ahead signals
```

---

### 3.7 Orchestration Workflow — Decision Cycle

The full decision cycle from trigger to execution:

```
T=0: TRIGGER
  ├─ Intraday: new bar completed, classical signal fired
  ├─ Swing: event detected (earnings, macro release, news spike)
  └─ Position: scheduled weekly review OR regime shift detected

T+0s: DATA COLLECTION (parallel, all information agents)
  ├─ MarketDataAgent: pull fresh OHLCV, funding, spot
  ├─ NewsIngestAgent: pull last-N-hours news for relevant tickers
  └─ SentimentAgent: pull sentiment scores for relevant assets
  → All outputs written to shared context object

T+N: HORIZON-SPECIFIC ANALYSIS
  [Intraday path — fast, LLM as context/veto only]
    → IntradayRegimeAgent: classify current regime (2-3s)
    → IntradayNewsVetoAgent: veto check on live news (2-3s)
    → If no veto: pass structured context to classical signal system
    → Classical system: compute signal, size, order → HITL gate or execute

  [Swing path — deliberative, LLM as primary reasoner]
    → EventDetectorAgent: classify event + relevance
    → SwingThesisAgent (Bull) + (Bear) in parallel
    → DebateFacilitator: 2 rounds of exchange → ThesisRecord
    → SwingSignalValidator: check quant signal alignment
    → RiskOfficerAgent: risk assessment → risk-adjusted proposal

  [Position path — deep research, LLM as primary]
    → ThematicResearchAgent: RAG over relevant documents
    → RegimeAgent: update long-horizon regime state
    → PositionThesisSynthesizer: multi-week structured thesis
    → RiskOfficerAgent: portfolio-level risk assessment

T+M: META-ALLOCATOR REVIEW
  → MetaAllocatorAgent reads:
      • Active proposals from all three horizon desks
      • Current portfolio state (positions, P&L, risk budget)
      • Risk officer assessments
  → Outputs: capital allocation decisions across strategies
  → Classical PositionSizerAgent: computes exact position sizes

T+Final: HITL GATE (configurable)
  Level: paper_only → log decision, no execution
  Level: hitl_required → format as decision packet, send to user via Nexus, wait
  Level: bounded_autonomous → auto-execute if within pre-set limits
  Level: full_autonomous → execute (fund-grade, not yet reached)

T+Execute: ORDER GENERATION + EXECUTION
  → ExecutionPrep: build order objects
  → Send to broker via execution adapter (research 06)
  → Record in DataFlow

T+Close: POST-TRADE REFLECTION (async, after position closes)
  → PostTradeReflectionAgent: reads outcome, writes episodic memory entry
  → Entry includes: thesis, what happened, what signals were right/wrong,
    regime that prevailed, outcome pnl
  → This entry feeds future RAG retrieval and evolution loop
```

---

### 3.8 HITL Gate Architecture

The autonomy ladder from scoping (D4) maps to concrete gate behaviors:

```python
class HITLGate:
    """HITL gate with configurable autonomy level.
    Nexus handles the human communication channel.
    """
    
    class Level(Enum):
        PAPER_ONLY = "paper"          # Log only, never execute
        HITL_REQUIRED = "hitl"        # Every decision requires human approval
        BOUNDED_AUTONOMOUS = "bounded" # Auto-execute within pre-set limits
        FULL_AUTONOMOUS = "full"       # Execute everything (future / fund-grade)
    
    def evaluate(self, proposal: TradeProposal) -> HITLDecision:
        if self.level == Level.PAPER_ONLY:
            return HITLDecision.log_only(proposal)
        
        if self.level == Level.HITL_REQUIRED:
            # Send to human via Nexus, return pending
            return HITLDecision.await_human(proposal, timeout=self.timeout)
        
        if self.level == Level.BOUNDED_AUTONOMOUS:
            if self._within_limits(proposal):
                return HITLDecision.auto_approve(proposal)
            else:
                # Escalate to human if outside limits
                return HITLDecision.await_human(proposal, reason="outside_limits")
```

**Bounded autonomy limits** (user-configured per asset class + horizon):
- Max position size as % of portfolio
- Max drawdown trigger (auto-pause autonomy)
- Max daily loss (circuit breaker)
- Asset class carve-outs (e.g., no autonomous crypto trades above $X)
- News blackout periods (HITL required during high-impact events)

**HITL decision packet format** (sent to user via Nexus):
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TRADE PROPOSAL — Swing Desk
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Instrument: EURUSD FX Spot
Direction: LONG
Proposed size: 2% of portfolio ($X)
Horizon: 3-5 days
Entry: Market
Stop: 1.0820 (-0.8% from current)
Target: 1.0980 (+1.0% from current)
R/R: 1.25x

Thesis: ECB hawkish surprise in today's statement combined with
  weaker US ISM data creates a short-term USD weakness window.
  Bull thesis won debate (3/5 rounds).

Key risks:
  • Fed speakers scheduled tomorrow (potential USD reversal)
  • EUR positioning already elevated per COT data

Quant signal alignment: RSI momentum confirms, but trend strength weak.

[APPROVE] [REJECT] [MODIFY] [DEFER]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

### 3.9 Strategy Evolution Loop

Drawing from MadEvolve architecture, adapted for trade-maxxin's multi-horizon structure:

```
[PostTradeReflection entries accumulate in episodic memory]
            ↓
[StrategyProposalAgent]
  • RAG retrieves: past trade episodes, current strategy code, performance stats
  • LLM reasons: what patterns in past outcomes suggest a structural improvement?
  • LLM proposes: a specific code modification to a strategy (within EVOLVE-BLOCK markers)
  • Structured output: {
        strategy_id: str,
        modification_type: "parameter_tune" | "signal_add" | "logic_change",
        proposed_code: str,
        hypothesis: str  # plain-language explanation of why this might work
    }
            ↓
[BacktestOrchestrator] — classical, no LLM
  • Runs proposed strategy through walk-forward backtest
  • Returns ONLY aggregate metrics (Sharpe, drawdown, win rate)
  • Never exposes raw P&L time series back to the LLM
  • Outcome embargo: results from test window not available to training window queries
            ↓
[EvolvedStrategyValidator]
  • Checks for overfitting signals (out-of-sample degradation vs in-sample)
  • Computes strategy similarity to existing population (penalize clones)
  • Returns: pass/fail + specific concerns
            ↓
[StrategyNarratorAgent]
  • Writes human-readable description of what the evolved strategy does
  • Compares to the prior version: what changed, why it might work
            ↓
[HITLGate] — ALWAYS required for new/evolved strategies
  • Human reviews: original strategy, modified strategy, backtest metrics, narrator's explanation
  • Human approves, rejects, or asks agent to explain further
  • Approved strategies enter paper trading before live deployment
```

---

## 4. Kailash Kaizen Mapping

### 4.1 Agent Implementation Pattern

Every desk agent is a `BaseAgent` subclass with a typed `Signature`:

```python
from kaizen.core.base_agent import BaseAgent
from kaizen.signatures import Signature, InputField, OutputField
from dataclasses import dataclass
from typing import List
import os

# Example: SwingThesisAgent signature
class SwingThesisSignature(Signature):
    event_description: str = InputField(description="Catalyst event to analyze")
    market_context: str = InputField(description="Current market regime and recent price action")
    relevant_news: str = InputField(description="RAG-retrieved news chunks relevant to event")
    stance: str = InputField(description="Bull or Bear — this agent's assigned perspective")
    
    thesis: str = OutputField(description="Detailed thesis arguing the assigned stance")
    key_evidence: List[str] = OutputField(description="Top 3-5 pieces of supporting evidence")
    key_risks: List[str] = OutputField(description="Top 2-3 risks to this thesis")
    conviction: float = OutputField(description="Conviction score 0.0-1.0")
    thesis_expiry_hours: int = OutputField(description="Hours until this thesis should be re-evaluated")

@dataclass
class ThesisAgentConfig:
    llm_provider: str = os.environ.get("LLM_PROVIDER", "anthropic")
    model: str = os.environ["LLM_MODEL"]
    temperature: float = 0.7

class SwingThesisAgent(BaseAgent):
    def __init__(self, config: ThesisAgentConfig, stance: str):
        self.stance = stance
        super().__init__(config=config, signature=SwingThesisSignature())
```

### 4.2 Orchestration Patterns Used

| Pattern | Where Used | Kaizen Primitive |
|---------|-----------|-----------------|
| Parallel | Information collection, bull + bear thesis agents | `Pipeline.parallel()` |
| Debate | Bull vs. bear thesis exchange | `Pipeline.debate()` (Debate pattern) |
| Sequential | Intraday: regime → veto → signal | `Pipeline.sequential()` |
| Supervisor-Worker | MetaAllocator directing horizon desks | `Pipeline.supervisor_worker()` |
| Consensus | Risk team (3 agents voting) | `Pipeline.consensus()` |
| Ensemble | Multi-source information synthesis | `Pipeline.ensemble()` |
| Router (Meta-Controller) | MetaAllocator routing capital | A2A semantic routing |

**The debate pattern** is particularly relevant for TradingAgents-style bull/bear deliberation:

```python
from kaizen_agents.patterns.pipeline import Pipeline

# Bull/bear debate on a swing thesis
debate_pipeline = Pipeline.debate(
    agents=[bull_thesis_agent, bear_thesis_agent],
    facilitator=debate_facilitator_agent,
    rounds=3
)

thesis_record = debate_pipeline.run(
    event_description=event,
    market_context=context,
    relevant_news=rag_results
)
```

### 4.3 Memory System Implementation

Kaizen's 3-tier memory maps to the FinMem-inspired layered architecture:

```python
from kaizen.core.base_agent import BaseAgent
# Memory tiers are configured in the agent or via Kaizen's memory system

class SwingThesisAgent(BaseAgent):
    def __init__(self, config, memory_config):
        super().__init__(
            config=config,
            signature=SwingThesisSignature(),
            # Memory backed by DataFlow
            memory_config=memory_config
        )
    
    def get_relevant_episodes(self, query: str) -> list:
        # Retrieve intermediate-layer episodic memory
        # (swing-horizon trades from past weeks/months)
        return self.memory.search(
            query=query,
            tier="warm",  # intermediate episodic
            filters={"horizon": "swing", "embargo_lifted": True}
        )
```

### 4.4 HITL via Nexus

The human communication channel uses Nexus's "discuss with me" capability:

```python
from nexus import Nexus
# HITL gate sends proposals to the Nexus API layer
# User receives them via CLI, web, or MCP client
# Approvals/rejections return as structured responses

app = Nexus()
app.register("hitl_gate", hitl_workflow.build())
app.start()  # User-facing HITL endpoint available via all Nexus channels
```

### 4.5 PACT for Audit Trail and Autonomy Governance

Every agent decision must be auditable for the eventual fund/RIA path:

```python
# Every trade proposal, approval, and execution
# is logged with immutable audit trail via PACT
# PACT governs the autonomy ladder:
# - Who can approve trades at each level
# - What limits apply at bounded-autonomous level
# - Immutable record of every agent decision + human gate outcome
```

This is the architectural reason PACT is in the substrate — not just for compliance,
but because the autonomy ladder itself is a governance problem.

### 4.6 Core SDK Workflow for a Decision Cycle

The orchestration of a swing decision cycle as a Kailash workflow:

```python
from kailash.workflow.builder import WorkflowBuilder
from kailash.runtime.local import LocalRuntime

def build_swing_decision_workflow():
    workflow = WorkflowBuilder()
    
    # Parallel information collection
    workflow.add_node("KaizenAgent", "news_agent", {"agent": news_ingest_agent})
    workflow.add_node("KaizenAgent", "sentiment_agent", {"agent": sentiment_agent})
    workflow.add_node("KaizenAgent", "market_data_agent", {"agent": market_data_agent})
    
    # RAG synthesis
    workflow.add_node("KaizenAgent", "context_synthesizer", {"agent": context_synth_agent})
    workflow.connect("news_agent", "context_synthesizer")
    workflow.connect("sentiment_agent", "context_synthesizer")
    workflow.connect("market_data_agent", "context_synthesizer")
    
    # Parallel bull/bear thesis
    workflow.add_node("KaizenAgent", "bull_thesis", {"agent": bull_thesis_agent})
    workflow.add_node("KaizenAgent", "bear_thesis", {"agent": bear_thesis_agent})
    workflow.connect("context_synthesizer", "bull_thesis")
    workflow.connect("context_synthesizer", "bear_thesis")
    
    # Debate facilitation
    workflow.add_node("KaizenAgent", "debate_facilitator", {"agent": debate_agent})
    workflow.connect("bull_thesis", "debate_facilitator")
    workflow.connect("bear_thesis", "debate_facilitator")
    
    # Risk officer
    workflow.add_node("KaizenAgent", "risk_officer", {"agent": risk_officer_agent})
    workflow.connect("debate_facilitator", "risk_officer")
    
    # HITL gate node
    workflow.add_node("HITLNode", "hitl_gate", {"autonomy_level": "hitl_required"})
    workflow.connect("risk_officer", "hitl_gate")
    
    return workflow

runtime = LocalRuntime()
results, run_id = runtime.execute(build_swing_decision_workflow().build())
```

---

## 5. Critical Design Risks and Mitigations

### 5.1 The Oracle Fallacy in Memory Retrieval

**Risk:** Episodic memory retrieval returns trade outcomes that were not known at decision time,
inflating apparent backtesting performance.

**Mitigation:** Outcome embargo — every episodic memory entry has an `available_from` timestamp
set to a configurable embargo period after the trade closes. Backtest queries filter on
`available_from <= query_timestamp`. DataFlow enforces point-in-time consistency.

### 5.2 LLM Overconfidence on Price Predictions

**Risk:** Agents drift into generating price targets ("BTC will reach $X") which get treated
as signals.

**Mitigation:** Signature design — agent output schemas explicitly exclude price prediction
fields. `ThesisRecord` contains direction (long/short/flat) + conviction + reasoning, NOT
price targets. Classical position sizing derives from conviction + volatility, not price targets.

### 5.3 Debate Convergence Gaming

**Risk:** In n-round debates, agents learn to concede too quickly or the facilitator always
picks one perspective, reducing the debate to theater.

**Mitigation:** Separate model instances for bull and bear (different temperature settings or
even different model tiers). Facilitator receives debate transcript only after all rounds
complete — cannot influence rounds in progress. Metrics track facilitator decision balance.

### 5.4 Context Window Overflow in Long Debates

**Risk:** Multi-round debates with RAG context grow past manageable context windows.

**Mitigation:** Each debate round produces a compressed summary (Summarize operation from
FinMem's working memory). Subsequent rounds see summaries + only the latest exchange,
not the full transcript.

### 5.5 Tool Hallucination

**Risk:** LLM invents market data or portfolio state rather than calling the tools.

**Mitigation:** All data available to agents must arrive via tool calls. Signatures declare
the tool outputs as `InputField`s, not as text to be reasoned about from training knowledge.
Kaizen's tool-calling framework with approval workflows enables auditing every tool invocation.

### 5.6 Reproducibility Across Asset Classes

**Risk:** Patterns from US equity research may not transfer to FX or crypto.

**Mitigation:** Asset-class-specific calibration of: memory decay rates, debate round counts,
conviction thresholds, HITL escalation rules. The Kaizen signature system allows agent
behavior to be tuned per asset class without changing the agent code.

---

## 6. Benchmark Evidence Summary

| System | Asset | Period | Return | Sharpe | Max DD |
|--------|-------|---------|--------|--------|--------|
| TradingAgents (AAPL) | Equity | Jun–Nov 2024 | 23.21% | 5.60 | −0.91% |
| TradingAgents (GOOGL) | Equity | Jun–Nov 2024 | 24.13% | 6.42 | −1.44% |
| TradingAgents (AMZN) | Equity | Jun–Nov 2024 | 26.62% | 8.21 | −2.11% |
| Orchestration Framework | Multi-equity | Apr–Dec 2024 | 20.42% | 2.63 | −3.59% |
| Orchestration Framework | BTC | 17 days 2024 | 8.39% | — | −2.80% |
| MarketSenseAI 2.0 | S&P 100 | 2023–2024 | 125.9% | — | — |
| Buy-and-hold (S&P 500) | Equity | Apr–Dec 2024 | 15.97% | — | — |

**Caveat:** All reported numbers are from academic papers with their own backtesting
assumptions. Forward performance is unknown. Trade-maxxin must build its own
leakage-free backtesting infrastructure rather than inheriting these numbers.

---

## 7. Open Questions and Follow-On Research Needs

1. **Multi-asset generalization:** Research evidence is almost entirely equity-focused.
   How do debate patterns, memory decay rates, and conviction thresholds change for
   FX (continuous, macro-driven, rates-sensitive) vs. crypto (sentiment-driven, 24/7,
   high volatility) vs. ETFs (factor/flow-driven, lower frequency)?

2. **Optimal debate round count:** TradingAgents uses n rounds (tunable), but no paper
   shows systematic ablation over round count vs. decision quality. Is 2 rounds enough
   for swing decisions? Does diminishing return kick in fast?

3. **HITL latency vs. decision quality:** At what decision cadence does HITL become a
   bottleneck that forces autonomy? Swing decisions (hours to days) have plenty of time
   for HITL. Intraday decisions (minutes) may not. This needs empirical calibration.

4. **Memory embargo period calibration:** How long should outcome embargo last?
   For intraday trades, 24 hours. For swing trades, end of the trade + 48 hours?
   For position trades, end of trade + 1 week? This affects how quickly the agent
   can learn from outcomes without introducing look-ahead bias.

5. **Evolution loop frequency:** How often should strategy proposals be generated?
   Too frequent and the evolution loop becomes noisy. Too infrequent and the system
   doesn't adapt. Monthly cycles as a starting point, with HITL approval for all changes.

---

## 8. Sources

Research verified via web search and document fetch during this session:

- [TradingAgents paper (arXiv:2412.20138)](https://arxiv.org/abs/2412.20138)
- [TradingAgents HTML version (v1)](https://arxiv.org/html/2412.20138v1)
- [FinMem paper (arXiv:2311.13743)](https://arxiv.org/abs/2311.13743)
- [Orchestration Framework for Financial Agents (arXiv:2512.02227)](https://arxiv.org/html/2512.02227v1)
- [MadEvolve (arXiv:2605.23007)](https://arxiv.org/html/2605.23007v1)
- [Agentic Trading Survey (arXiv:2605.19337)](https://arxiv.org/html/2605.19337v1)
- [QuantEvolve (arXiv:2510.18569)](https://arxiv.org/pdf/2510.18569)
- [DigitalOcean TradingAgents Guide](https://www.digitalocean.com/resources/articles/tradingagents-llm-framework)
- [LLM-Powered Multi-Agent Crypto Portfolio Management (arXiv:2501.00826)](https://arxiv.org/abs/2501.00826)
- Kailash Kaizen skill documentation (loaded from `.claude/skills/04-kaizen/`)
