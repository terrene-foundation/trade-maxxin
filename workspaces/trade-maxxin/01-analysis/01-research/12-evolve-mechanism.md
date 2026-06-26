# Research: Evolve Mechanism — How the Desk Genuinely Improves Over Time

**Domain:** evolve-mechanism
**Date:** 2026-06-25
**Scope:** How the trading desk learns, avoids overfitting, and genuinely improves — covering
LLM-driven strategy evolution, layered memory, drift detection, meta-allocation, RL
pitfalls, and the overfitting guardrails that distinguish signal from noise.

---

## 1. The Central Tension: Genuine Learning vs. Curve-Fitting to Noise

The user's brief asks for a system that "evolves with AI." This is both the #1 differentiator
and the #1 way to fool ourselves. The history of quantitative finance is littered with
systems that appeared to learn and improve during development but collapsed in live trading
because they were capturing noise in historical data rather than durable market structure.

The locked AI philosophy provides the first guardrail:

> **LLMs do NOT predict prices.** LLMs own the strategic, fuzzy, unstructured layer —
> hypothesis generation, narrative reasoning, strategy evolution. Classical AI owns the
> signal/risk/sizing layer with its numeric discipline.

This means the evolve mechanism has **two distinct tracks** that must be kept conceptually
clean:

**Track A — LLM Strategic Evolution:** Generating new strategy hypotheses, mutating code,
critiquing trade rationale, updating beliefs about regimes. This is where generative
intelligence lives.

**Track B — Classical Model Updating:** Retraining signal models (ML features, risk models,
execution optimizers) on new data as market microstructure shifts. This is where statistical
discipline lives.

> **Brief-emphasis constraint (red-team correction, traceability lens).** The user's brief is
> explicit: _"evolve with AI (not the dumb classical ones, but real LLM agents augmented by
> classical AI)."_ Therefore **Track A (LLM strategic evolution) is the named differentiator**;
> Track B (classical model retraining) is **necessary supporting hygiene** and MUST NOT be
> positioned, value-ranked, or sold AS the evolve mechanism. When `/todos` sequences this work,
> Track A leads; Track B is the disciplined substrate beneath it, never the headline.

Both tracks can overfit. The defenses are different in each track.

---

## 2. The Academic Landscape (Verified 2025-2026 Papers)

### 2.1 MadEvolve — Evolutionary Optimization with LLMs (May 2026)

**Paper:** [arXiv:2605.23007](https://arxiv.org/abs/2605.23007) — the most directly
applicable paper, published May 2026.

MadEvolve applies evolutionary algorithm principles to trading system optimization, using
LLMs as the mutation operator. Key architecture details verified:

**Evolution Loop (5 stages):**

1. **Parent Selection** — sample from population database, balancing exploitation (high-fitness programs) against exploration via island-model migration
2. **Inspiration Retrieval** — gather high-performing and structurally diverse neighbor programs as references
3. **LLM Mutation** — prompt containing parent source code + performance metrics + inspirations; LLM returns a targeted diff patch (~70% of queries) or a complete rewrite (~30%), plus occasional crossover synthesis from multiple parents
4. **Evaluation** — score the candidate against the fitness function via backtest
5. **Population Update** — insert into MAP-Elites grid and island archives

**Critical anti-overfitting mechanics (verified):**

- **EVOLVE-BLOCK-START/END markers** — explicit code delimiters partition mutable from immutable. The simulation harness, data loading, and PnL accounting stay fixed; only the strategy logic inside the blocks evolves. This prevents the LLM from "gaming" the fitness function by modifying the measurement.
- **Parameter budget cap** — typically 15–20 named tunable parameters per candidate, preventing over-parameterization
- **Validation/test split** — fitness optimized on 2024 validation data; generalization verified on held-out 2025 test data (9+ months)
- **Multiple testing correction** — Section 7 compares in-sample vs out-of-sample degradation against classical p-hacking baselines

**Diversity maintenance:**

- **MAP-Elites grid** — partitions behavioral space by code complexity, embedding distance, and performance score; each cell retains only its best occupant
- **Island model** — 5 subpopulations with migration every 5 generations at 10% transfer rate (ring topology)
- **Global elite archive** — fixed-capacity store preserving highest-scoring programs across all islands

**Verified performance on BTCUSD minute bars:**

| Configuration            | Test Sharpe | Test PnL | vs Baseline |
| ------------------------ | ----------- | -------- | ----------- |
| Baseline                 | 3.82        | $47K     | —           |
| Order placement only     | 5.12        | $1.20M   | +25.6×      |
| Features + full strategy | 5.65        | $724K    | +15.4×      |
| Joint target+order       | 5.11        | $473K    | +10.1×      |

All runs show maintained out-of-sample validity. The LLM ensemble used Gemini Pro/Flash,
GPT-5.2, o4-mini, and Claude Opus 4.6 with roughly equal mutation shares. Improvement rates
ranged from 3% to 64% depending on model and task.

**For trade-maxxin:** MadEvolve's architecture is directly applicable. The EVOLVE-BLOCK
pattern maps cleanly to Kailash Core SDK's node parameterization model — the "harness" is the
workflow execution layer, and mutable logic lives in strategy nodes.

### 2.2 QuantEvolve — Multi-Agent Evolutionary Framework (October 2025)

**Paper:** [arXiv:2510.18569](https://arxiv.org/abs/2510.18569)

A multi-agent system combining quality-diversity optimization with hypothesis-driven strategy
generation. Verified architecture:

**Four specialized agents:**

- **Research Agent** — generates structured hypotheses grounded in financial theory; each hypothesis includes core statement, rationale, objectives, anticipated learnings, documented risks, and future variation ideas
- **Coding Team** — translates hypotheses to executable Python, runs backtests, iteratively fixes errors
- **Evaluation Team** — extracts actionable insights from results to guide next generation
- **Data Agent** — initializes the system by analyzing available data structure and feasible strategy categories

**MAP-Elites feature map dimensions:**

- Strategy category (binary-encoded to capture combinations like momentum + mean-reversion)
- Trading frequency (discrete bins)
- Maximum drawdown
- Sharpe ratio, Sortino ratio, total return

**Overfitting discipline (verified but acknowledged as limitation):**

- 3-phase split: training (5yr equities, 3.6yr futures), validation, testing (3yr equities, 1.4yr futures)
- Authors acknowledge: "comprehensive robustness testing remains an area for improvement; strategies may be susceptible to data snooping bias"
- Recommend future integration of "more sophisticated validation methodologies"

**Performance:** Outperforms conventional baselines on AAPL, NVDA, AMZN, GOOGL, MSFT, TSLA
(daily OHLCV) and ES/NQ futures. The knowledge feedback loop — accumulated insights from
previous generations informing new hypotheses — accelerates evolution over time.

**For trade-maxxin:** The hypothesis-driven approach maps directly to the locked AI philosophy.
The LLM generates the hypothesis (narrative, theory, rationale); the backtest system evaluates
it numerically. The Research Agent corresponds to a Kaizen agent with financial domain
knowledge; the Coding Team maps to a Code Execution node in the Kailash Core SDK.

### 2.3 FinMem — Layered Memory Architecture (November 2023, widely cited 2025-2026)

**Paper:** [arXiv:2311.13743](https://arxiv.org/html/2311.13743)

The most practically important memory architecture for trading agents. Three-layer system:

**Memory layers:**

- **Shallow layer** — high-decay; retains recent market events, price actions, news (hours to days). Maps to intraday desk.
- **Intermediate layer** — medium-decay; event clusters, earnings cycles, sector rotations (days to weeks). Maps to swing desk.
- **Deep layer** — low-decay; regime beliefs, structural narratives, macro frameworks (months). Maps to thematic desk.

This maps **perfectly** to trade-maxxin's three horizons:

- Intraday systematic → shallow memory
- Event/news-driven swing → intermediate memory
- Position/thematic → deep memory

**Key mechanism:** Decay rates determine what persists. A failed day-trade leaves a trace in
shallow memory for a few days. A failed macro thesis leaves a trace in deep memory for months.
The system can selectively **summarize** trajectories from shallow into intermediate, and
distill patterns from intermediate into deep — compressing experience without losing signal.

**Critical limitation (Agentic Trading Survey, arXiv:2605.19337 cited):** FinMem's decay-based
memory and FinCon's episodic updating rely on fixed temporal structures rather than
event-driven adaptation. The "Oracle Fallacy" is the specific failure mode: an agent retrieves
a similar past episode that contains a post-hoc narrative (e.g., "this trade failed due to
news X released tomorrow"). This contaminates the retrieved memory with future information
that was not available at decision time.

**Defense:** Point-in-time discipline in memory retrieval — the same standard as point-in-time
data in backtesting. When a past episode is retrieved, only information available at the
episode's decision timestamp should be surfaced.

### 2.4 MEME — Modeling the Evolutionary Modes of Financial Markets (February 2026)

**Paper:** [arXiv:2602.11918](https://arxiv.org/abs/2602.11918)

A distinct approach: rather than evolving strategies directly, MEME models financial markets
as a "dynamic, evolutionary ecosystem of competing investment narratives, termed Modes of
Thought."

**Core mechanism (verified):**

- Multi-agent extraction module transforms raw financial data into structured investment arguments (directional stance, rationale, supporting evidence)
- **Gaussian Mixture Modeling** clusters daily argument embeddings — a single argument can reflect multiple themes simultaneously (probabilistic membership, not hard classification)
- Linear assignment algorithms track mode identity across trading days, accommodating semantic drift while preserving continuity
- Exponential moving averages update long-term performance scores, filtering erroneous reasoning

**Performance on Chinese markets 2023-2025 (verified):**

| Index   | Sharpe | Annual Return | Max Drawdown |
| ------- | ------ | ------------- | ------------ |
| SSE 50  | 1.40   | 28.7%         | 10.9%        |
| CSI 300 | 1.52   | 32.5%         | 10.8%        |
| CSI 500 | 1.23   | 32.0%         | 16.2%        |

Outperforms 7 SOTA baselines, showing robustness across bear (late 2023-early 2024) and bull
(mid-2025) regimes. The key insight: strategy _lifecycles_ matter — a narrative mode rises,
dominates, decays, and is replaced. The system tracks this lifecycle rather than assuming
static alpha.

**For trade-maxxin:** MEME's narrative-mode lifecycle is the conceptual model for how
deep-memory regime beliefs should be structured. A "momentum narrative mode" has a lifecycle
that can be tracked empirically. When a mode decays, the desk should reduce exposure to
strategies predicated on it.

### 2.5 GT-Score — Anti-Overfitting Objective Function (January 2026)

**Paper:** [arXiv:2602.00080](https://arxiv.org/abs/2602.00080)

A critical finding: the objective function used during optimization determines whether
strategies generalize. The GT-Score is designed specifically to resist overfitting:

**Formula:** `GT-Score = (μ · ln(z) · r²) / σ_d`

Where:

- μ = mean return per observation
- ln(z) = natural log of a Z-score measuring statistical significance vs. benchmark
- r² = consistency of returns (penalizes strategies relying on outlier trades)
- σ_d = downside deviation (penalizes only losses, not upside volatility)

**Verified performance comparison:**

| Metric               | GT-Score | Sharpe | Sortino |
| -------------------- | -------- | ------ | ------- |
| Training Returns     | 237.8%   | 395.6% | 421.4%  |
| Test Returns         | 43.6%    | 46.3%  | 49.3%   |
| Generalization Ratio | 0.365    | 0.185  | 0.185   |

GT-Score sacrifices 2-6pp of test returns but achieves **98% better generalization** (0.365
vs 0.185 ratio). Sharpe and Sortino produce higher training returns because they optimize for
spurious patterns — the GT-Score's ln(z) significance gate rejects noise-fitting.

**Implication for trade-maxxin:** The fitness function in the evolutionary loop MUST NOT
be raw Sharpe ratio. It should be something closer to GT-Score, incorporating:

1. Statistical significance (is this outperformance real or noise?)
2. Consistency (does it work across sub-periods, not just outlier trades?)
3. Downside asymmetry (we care about losses, not upside vol)

### 2.6 Reinforcement Learning — Documented Pitfalls (Systematic Review 2025)

**Paper:** [arXiv:2512.10913](https://arxiv.org/html/2512.10913v1)

A comprehensive meta-analysis of RL in financial trading. Key verified findings:

**Three fundamental pitfalls:**

1. **Non-stationarity** — Markets evolve due to regulatory changes, technological innovations,
   and changing participant behavior. RL algorithms assume stationary environments. Strategies
   optimized for one period often fail in the next.

2. **Reward hacking** — The reward function encodes what the agent optimizes. Classic example:
   if rewarded for being flat at end-of-day, the agent learns to close positions at day-end
   without learning to trade well intraday. Slight reward modifications produce radically
   different behavior.

3. **Sample inefficiency** — Limited historical data constrains learning, particularly
   problematic for intraday strategies with high-frequency dynamics.

**Meta-analysis findings (verified):**

- "Successful RL implementation in finance depends MORE CRITICALLY on implementation quality,
  domain expertise, and data preprocessing than on algorithmic sophistication"
- Algorithm choice (DQN vs. policy gradient) shows no statistically significant performance
  difference
- Feature quality matters more than feature quantity
- Hybrid methods (LSTM-RL combinations) show "moderate to high performance"
- RL premium highest for market making (0.488) and crypto (0.375), lowest for portfolio
  optimization

**Domain-specific RL applicability for trade-maxxin:**

- Market making: highest RL potential — but scoping says NOT market-making
- Crypto intraday: second highest — potentially applicable for intraday BTC/ETH
- Portfolio optimization: weak RL gains — use classical mean-variance or ML instead
- Position sizing: a narrow RL application where reward hacking is more manageable (reward =
  risk-adjusted PnL, not raw returns)

**Assessment:** RL is NOT the primary evolution mechanism for trade-maxxin. The non-stationarity
problem is too severe for strategies that need to work across years. RL may be applicable
in narrow, well-defined sub-problems (position sizing, execution optimization) where the
reward function is unambiguous and the decision horizon is short.

### 2.7 AlphaForgeBench — Benchmarking LLM Strategy Design (2026, KDD)

**Paper:** [arXiv:2602.18481](https://arxiv.org/abs/2602.18481) — presented at KDD 2026.

Establishes a rigorous benchmark for evaluating whether LLMs can generate executable alpha
factors and factor-based trading strategies. Key finding: LLMs should generate alpha factors
(interpretable, formula-based signals) rather than make direct trading decisions. This
decouples LLM reasoning from execution mechanics, enabling reproducible evaluation.

**For trade-maxxin:** Confirms the right division of labor — LLMs propose factor hypotheses;
classical systems test and deploy them. This is the exact Track A/Track B split above.

---

## 3. The Evolve Loop Architecture

Synthesizing the research above into a concrete architecture for trade-maxxin:

### 3.1 The LLM Strategic Evolution Loop (Track A)

```
StrategyIdeaAgent
  ↓ (generates hypothesis: factor, rationale, expected regime, expiry)
HypothesisCritiqueAgent (adversarial — searches for flaws before testing)
  ↓ (approved hypothesis)
BacktestOrchestrator (via NautilusTrader, point-in-time clean)
  ↓ (fitness metrics: GT-Score, Sharpe, Calmar, drawdown profile)
EvolvedStrategyValidator
  ↓ (out-of-sample gate: does it hold on held-out period?)
PostMortemAgent (on failures: what market regime did this fail in? why?)
  ↓ (structured failure analysis)
MemoryUpdateAgent (updates layered memory: shallow/intermediate/deep)
  ↓
HITLGate (user reviews significant new strategies before capital allocation)
```

**Key design decisions:**

- **StrategyIdeaAgent** uses financial domain knowledge + regime context from deep memory + recent episode traces from intermediate memory. It generates a structured hypothesis, NOT code.
- **HypothesisCritiqueAgent** is adversarial — it plays devil's advocate before any backtest runs, preventing wasted compute on obviously flawed ideas.
- **BacktestOrchestrator** handles code generation (translating hypothesis to executable strategy), backtest execution, and fitness scoring. This is classical, deterministic.
- **PostMortemAgent** is the key learning mechanism — it explains WHY a strategy failed in human-readable terms that can be stored in memory and inform future hypotheses.
- **MemoryUpdateAgent** decides which layer (shallow/intermediate/deep) a lesson belongs to based on the time horizon of the failure and its apparent durability.

### 3.2 The Classical Model Retraining Loop (Track B)

```
DriftMonitor (runs continuously on live signals)
  ↓ (detects: signal degradation, regime shift, correlation breakdown)
RetriggerGate (is drift significant enough to retrain?)
  ↓ (yes: triggered retraining)
DataPipelineNode (pull fresh training data, enforce point-in-time)
  ↓
ModelTrainerNode (retrain ML signal models with fresh data)
  ↓
ValidationNode (compare new model vs. old model on hold-out period)
  ↓
CapacityThrottleGate (if new model wins: deploy with reduced capital initially)
  ↓
LiveDeploymentNode (gradual capital scaling as live performance confirms)
```

**Drift detection approach (per literature):**

- **Statistical process control** on Sharpe ratio rolling windows (CUSUM or EWMA charts)
- **Minimum Regime Performance (MRP)** — measure how strategy holds up across structurally distinct market regimes
- **Hidden Markov Model** regime detection — the regime-aware LightGBM approach (NASDAQ-100 study, 2026) achieved Sharpe 1.18 using rolling HMM for regime conditioning
- **Structural break tests** — Kalman filters and Markov-switching models for detecting parameter instability

---

## 4. The Overfitting Problem — Rigorous Defenses

The single most important section in this research. Every defense below is necessary; none is
sufficient alone.

### 4.1 Out-of-Sample Gate (Walk-Forward Validation)

All strategy performance claims MUST pass walk-forward validation. The procedure:

1. **Training period** — strategy logic is developed and parameterized
2. **Validation period** (contiguous, follows training) — hyperparameter selection and fitness
   evaluation
3. **Test period** (contiguous, follows validation, NEVER touched during development) — final
   out-of-sample performance measurement

For multi-year strategies, use walk-forward with rolling windows:

- 3-year train / 6-month validate / 6-month test
- Roll forward 6 months; repeat
- Final judgment: is the strategy consistently profitable across MULTIPLE out-of-sample periods?

**Regime-aware segmentation (per 2026 literature):** Training and testing windows should be
conditioned on volatility or macroeconomic regimes. A strategy that works only in low-vol
regimes but claims "consistent outperformance" has overfitted to the regime distribution in
the training set.

**Paper reference:** Interpretable Hypothesis-Driven Trading (arXiv:2512.12924) — walk-forward
validation framework for market microstructure signals, emphasizing statistical rigor and
lookahead bias prevention.

### 4.2 The Multiple Testing Problem

When an evolutionary loop generates and tests 1,000 strategy variants, 50 will appear
profitable at 5% statistical significance by pure chance. This is p-hacking at scale.

**Defenses:**

- Use GT-Score (Section 2.5) which incorporates a significance gate — the ln(z) term penalizes strategies that outperform by narrow margins
- Apply Bonferroni correction or False Discovery Rate (Benjamini-Hochberg) to the population of tested strategies
- MadEvolve's approach: explicitly compare in-sample vs out-of-sample degradation against the theoretical p-hacking baseline from classical statistics (Section 7 of the paper)
- **Parameter budget cap** — more parameters = more overfitting. Cap at 15-20 named parameters per strategy.

### 4.3 Decay Detection in Live Strategies

The alpha decay problem: even genuinely profitable strategies lose their edge as competitors
find and exploit the same signal. Evidence: 2023-2025 data shows steady decline in many
quant factors once they become widely known.

**Monitoring approach:**

- Rolling 30-day Sharpe ratio vs. historical baseline: alert if 2-sigma below
- Rolling 90-day Information Coefficient for signal strategies: alert if approaching zero
- Regime conditioning: separate performance tracking in high-vol vs. low-vol periods
- **Minimum Regime Performance (MRP)** — flag strategies that show strong average performance
  but collapse in specific market regimes (e.g., performs well in trending markets but fails
  badly in ranging)

**Capital throttling on decay signals:**

- Stage 1 (Sharpe declining): reduce position size 50%
- Stage 2 (Sharpe negative for 30 days): halt new positions, close existing gradually
- Stage 3 (Negative Sharpe 60 days): strategy retired from live trading, queued for reanalysis

### 4.4 Regime-Luck vs. Genuine Alpha

The hardest problem: a strategy looks great because it happened to align with the dominant
regime during the backtest period, not because it captures a durable structural edge.

**Defenses:**

- **Regime-stratified backtesting** — measure performance separately in: trending markets,
  ranging markets, high-vol periods, low-vol periods, risk-off episodes, risk-on episodes.
  A genuine alpha should show positive Sharpe across MULTIPLE regime types.
- **Drawdown anatomy** — what fraction of the strategy's drawdowns coincide with specific
  regime conditions? If most drawdowns occur in one regime type, the strategy is implicitly
  a regime bet.
- **MEME framework insight** — track the "Mode of Thought" that justifies the strategy.
  If the narrative mode the strategy depends on shows evidence of decaying conviction
  in the market (via MEME-style clustering), treat this as a forward-looking decay signal.

### 4.5 New-Strategy Capital Throttling

All new strategies, regardless of how strong the backtest looks, must go through the
autonomy ladder before receiving meaningful capital:

```
Backtest approval → Paper trading (30+ days) → 0.1% account risk → 0.5% → 2% → full sizing
```

Kailash PACT is the enforcement mechanism — the graduated autonomy ladder ensures strategies
earn capital through demonstrated live performance, not retrospective fitting.

---

## 5. Episodic Memory and Self-Critique (Reflexion-Style Loops)

### 5.1 The PostMortemAgent Pattern

After every losing trade or strategy failure, a PostMortemAgent produces a structured
self-critique:

```python
class PostMortemSignature(Signature):
    trade_record: str = InputField(
        description="Complete trade record: entry, sizing, exit, P&L, market context"
    )
    strategy_hypothesis: str = InputField(
        description="The original hypothesis for this trade"
    )
    market_data_context: str = InputField(
        description="What was happening in the market during this trade"
    )
    failure_type: str = OutputField(
        description="hypothesis error | regime mismatch | execution error | risk management failure | noise"
    )
    root_cause: str = OutputField(
        description="What the agent got wrong in its hypothesis, and why"
    )
    regime_lesson: str = OutputField(
        description="What market condition caused this to fail, and what signal could detect it earlier"
    )
    memory_update: str = OutputField(
        description="What belief should be updated in which memory layer, and with what decay rate"
    )
    hypothesis_refinement: str = OutputField(
        description="How the original strategy hypothesis should be modified or abandoned"
    )
```

**Key design constraint (per agent-reasoning rules):** The PostMortemAgent LLM does ALL the
reasoning. There is NO if-else routing based on trade P&L, no keyword matching on the
failure type. The LLM classifies the failure, identifies the cause, and proposes the memory
update. The tool (memory storage) is a dumb endpoint that stores whatever the LLM decides.

### 5.2 Graph Memory and Strategic Abstractions

**Paper:** From Experience to Strategy: Empowering LLM Agents with Trainable Graph Memory
([arXiv:2511.07800](https://arxiv.org/html/2511.07800v1))

Recent work (2025) abstracts episodic agent trajectories into canonical paths over a finite
state machine, with reinforcement-driven weight optimization that calibrates the utility of
stored strategies based on downstream task performance.

**For trade-maxxin:** This suggests a more structured memory representation than flat
episodic storage — strategies can be represented as nodes in a graph, with edges representing
"strategy A works when strategy B fails" relationships. The graph weights are updated based on
live performance.

This is an area for future research rather than immediate implementation — the simpler
FinMem-style layered decay is the right starting point.

### 5.3 ATLAS — Dynamic Prompt Optimization for Trading Agents (October 2025)

**Paper:** [arXiv:2510.15949](https://arxiv.org/html/2510.15949v2)

ATLAS uses dynamic prompt optimization and multi-agent coordination, adapting strategy
reasoning based on accumulated trading experience. The key mechanism is updating the agent's
operational prompts based on what has worked and what has failed — the system "learns" by
improving how the LLM reasons, not just what it knows.

**For trade-maxxin:** This points to a meta-level evolution above the strategy level —
periodically updating the StrategyIdeaAgent's system prompt based on postmortem analysis
patterns. If the agent has repeatedly generated momentum strategies that fail in low-vol
regimes, the system prompt should explicitly note this bias and ask the agent to compensate.

---

## 6. Meta-Learning and Strategy Portfolio Allocation

### 6.1 The Meta-Allocator Pattern

The locked scoping establishes that a **meta-allocator** distributes capital across the desk's
strategies and horizons. This meta-allocator is itself an adaptive system:

**MetaAllocator approach (per MetaTrader literature):**

1. Maintain a portfolio of active strategies across horizons
2. Classify current market regime using regime detection (HMM, vol clustering)
3. Select which base strategies to weight heavily based on their historical regime performance
4. Re-allocate capital as regime signals shift

**MetaTrader architecture (arXiv:2210.01774):** Decomposes portfolio optimization into:

- **Base policy learning phase** — maintain diverse strategies for different market conditions
- **Meta-policy learning phase** — learn to recognize market conditions and select which base strategy to follow

**For trade-maxxin:** The MetaAllocator is a Kaizen agent that:

- Reads regime signals from the classical signal layer (not LLM-predicted)
- Has access to each strategy's conditional performance by regime
- Makes capital allocation decisions using LLM reasoning over that structured data
- Is subject to HITL approval for large re-allocations (per the autonomy ladder)

### 6.2 Regime Detection for Allocation

The meta-allocator needs reliable regime detection. Verified approaches:

- **Rolling HMM** (hidden states: trending/ranging/crisis) — the regime-aware LightGBM paper used this to condition on volatility regimes, achieving Sharpe 1.18 across 51 NASDAQ-100 stocks 2015-2026
- **Volatility clustering** — VIX-equivalent for each asset class, identifying high/low/transition states
- **Correlation regime** — when cross-asset correlations spike (risk-off), this is itself a regime signal

**Key finding (per literature):** "Strong regime dependence — negative returns during low volatility (2015-2019) versus positive returns during high volatility (2020-2024)" demonstrates that even simple regime conditioning fundamentally changes strategy viability.

### 6.3 RL for Meta-Allocation (Narrow Application)

The meta-allocation problem is ONE area where RL may be appropriate:

- **Well-defined reward** — risk-adjusted portfolio return
- **Stationary-ish environment** — regime classification reduces the non-stationarity problem by treating the regime as part of the state
- **Short decision horizon** — daily or weekly rebalancing

**POW-dTS (Discounted Thompson Sampling for policy weighting):** A novel approach (2025) that allows agents to dynamically select and combine pretrained policies, enabling continual adaptation to shifting market conditions. This is the right RL application — NOT trading asset prices directly, but allocating between existing strategies.

---

## 7. Kailash Platform Mapping

### 7.1 Core SDK — Cyclic Evolution Workflow

The Kailash Core SDK's `CycleBuilder` API supports cyclic workflows with convergence
detection, which is exactly the shape of the evolution loop.

```python
from kailash.workflow.builder import WorkflowBuilder

def build_evolution_cycle() -> WorkflowBuilder:
    """
    One cycle of the LLM strategy evolution loop.
    The orchestrator (runtime) calls this repeatedly with
    convergence detection on the strategy fitness metric.
    """
    workflow = WorkflowBuilder()

    # Stage 1: Generate hypothesis (LLM reasoning)
    workflow.add_node("KaizenAgent", "strategy_ideator", {
        "agent_type": "strategy-ideator",
        "memory_context": "load_all_layers",
        "regime_context": "current_regime_summary",
    })

    # Stage 2: Adversarial critique (LLM reasoning)
    workflow.add_node("KaizenAgent", "hypothesis_critic", {
        "agent_type": "hypothesis-critic",
        "critique_depth": "deep",
    })

    # Stage 3: Code generation (deterministic translation)
    workflow.add_node("PythonCodeExecutorNode", "strategy_coder", {
        "code_template": "nautilustrader_strategy",
        "param_budget_cap": 20,
    })

    # Stage 4: Backtest (deterministic evaluation)
    workflow.add_node("PythonCodeExecutorNode", "backtester", {
        "engine": "nautilustrader",
        "data_mode": "point_in_time",
        "fitness_fn": "gt_score",
    })

    # Stage 5: Out-of-sample gate (structural check)
    workflow.add_node("ConditionalNode", "oos_gate", {
        "condition": "gt_score_oos > threshold",
        "threshold": 0.15,  # minimum generalization ratio
    })

    # Stage 6: Postmortem (LLM reasoning on failures)
    workflow.add_node("KaizenAgent", "postmortem_analyst", {
        "agent_type": "postmortem-analyst",
        "trigger": "on_failure_or_learning",
    })

    # Stage 7: Memory update (structured storage)
    workflow.add_node("DataFlowNode", "memory_updater", {
        "operation": "upsert_layered_memory",
        "decay_rates": {"shallow": 0.1, "intermediate": 0.02, "deep": 0.005},
    })

    # Stage 8: HITL gate for winners
    workflow.add_node("NexusHTILGate", "human_review_gate", {
        "trigger": "on_passing_oos_gate",
        "approval_required": True,
    })

    # Wire stages
    workflow.add_connection("strategy_ideator", "result", "hypothesis_critic", "hypothesis")
    workflow.add_connection("hypothesis_critic", "approved_hypothesis", "strategy_coder", "spec")
    workflow.add_connection("strategy_coder", "executable_strategy", "backtester", "strategy")
    workflow.add_connection("backtester", "fitness_metrics", "oos_gate", "metrics")
    workflow.add_connection("oos_gate", "passed", "human_review_gate", "candidate")
    workflow.add_connection("oos_gate", "failed", "postmortem_analyst", "failure_record")
    workflow.add_connection("backtester", "full_results", "postmortem_analyst", "trade_record")
    workflow.add_connection("postmortem_analyst", "memory_update", "memory_updater", "update")

    return workflow
```

**Execution pattern:**

```python
# DO: runtime.execute(workflow.build()) — never workflow.execute(runtime)
runtime = LocalRuntime()
results, run_id = runtime.execute(workflow.build())
```

### 7.2 Kaizen — Agent Framework for Evolution

The `KaizenAgent` base class is the substrate for all LLM-reasoning nodes:

```python
# LLM-first: the Signature describes what the LLM reasons about
# Code does NOT pre-route or pre-classify — LLM owns all decisions

class StrategyIdeatorSignature(Signature):
    regime_context: str = InputField(
        description="Current market regime summary: vol level, trend direction, cross-asset correlations"
    )
    deep_memory: str = InputField(
        description="Active strategic beliefs from deep memory: macro framework, structural themes"
    )
    intermediate_memory: str = InputField(
        description="Recent event clusters from intermediate memory: sector rotations, earnings reactions"
    )
    shallow_memory: str = InputField(
        description="Recent market data summary from shallow memory: last 24h price action, news"
    )
    evolution_history: str = InputField(
        description="Previous 20 strategy attempts with their outcomes and failure modes"
    )
    hypothesis_type: str = OutputField(
        description="momentum | mean-reversion | event-driven | regime-specific | correlation | carry"
    )
    strategy_hypothesis: str = OutputField(
        description="The trading hypothesis in plain language, including predicted market mechanism"
    )
    expected_regime: str = OutputField(
        description="The market condition under which this strategy should outperform"
    )
    failure_modes: str = OutputField(
        description="Conditions under which this strategy is expected to fail"
    )
    testability: str = OutputField(
        description="How to measure if this hypothesis is working or failing in live trading"
    )
```

### 7.3 Kaizen ML — Classical Model Retraining

The Kaizen ML framework handles Track B — signal model retraining:

- **DriftDetectionNode** — monitors signal degradation using statistical tests
- **RetrainingTriggerNode** — fires when drift exceeds configured thresholds
- **ModelTrainerNode** — manages the full sklearn/XGBoost/LightGBM training pipeline
- **ModelValidatorNode** — compares new vs. old model on hold-out data
- **ModelRegistryNode** — versioned storage of deployed models with rollback capability

### 7.4 DataFlow — Point-in-Time Memory Storage

All memory (shallow/intermediate/deep) and strategy performance data is stored in DataFlow
with strict point-in-time discipline:

```python
# Memory retrieval is always point-in-time:
# "what did we know at decision_timestamp?"
# — NO future information contamination
```

### 7.5 PACT — Autonomy Ladder for Strategy Deployment

PACT enforces the graduated autonomy ladder:

- New strategies start at paper-trading envelope
- HITL approval gates every promotion (paper → tiny live → scaled live)
- Audit trail of every evolution cycle and deployment decision
- Capital throttling enforced at the PACT governance layer, not the strategy layer

### 7.6 Nexus — HITL Interface

The HITL gate presents the strategy candidate to the user:

- Strategy hypothesis + rationale (LLM-generated, plain language)
- Backtest metrics (walk-forward Sharpe, GT-Score, max drawdown, regime performance breakdown)
- Failure mode analysis (what would break this strategy)
- Comparison to existing similar strategies in the portfolio
- **User decision:** approve (deploy to paper trading) / reject / modify hypothesis

---

## 8. Design Risks and Mitigations

### Risk 1: The Evolution Loop Finds Noise

**Risk:** The evolutionary loop generates 1,000 candidates, finds 50 with positive test
Sharpe, deploys them, and they all fail live. This is the p-hacking nightmare at scale.

**Mitigations:**

- GT-Score fitness function (Section 4.2) — significance gate built into the objective
- Multiple testing correction — FDR adjustment on the population of tested strategies
- Walk-forward validation with regime conditioning — not just train/test split
- Paper trading gate before any live capital
- Capital throttling: start at minimum viable size, scale only on live Sharpe confirmation
- **Hard rule:** A strategy cannot be promoted to live trading unless it has positive GT-Score
  in at least 3 of the 4 most recent walk-forward windows

### Risk 2: Memory Accumulates Wrong Lessons (Oracle Fallacy)

**Risk:** The PostMortemAgent retrieves similar past episodes that contain post-hoc
information ("this failed because of the Fed announcement tomorrow") and encodes this
into memory, making future decisions depend on information that wasn't available.

**Mitigations:**

- Point-in-time discipline in memory retrieval — only information available at the decision
  timestamp is surfaced
- Structured memory schema that separates "decision-time context" from "outcome-time analysis"
- PostMortem explicitly reviews only information available at trade entry, not outcome
- Periodic memory audits: review deep memory beliefs against current empirical evidence

### Risk 3: RL Reward Hacking

**Risk:** If RL is used for position sizing or meta-allocation, the agent finds reward
function loopholes — e.g., closing all positions before market open to avoid overnight risk
(and volatility in the reward signal) rather than genuinely managing exposure.

**Mitigations:**

- Restrict RL to narrow, well-specified sub-problems (sizing only, not strategy selection)
- Reward function must include transaction costs, slippage, and overnight risk premiums
- Human review of policy behavior in simulation before any live deployment
- Hard constraints on RL actions (max position size, turnover limits) that cannot be
  hacked around
- Regular behavioral audits: does the RL agent's behavior match the intended behavior?

### Risk 4: Strategy Portfolio Correlation

**Risk:** The evolutionary loop generates many strategies that all look different but are
exposed to the same underlying factor (e.g., momentum), so when momentum reverses, the
entire portfolio draws down simultaneously.

**Mitigations:**

- MAP-Elites diversity maintenance — explicitly require diversity in the evolved population
- Portfolio-level correlation monitoring: if correlation between strategy returns exceeds
  threshold, reduce combined allocation
- Regime performance decomposition: understand which regime each strategy depends on
- MetaAllocator explicitly accounts for strategy correlation in its allocation decisions

### Risk 5: LLM Hallucination in Strategy Generation

**Risk:** The StrategyIdeaAgent proposes a strategy based on a misremembered or hallucinated
market fact ("momentum anomaly was documented in this paper" — paper doesn't exist, anomaly
never documented).

**Mitigations:**

- HypothesisCritiqueAgent adversarially challenges all factual claims
- Strategy hypotheses must cite specific, verifiable market mechanisms (not "momentum works")
- Backtest is the ground truth — hallucinations get filtered by empirical evaluation
- PostMortemAgent reviews whether the stated mechanism actually appeared in the data during
  trades when the strategy worked

### Risk 6: Overfitting to Recent Regime (Recency Bias)

**Risk:** The evolution loop runs continuously, and if markets have been in a trending regime
for 6 months, the loop generates predominantly trend-following strategies. The portfolio
becomes concentrated in trend-following right before a regime shift.

**Mitigations:**

- Training data must span multiple complete regime cycles, not just recent history
- Regime-stratified fitness: require positive performance in EACH of the major regime types
  in the training history, not just overall positive performance
- MetaAllocator explicitly limits exposure to any single regime type
- Human periodic review: "what regimes are we implicitly betting on right now?"

---

## 9. Open Questions and Decisions Required

1. **Evolution frequency:** How often should the evolution loop run? Daily, weekly, monthly?
   More frequent = adapts faster to changing markets but also more p-hacking risk. The
   literature suggests monthly retraining for classical models, but LLM hypothesis generation
   could run more frequently.

2. **Memory size limits:** FinMem's deep memory layer has "low decay" but still decays.
   At what point should the system explicitly purge deep memory? How do we ensure the system
   can "forget" a wrong macro belief rather than slowly decaying toward zero?

3. **Fitness function calibration:** The GT-Score uses r² (return consistency) and ln(z)
   (statistical significance). What specific thresholds should gate strategy promotion
   vs. rejection for this system's capital scale and risk tolerance?

4. **Human oversight intensity:** The scoping mandates HITL gates. But if the evolution loop
   runs weekly and generates 100 candidates, requiring human review of all of them is
   impractical. What is the right trigger: only candidates that pass the OOS gate? Only
   candidates that exceed a capital threshold? All candidates for the first 6 months?

5. **RL scope:** Should RL be used for position sizing? The meta-analysis shows narrow RL
   applications (well-defined reward, short horizon) can work. But the reward hacking risk is
   real. The alternative is classical sizing (Kelly criterion, risk parity) which is fully
   interpretable but less adaptive.

6. **Multi-asset cross-contamination:** If the evolution loop generates a strategy that
   works in BTC but the hypothesis is about momentum in illiquid assets, can the MetaAllocator
   generalize this to crypto mid-caps? Or is each asset class evolution isolated?

---

## 10. Summary: What Genuine Learning Looks Like

Genuine learning in this system is characterized by:

- **Improving walk-forward performance** — not just backtest performance, but out-of-sample
  performance across rolling test windows. If the system is genuinely learning, the average
  OOS Sharpe of promoted strategies should improve over time.
- **Strategy half-lives extending** — if early promoted strategies decay quickly in live
  trading, and later promoted strategies persist longer, this is evidence the system is
  finding more durable alpha.
- **Memory becoming more accurate** — regime beliefs encoded in deep memory should be
  periodically audited against empirical performance. If the memory is accurate, strategies
  conditioned on a particular regime belief should outperform when that regime is detected.
- **Failure mode diversity** — if the system's failing strategies all fail for the same
  reason (regime mismatch, poor execution), the PostMortemAgent is generating useful lessons.
  If failures are diverse and uncorrelated, the system is adequately diversified.

The opposite — curve-fitting to noise — is characterized by:

- High backtest Sharpe, low live Sharpe across all strategies
- Strategy half-lives shorter than the training window
- Strategies all failing simultaneously (portfolio correlation spike)
- PostMortem diagnoses that don't generalize (each failure is "unique")

The GT-Score, walk-forward validation, regime stratification, memory audits, and capital
throttling are the structural defenses. The human oversight at the HITL gates is the
judgment layer that catches what the automatic defenses miss.

---

## 11. Key References

- [MadEvolve (arXiv:2605.23007)](https://arxiv.org/abs/2605.23007) — evolutionary optimization of trading systems with LLMs (May 2026)
- [QuantEvolve (arXiv:2510.18569)](https://arxiv.org/abs/2510.18569) — multi-agent evolutionary framework (Oct 2025)
- [FinMem (arXiv:2311.13743)](https://arxiv.org/abs/2311.13743) — layered memory architecture for trading agents
- [MEME (arXiv:2602.11918)](https://arxiv.org/abs/2602.11918) — modeling evolutionary modes of financial markets (Feb 2026)
- [GT-Score (arXiv:2602.00080)](https://arxiv.org/abs/2602.00080) — robust objective function for reducing overfitting (Jan 2026)
- [RL in Finance Systematic Review (arXiv:2512.10913)](https://arxiv.org/abs/2512.10913) — comprehensive meta-analysis of RL pitfalls and mitigations (Dec 2025)
- [AlphaForgeBench (arXiv:2602.18481)](https://arxiv.org/abs/2602.18481) — benchmarking LLM strategy design (KDD 2026)
- [Agentic Trading Survey (arXiv:2605.19337)](https://arxiv.org/abs/2605.19337) — Oracle Fallacy, reproducibility crisis, agent failure modes (May 2026)
- [ATLAS (arXiv:2510.15949)](https://arxiv.org/html/2510.15949v2) — dynamic prompt optimization for trading agents (Oct 2025)
- [TradingAgents (arXiv:2412.20138)](https://arxiv.org/abs/2412.20138) — multi-agent trading firm architecture (Dec 2024)
- [Graph Memory (arXiv:2511.07800)](https://arxiv.org/html/2511.07800v1) — trainable graph memory for LLM agents (Nov 2025)
- [Walk-Forward Framework (arXiv:2512.12924)](https://arxiv.org/abs/2512.12924) — rigorous validation for market microstructure signals (Dec 2025)
