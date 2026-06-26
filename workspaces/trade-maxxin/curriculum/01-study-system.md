# 01 — Study System: The Learning Engine for trade-maxxin

**Audience:** Jack Hong — founder, building trade-maxxin from scratch.
**Purpose:** Design the daily/weekly learning machine that turns the curriculum into genuine
expert-level understanding as fast as humanly possible. This is not a reading list. It is an
operating system for your brain during the build.

**Cross-reference:** The six curriculum tracks live at `curriculum/tracks/T1–T6`. This
document is the meta-layer: how you run those tracks, how you measure progress, and how you
avoid fooling yourself.

---

## 0. The Central Constraint

You are learning to build a multi-asset, multi-horizon AI trading desk. The knowledge base
spans four separate technical stacks: quantitative finance, machine learning / classical AI,
LLM agent engineering, and the Kailash SDK platform. Most learners spend years on each
separately. The fastest path collapses them into one project — trade-maxxin itself — where
every learning goal maps directly to a component you are about to build.

**Real time estimate for a sharp, full-time-motivated human learner:**

| Phase | Coverage | Hours | Wall-clock |
|-------|----------|-------|------------|
| Fast-track minimum | Pareto 20% across all tracks | 60–90 h | 2–3 weeks |
| Build-competent | Full T1–T5 (T6 skimmed) | 180–240 h | 6–8 weeks |
| Deep mastery | All six tracks, all capstones | 350–450 h | 3–4 months |

These are honest estimates for a learner putting in 6–8 focused hours per day. The fast-track
minimum means you understand the system well enough to direct the build and review output
critically. Deep mastery means you can design novel strategies and identify subtle failure
modes without assistance.

---

## 1. The Pareto Map — What to Learn First

Not all knowledge is equal. These are the 10 concepts that unlock 80% of your ability to
build and evaluate trade-maxxin:

1. **Leakage-free backtesting** (from `01-research/05-backtesting-simulation.md`) — the single
   highest-leverage concept in the entire curriculum. If you misunderstand this, every "proven
   edge" is an artifact. The LLM hindsight-leakage variant is unique to this system and must
   be internalised before any strategy work begins.

2. **The LLM/Classical split** (from `00-scoping.md` AI philosophy + `10-classical-quant-layer.md`)
   — LLMs own reasoning/narrative/orchestration; classical owns numeric/signal/execution. This
   is the load-bearing architectural decision that shapes every component boundary.

3. **The four asset class mechanics** (from `01-research/11-asset-class-engines.md` + T1 track)
   — crypto perps and funding rates, FX rollover, equity microstructure, ETF creation/redemption.
   These determine what data you need and what costs kill a strategy.

4. **Multi-agent desk design** (from `01-research/09-llm-agent-architecture.md`) — how to
   build a desk of specialised LLM agents that debate, critique, and converge on a thesis without
   groupthink. The TradingAgents paper (arXiv:2412.20138) is the single best reference.

5. **Risk and position sizing** (from `01-research/07-risk-autonomy-safety.md`) — Kelly criterion,
   VaR, drawdown limits. The autonomy ladder cannot be climbed without a hard risk layer between
   the strategy signal and real orders.

6. **Kailash Core SDK workflow/node pattern** (from `.claude/skills/01-core-sdk`) — `WorkflowBuilder`,
   `add_node`, `runtime.execute(workflow.build())`. Every component is a workflow. You must
   understand nodes and connections before touching any framework.

7. **Kailash Kaizen agent construction** (from `.claude/skills/04-kaizen` + `02-framework-mapping/01`) —
   `BaseAgent`, `Signature`, `InputField`, `OutputField`. The real API surface, not the phantom
   one. The framework-mapping file carries verified import probes that override the skill docs.

8. **DataFlow point-in-time pattern** (from `02-framework-mapping/03-dataflow-data-platform.md`) —
   the single sanctioned pattern for time-series market data is `ConnectionManager` + one isolated
   SQL module. Survivorship bias lives in data infrastructure. Understanding this prevents the most
   common research sin.

9. **The evolve mechanism** (from `01-research/12-evolve-mechanism.md`) — how the system genuinely
   improves over time: strategy mutation, A/B promotion, regime-aware gating, memory consolidation.
   This is the differentiator that makes the system more than a static strategy portfolio.

10. **PACT autonomy ladder** (from `02-framework-mapping/05-pact-governance.md`) — `GovernanceEngine.verify_action()`
    as the single fail-closed gate between any agent decision and a real order. The graduated-autonomy
    design (D4 in the scoping doc) is only as safe as this layer.

---

## 2. Active Recall Engine

Reading is the weakest form of learning. The study system is built on active retrieval — the
act of generating an answer from memory, without looking. This is the most well-supported
finding in cognitive science (Roediger & Karpicke, 2006; Kornell & Bjork, 2008).

### 2.1 The Daily Recall Protocol

Every study session opens with a 10-minute recall sprint before opening any notes:

```
1. Pick 3–5 concepts from the previous session.
2. Write (or say aloud) everything you know about each — without looking.
3. Note explicitly: what am I uncertain about? What did I not know?
4. Only then open the notes to check and fill gaps.
```

The uncertainty list is the signal. If you can write three sentences about something and you
are not sure if they are right, that is your study target for today. If you can write a full
paragraph and you know it is right, that concept is consolidated — move on.

### 2.2 Anki Deck Structure

The curriculum's fact/formula/API layer is best managed with spaced repetition. Anki is the
recommended tool (free, open source, available at apps.ankiweb.net). The deck structure maps
to the six tracks:

**Deck: trade-maxxin::T1 Markets**
- Cards: funding rate formula, FX rollover mechanics, equity microstructure (bid/ask/spread),
  ETF creation/redemption, circuit breaker thresholds, settlement T+0/T+2 per asset class

**Deck: trade-maxxin::T2 Strategies**
- Cards: momentum, mean reversion, carry, stat-arb definitions; Sharpe/Sortino/Calmar formulas;
  factor definitions (momentum, value, quality, low-vol); strategy horizon classification

**Deck: trade-maxxin::T3 Backtesting & Risk**
- Cards: five leakage failure modes (lookahead, survivorship, overfitting, cost unrealism,
  LLM hindsight); Kelly formula; VaR definition; max drawdown calculation; WFO procedure;
  NautilusTrader key concepts (venue, order book, tick data shapes)

**Deck: trade-maxxin::T4 AI/Agents**
- Cards: LLM/classical split principle; TradingAgents paper architecture (4 analysts, 2
  researchers, portfolio manager, risk manager); ReAct loop definition; RAG retrieval steps;
  HITL gate triggers; debate/consensus patterns; memory types (episodic, semantic, procedural)

**Deck: trade-maxxin::T5 Kailash SDK**
- Cards: `workflow.add_node("NodeType", "id", {params})` syntax; `runtime.execute(workflow.build())`
  pattern; `BaseAgent` + `Signature` + `InputField/OutputField`; `ConnectionManager` pattern;
  `GovernanceEngine.verify_action()` contract; `SharedMemoryPool` API; core node types by category
  (reference `.claude/skills/08-nodes-reference`)

**Deck: trade-maxxin::T6 Regulation & Product**
- Cards: RIA vs fund thresholds; MiFID II best execution; AML/KYC triggers; FINRA reporting
  categories; investor persona types (from `01-research/04-investor-personas.md`); multi-tenant
  data isolation requirements

**Card format recommendation:** Use cloze deletion (fill-in-the-blank) for formulas and API
signatures. Use question/answer for conceptual distinctions. Aim for atomic cards — one fact
per card. If a card takes more than 20 seconds to answer, split it.

**New cards per day:** 20–30 new cards during active learning phases. Review budget: 15–20
minutes per day for mature cards. Do not skip the review session even on build days — the
compounding only works if it is consistent.

---

## 3. The Feynman Technique — Testing Real Understanding

The most dangerous trap in technical learning is the *illusion of competence*: you read a
concept, it makes sense as you read it, you feel you understand it. You do not. You recognise
it. Recognition and recall are different. Recall and explanation are different.

The Feynman Technique forces the gap open:

```
1. Choose a concept you have studied.
2. Write an explanation as if you are teaching it to a smart 16-year-old with no background.
3. Every time you reach for jargon without being able to explain it in plain words,
   you have found a gap.
4. Go back to the source material and resolve the gap specifically.
5. Re-explain until you can do it without jargon.
```

Apply this technique at the end of every module before moving to the capstone build. Write
the explanation in a scratch file — not in your head. Writing forces specificity.

**Example application for the LLM/classical split:**
- Bad explanation: "LLMs handle the fuzzy stuff and classical AI handles the quant layer."
- Feynman test: What exactly does "fuzzy" mean? Why can't an LLM predict prices? What
  specifically does "signal extraction" mean? What is the handoff mechanism?
- Good explanation: "An LLM cannot reliably predict that BTC will be at $62,400 in three
  hours. But it can read the FOMC minutes released today, cross-reference the implied policy
  path against current positioning in crypto, and produce a structured thesis: 'Risk-off regime
  likely for 48–72h; reduce leverage on BTC perps; FX carry plays face headwind.' A gradient
  boosted tree then takes the numeric features (price momentum, funding rate, volatility regime
  flag from the LLM thesis) and computes a position size in basis points. These are different
  tasks. The tree cannot read the minutes. The LLM cannot do the math reproducibly."

Keep your Feynman explanations. They become the foundation for the "discuss with me" sessions
in the next section.

---

## 4. The Agent Desk as Socratic Tutor

trade-maxxin itself — the system you are building — contains agents whose job is to reason
about trading. These same agents can serve as Socratic tutors while you are learning. This is
one of the structural advantages of the project-based approach.

### 4.1 The "Discuss with Me" Protocol

Once the Nexus API layer is live (Track T5, Phase 2 of the build), you can engage the desk
directly. Before that, you can use the Kaizen agent runner or simply the base Claude interface
with the research files loaded as context.

**Session structure for a Socratic discussion:**

```
You: "I want to test my understanding of [topic]. Play the role of a skeptical quant
     interviewer. I will explain [concept] and you push back on anything vague,
     circular, or wrong. Do not be gentle."

Then: deliver your Feynman explanation.
Then: defend it under questioning.
```

**Good topics for early Socratic sessions:**
- "Why does LLM hindsight leakage in backtesting matter, and how does the
  forward-only agent architecture defend against it?"
- "Explain the Kelly criterion and why naive Kelly is dangerous in live trading."
- "What is the difference between look-ahead bias and data snooping bias?"
- "Why would we use HRP portfolio optimization rather than mean-variance?"
- "Walk me through how a funding rate arbitrage trade works and what can go wrong."

The desk is not a passive tutor — it will find the holes in your reasoning. The goal is not
to "win" the discussion. The goal is to locate the gaps.

### 4.2 After Modules Are Built: Probe the System

Once a component of trade-maxxin is built, you can probe it as a learner:
- Submit news articles to the information-synthesis layer and observe how the desk responds
- Ask the thesis agent to explain its reasoning on a past trade
- Query the strategy memory to understand why a strategy was promoted or demoted
- Present the risk agent with a hypothetical position and ask for an analysis

Building and then querying your own system is the highest-fidelity learning loop available.
The system's output reveals your own understanding — and its gaps reveal yours.

---

## 5. Project-Based Learning — Building as the Primary Learning Mechanism

Every module in the curriculum ends in a concrete build. This is not optional. The build is
the learning, not a test of the learning.

**The principle:** you do not understand a concept until you have implemented it and seen it
fail. The failure is the teacher. A leakage check in a backtest is abstract until you run a
strategy that looks incredible and then watch it collapse when you enforce point-in-time data.

### 5.1 The Build-Debug-Reflect Loop

```
1. Read the module (absorb concepts, add Anki cards).
2. Attempt the capstone build WITHOUT looking at the solution path.
3. When stuck: note exactly what you do not understand before asking for help.
4. After build succeeds: explain what you built to the Feynman standard.
5. After build succeeds: add 2–3 new Anki cards for the API/pattern you just learned.
6. After build succeeds: write one paragraph in your journal about what surprised you.
```

Step 3 is critical. The temptation is to ask for help immediately when stuck. Resist it for
at least 15–20 minutes. The struggle is where learning happens. The moment of "oh, I see
why" is not available if you are shown the answer.

### 5.2 The Deliberate Practice Standard

Deliberate practice (Ericsson, 1993) is practice at the edge of current ability, with
immediate feedback and correction. Reading about backtesting is not deliberate practice.
Running a backtest that contains a leak, diagnosing the leak yourself, and fixing it is.

For each capstone build:
- Work at the edge of your understanding, not in the comfort zone
- Get feedback on your output (use the "discuss with me" protocol, or have the agent desk
  critique the design)
- Identify the specific gap, close it, and verify the close

The curriculum tracks are ordered by dependency. Do not skip ahead. The capstones build on
each other.

---

## 6. Interleaving — Do Not Block-Study a Single Topic

Blocked study (finishing all of T1 before starting T2) produces better short-term performance
but worse long-term retention than interleaved study (Kornell & Bjork, 2008; Rohrer & Taylor,
2007). The reason: interleaving forces your brain to repeatedly retrieve the context for each
topic, strengthening retrieval pathways.

**Recommended interleaving schedule during active learning:**

| Session | Primary | Secondary |
|---------|---------|-----------|
| Morning | Current track deep work (2–3 hours) | Anki review (20 min) |
| Afternoon | Build work on capstone | Review prior module's Feynman explanation |
| Evening | "Discuss with me" on today's topic | Add new Anki cards |

**Cross-track interleaving:** Once T1 is complete, introduce T2 and T3 in parallel rather
than finishing T2 before starting T3. The concepts connect — strategy taxonomy (T2) and
backtesting discipline (T3) are tightly coupled, and studying them together produces better
understanding of both.

---

## 7. Daily and Weekly Cadence

### 7.1 The Daily Rhythm (6-hour focused day)

| Time | Activity | Duration |
|------|----------|----------|
| 09:00 | Anki review (mature cards) | 20 min |
| 09:20 | Active recall sprint from yesterday | 10 min |
| 09:30 | Primary reading block (current module) | 90 min |
| 11:00 | Build / coding (capstone or component) | 90 min |
| 12:30 | Break | 30 min |
| 13:00 | Feynman write-up OR Socratic discussion | 45 min |
| 13:45 | New Anki card creation | 15 min |
| 14:00 | Secondary reading (adjacent module or research file) | 60 min |
| 15:00 | Build continuation | 60 min |
| 16:00 | Journal entry (one paragraph: what surprised me today) | 15 min |

Adjust to your own rhythms. The key constraint is: never let a day pass with zero active
recall and zero build work. Reading alone, even intensive reading, is not a study day.

### 7.2 The Weekly Review (Friday or Saturday, 90 minutes)

```
1. Open Anki stats — what is your retention rate on mature cards? (target: >85%)
2. List every concept you studied this week from memory (no notes).
3. For each concept: can you explain it at the Feynman standard? Audit honestly.
4. Which capstone builds are complete? What remains?
5. What were the three most surprising or counterintuitive things this week?
6. What is the highest-priority gap heading into next week?
7. Set three specific learning goals for next week (not "understand T3" but
   "be able to explain why WFO prevents overfitting better than simple train/test split").
```

The weekly review is where you catch drift — when you have been covering material without
it sticking. The Anki retention rate is the most honest signal. Below 80% means you are
adding cards faster than you are consolidating them. Slow down, add fewer new cards, and
increase review time.

---

## 8. Measuring Progress Objectively

The illusion-of-competence trap is most dangerous because it feels like progress. You need
external signals that your understanding is real.

### 8.1 The Six Objective Checkpoints

| Checkpoint | What it tests | How to verify |
|------------|--------------|---------------|
| **C1: Explain cold** | Can you explain concept X to a skeptical listener without notes? | Socratic session with the agent desk |
| **C2: Build from scratch** | Can you implement the component without referring to the solution? | Capstone build with no hints |
| **C3: Debug an error** | Can you diagnose why a component is failing? | Introduce a deliberate bug and fix it |
| **C4: Design extension** | Can you design a new feature that fits the existing architecture? | Design review with the agent desk |
| **C5: Spot the leak** | Can you identify a subtle leakage error in a backtest? | Run the deliberately-leaky fixture in T3 |
| **C6: Survive an interview** | Can you answer hard questions without flinching? | 30-min adversarial Q&A session |

### 8.2 Milestone Gates

Before advancing from one track to the next, pass the gate:

**T1 Gate:** Given any of the four asset classes, explain the market microstructure, the key
cost components, the liquidity profile, and how it affects strategy design. Build a paper
trading connection to at least one live API (Alpaca, OANDA, Bybit testnet, or Polygon.io
for historical).

**T2 Gate:** Classify five sample strategies by type, horizon, and the signal family. Explain
the empirical evidence for and against each strategy type. Build a simple mean-reversion
signal on daily crypto data.

**T3 Gate:** Run the deliberately-leaky backtest fixture. Diagnose all five leakage types.
Re-run after patching each. Explain why the sharpe dropped and which leak was causing each
inflation. This is the hardest gate. Do not skip it.

**T4 Gate:** Build a two-agent debate on a real market thesis (one bull, one bear). The
debate must use real recent data from at least one information source. The agents must
produce a structured output (thesis, confidence, recommended position, stop condition).

**T5 Gate:** Build the minimal end-to-end workflow: information ingestion → thesis agent →
classical signal → risk gate → paper order. Every component is a Kailash node or agent.
The workflow runs without errors on a test scenario.

**T6 Gate:** Describe the regulatory path from personal trading to managing others' capital.
Identify the three highest-compliance-risk features of trade-maxxin's architecture and how
the PACT governance layer addresses each.

---

## 9. Avoiding the Illusion-of-Competence Trap

This trap has specific, recognisable forms in technical learning. Know them by name so you
can catch yourself.

**Trap 1 — Fluency after reading.** The material made sense as you read it, so you move on.
Fix: close the material and immediately write everything you remember. Whatever you cannot
write, you did not retain.

**Trap 2 — Tutorial success.** You followed a tutorial and the code worked. You did not
understand it; you followed instructions. Fix: close the tutorial, delete the code, rebuild
it from scratch with only the documentation.

**Trap 3 — Recognition vs recall.** You see a concept in a quiz and recognise it. Recognition
is not recall. Fix: use Anki in recall mode only — generate the answer before flipping the
card. If you flip first and then think "yes, I knew that," you did not.

**Trap 4 — Passive reading of code.** You read a code example and it made sense. You cannot
write it. Fix: for every code pattern you study, type it out manually at least once. Typing
is not the goal — the friction is. It forces you to actively produce rather than passively
recognise.

**Trap 5 — The "I get it" feeling during explanation.** The agent desk explains something
and you feel you understand it. You do not. Fix: immediately try to re-explain it back in
your own words before the session ends. If you cannot, ask for the explanation again
differently.

**Trap 6 — Metric gaming.** You design your progress metrics in a way that is easy to hit.
Fix: the metrics in Section 8 are deliberately hard to game. "Can you explain it cold?" has
a simple test — try it, right now, without warming up.

---

## 10. Key References

These are concrete resources for each domain. Marked [verified current as of 2026] where
confirmed, [inferred] where based on training knowledge.

### Finance / Markets
- **"Advances in Financial Machine Learning" (Marcos López de Prado, 2018)** [inferred] —
  the canonical text on ML-driven quant finance. Chapter 5 (backtest methodology) and
  Chapter 17 (feature importance) are the most directly relevant.
- **"Quantitative Portfolio Management" (Michael Isichenko, 2021)** [inferred] — modern
  treatment of signal construction, portfolio construction, and execution in an ML context.
- **arXiv:2412.20138 (TradingAgents paper, Xiao et al., 2024/2025)** [verified — cited in
  `01-research/09-llm-agent-architecture.md`] — the most directly applicable multi-agent
  trading architecture paper. Read before T4.
- **QuantLib documentation** (quantlib.org) [verified] — for derivatives pricing concepts
  when working on the options/structured-product path (T1 deep-dive).

### Backtesting
- **NautilusTrader documentation** (nautilusTrader.io) [verified — cited in
  `01-research/05-backtesting-simulation.md`] — production-grade backtesting engine used
  in the build. Start with the quickstart guide before the T3 capstone.
- **Vectorbt documentation** (vectorbt.pro) [inferred] — faster for exploratory signal
  research before rigorous backtesting. Use vectorbt for prototyping, NautilusTrader for
  the real validation.
- **"The Evaluation and Optimization of Trading Strategies" (Pardo, 2008)** [inferred] —
  the authoritative source on Walk-Forward Optimization (WFO), the T3 gold standard for
  avoiding overfitting.

### Machine Learning / Classical Quant
- **XGBoost documentation** (xgboost.readthedocs.io) [verified] — canonical gradient
  boosting implementation; referenced throughout `01-research/10-classical-quant-layer.md`.
- **scikit-learn documentation** (scikit-learn.org) [verified] — for feature engineering
  pipelines, regime-detection models (HMM via hmmlearn), and the full preprocessing stack.
- **hmmlearn documentation** (hmmlearn.readthedocs.io) [verified] — for Hidden Markov
  Model regime detection, the foundation of the regime-aware signal layer.

### LLM Agent Engineering
- **Kailash Kaizen skill** (`.claude/skills/04-kaizen/`) — the primary reference for the
  `BaseAgent` + `Signature` pattern. Read this before any agent build.
- **Kailash Core SDK skill** (`.claude/skills/01-core-sdk/`) — the foundation. Workflow,
  node, runtime. Cannot be skipped.
- **DSPy documentation** (dspy.ai) [inferred as referenced in Kaizen architecture] —
  for understanding the declarative signature pattern that Kaizen's `BaseAgent` builds on.

### Kailash Platform
- **`.claude/skills/02-dataflow/`** — DataFlow ORM patterns. Contains the sanctioned
  point-in-time market data pattern. Read the skill before the T5 data-platform build.
- **`.claude/skills/03-nexus/`** — Nexus API and HITL patterns. The "discuss with me"
  channel that exposes the agent desk to the user is a Nexus deployment.
- **`.claude/skills/29-pact/`** — PACT governance. The autonomy ladder and every agent
  action gate. Critical for the T6 compliance build.

---

## 11. The Journal Practice

Keep a learning journal. One paragraph per study session, written at the end of the session
before you close anything. Three questions to answer:

1. What was the most surprising thing I learned today?
2. What am I still uncertain about?
3. What will I do differently in tomorrow's session based on today?

The journal serves two purposes. First, writing forces recall. Second, after four weeks of
daily entries, you have an objective record of your learning trajectory. When you feel you
are not making progress, the journal shows you whether that feeling matches reality.

Store journal entries at: `workspaces/trade-maxxin/journal/` (one file per week).

---

## 12. The Compound Learning Flywheel

The elements above compound together when run consistently:

```
Active recall  →  finds gaps  →  targeted re-study  →  Anki cards  →
spaced review  →  durable retention  →  frees working memory for complexity  →
Feynman test   →  exposes subtle gaps  →  Socratic discussion  →  resolves gaps  →
Build capstone →  forces application  →  surfaces new gaps  →  back to recall
```

The system is self-correcting. Each loop reveals the real state of your understanding
rather than the felt state. The felt state is always ahead of the real state for fast
learners — the system is designed to close that gap.

At the 6-week mark, you should be able to:
- Design and critique a trading strategy from concept to backtest to live deployment
- Identify any one of the five leakage failure modes in any backtest
- Explain the full agent desk architecture and the role of each agent
- Write a Kailash workflow node from scratch without reference
- Describe the regulatory path and compliance implications for the fund/RIA target

At that point, you are no longer a learner of this system — you are its most informed expert
and the person best positioned to direct its continued build.
