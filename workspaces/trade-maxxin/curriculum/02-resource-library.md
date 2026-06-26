# Trade-Maxxin Curated Resource Library

**Purpose**: The BEST external resources per curriculum track — ranked by ROI for this specific curriculum, tagged to the module(s) they serve, each with a minimum effective dose (MED) flag so you know exactly how much to consume before the returns diminish.

**Verification conventions**:
- `[verified June 2026]` — URL/availability confirmed via live web search this session
- `[inferred]` — availability assumed from known publisher/repo history; not live-checked this session

**Reading this file**: Jump to the track you're currently working on. Skim the ranked list; the top entry is the one resource you cannot skip. MED = "minimum effective dose" — the chapters/sections worth your time for this curriculum; the rest can be reference-only.

---

## Quick-Reference: The Eleven Non-Negotiables

One resource per track you must have before you start that track. Everything else is supplementary.

| Track | Non-Negotiable | Why |
|---|---|---|
| T1 Markets | Harris — *Trading and Exchanges* | Microstructure is the operating environment for every execution decision |
| T2 Strategies | López de Prado — *Advances in Financial Machine Learning* | The epistemological backbone of the entire desk |
| T3 Backtesting | NautilusTrader documentation | Research-to-live parity by design; your primary execution substrate |
| T4 AI Agents | TradingAgents paper (arXiv:2412.20138) | Closest published architecture to trade-maxxin's multi-agent design |
| T5 Kailash SDK | `.claude/skills/01-core-sdk/` (local) | The actual SDK; no substitute |
| T5 DataFlow | `.claude/skills/02-dataflow/` (local) | Point-in-time integrity lives here |
| T5 Kaizen | `.claude/skills/04-kaizen/` (local) | LLM agent framework; every agent you write uses this |
| T5 PACT | `.claude/skills/29-pact/` (local) | Autonomy ladder implementation |
| T5 Nexus | `.claude/skills/03-nexus/` (local) | Deployment surface |
| T6 Regulation | Chan — *Quantitative Trading* (2nd ed.) | Practical compliance and operational framing |
| Cross-cutting | Agentic Trading Survey (arXiv:2605.19337) | Maps the entire landscape of LLM-in-trading research through early 2026 |

---

## T1 — Markets, Instruments, and Execution

### Books

**1. Harris, Larry — *Trading and Exchanges: Market Microstructure for Practitioners* (Oxford University Press, 2003)**
- **Tracks/Modules**: T1·M1 (order flow), T1·M2 (price formation), T1·M3 (execution quality)
- **MED**: Ch 1–9 (Part I: Introduction + Part II: The Trading Industry) + Ch 10–14 (order types, spreads, market impact). Skip Part V (regulatory history) on first pass.
- **Why rank #1**: The practitioner bible for understanding WHY markets move, WHO takes the other side of every trade, and HOW your orders move prices. Essential for execution cost modeling (T3·M5).
- **Availability**: [verified June 2026] — widely available on Amazon, Oxford UP, and in most university libraries. ISBN 9780195144703.

**2. O'Hara, Maureen — *Market Microstructure Theory* (Blackwell, 1995)**
- **Tracks/Modules**: T1·M2 (price formation), T2·M1 (information asymmetry)
- **MED**: Ch 1–5 (the Kyle model, Glosten-Milgrom, inventory models). Skip Ch 6–9 on first read — they require the earlier chapters as prerequisites.
- **Why rank #2**: The theoretical foundation behind informed-vs-uninformed order flow — directly relevant when designing LLM-driven information processing agents (T4·M1).
- **Availability**: [inferred] — Blackwell/Wiley catalog; often available through university library access.

**3. Hasbrouck, Joel — *Empirical Market Microstructure* (Oxford University Press, 2007)**
- **Tracks/Modules**: T1·M2, T1·M3, T2·M4 (spread decomposition)
- **MED**: Ch 1–4 (trade-price dynamics, Roll model, VAR models). The econometric toolkit chapters (5–8) are useful once you're building signal models.
- **Why rank #3**: Bridges theory and measurement — shows how to estimate market impact and adverse selection from trade data, which feeds directly into T3·M5 transaction-cost modeling.
- **Availability**: [inferred] — Oxford UP catalog. PDF accessible via many institutional repositories.

### Papers

**4. Almgren, R. & Chriss, N. — "Optimal Execution of Portfolio Transactions" (Journal of Risk, 2000)**
- **Tracks/Modules**: T1·M3, T3·M5
- **MED**: Full paper (~30 pages). This is the foundational execution-cost framework.
- **Why**: The Almgren-Chriss model underlies every institutional execution benchmark (VWAP, TWAP, IS). Understanding it makes transaction-cost modeling in T3·M5 non-mysterious.
- **Availability**: [inferred] — freely accessible on Almgren's NYU faculty page and via SSRN.

**5. Cont, Rama — "Empirical Properties of Asset Returns" (Quantitative Finance, 2001)**
- **Tracks/Modules**: T1·M1, T2·M1
- **MED**: Full paper (~20 pages). A survey of stylized facts every quant needs internalized.
- **Why**: Heavy tails, volatility clustering, absence of linear autocorrelation — these are the empirical ground truth that determines which signal models work and which don't.
- **Availability**: [inferred] — widely available on SSRN and the author's Columbia faculty page.

### Data Sources and APIs

**6. Yahoo Finance (yfinance Python library)**
- **Tracks/Modules**: T1·M1, T2 practice, T3 backtesting
- **MED**: Use for curriculum exercises only. Do not use in production.
- **Why**: Zero cost, minimal setup, sufficient for learning price dynamics. The `yfinance` library makes it accessible from Python in one line.
- **Availability**: [verified June 2026] — `pip install yfinance`; actively maintained.

**7. CCXT (crypto exchange connectivity)**
- **Tracks/Modules**: T1·M3 (crypto order books), T3·M13 (asset-class-specific risk)
- **MED**: Documentation index + the "unified API" section. Skip exchange-specific quirks until you target a specific venue.
- **URL**: https://github.com/ccxt/ccxt [verified June 2026]
- **Why**: Unified interface to 100+ crypto exchanges. Essential for multi-asset (crypto) work.

---

## T2 — Strategies and Quant Foundations

### Books

**1. López de Prado, Marcos — *Advances in Financial Machine Learning* (Wiley, 2018)**
- **Tracks/Modules**: T2·M1–M3 (feature engineering, labels, sample weights), T3·M1–M3 (backtesting, WFO, CPCV), T3·M11 (Monte Carlo)
- **MED (Fast Track)**: Ch 1–4 (financial data structures, labeling, sample weights, fracdiff) + Ch 7 (cross-validation) + Ch 12 (backtesting on synthetic data). These six chapters are the anti-leakage core that distinguishes professional-grade ML for finance from toy models.
- **MED (Deep Track)**: Add Ch 5–6 (fractional differentiation, ensemble methods), Ch 8–9 (feature importance), Ch 14–15 (portfolio construction).
- **Why rank #1**: The epistemological backbone of the entire desk. The triple-barrier labeling method, purged K-fold CV, and combinatorial purged CV (CPCV) are all in here. Nothing else teaches the leakage problem as rigorously.
- **Availability**: [verified June 2026] — Wiley (ISBN 9781119482086); ~$40–55 new, ~$22+ used. Available on Amazon, Wiley.com, AbeBooks.

**2. Chan, Ernest P. — *Quantitative Trading: How to Build Your Own Algorithmic Trading Business* (2nd ed., Wiley, 2021)**
- **Tracks/Modules**: T2·M1 (strategy taxonomy), T3·M3 (backtesting basics), T6 (operations)
- **MED**: Ch 1–6 (finding strategies, backtesting, execution, risk management). Ch 7–9 (money management, automation) are useful for T6.
- **Why rank #2**: The most practical on-ramp for solo quant traders. Ernie Chan's first-principles approach complements López de Prado's rigor with real-world implementation reality.
- **Availability**: [verified June 2026] — Wiley (ISBN 9781119800064); widely available.

**3. Chan, Ernest P. — *Algorithmic Trading: Winning Strategies and Their Rationale* (Wiley, 2013)**
- **Tracks/Modules**: T2·M2 (momentum), T2·M3 (mean reversion, pairs), T2·M5 (volatility)
- **MED**: Ch 1–5 (momentum, mean reversion, interday and intraday strategies). Skip Ch 6–7 on first pass.
- **Why rank #3**: Concrete, reproducible strategy examples with Python/MATLAB code. Covers TSMOM, XS-MOM, and pairs trading with cointegration — all directly relevant to T2·M2–M3.
- **Availability**: [inferred] — Wiley; ISBN 9781118460146.

**4. Isichenko, Michael — *Quantitative Portfolio Management: The Art and Science of Statistical Arbitrage* (Wiley, 2021)**
- **Tracks/Modules**: T2·M3 (pairs, stat arb), T2·M8 (portfolio-level signal combination), T3·M7 (Kelly, vol-targeting)
- **MED**: Ch 1–5 (data, patterns, alpha generation, risk). Skip later chapters on optimization unless you're building a multi-alpha portfolio.
- **Why rank #4**: The most complete book on signal combination and portfolio construction from a practitioner's perspective. Bridges signal generation (T2) to risk management (T3) cleanly.
- **Availability**: [verified June 2026] — Wiley (ISBN 9781119821328); available on Amazon and Wiley.com.

**5. Chan, Ernest P. — *Machine Trading: Deploying Computer Algorithms to Conquer the Markets* (Wiley, 2017)**
- **Tracks/Modules**: T2·M6 (LightGBM signal model), T2·M7 (regime detection), T5·ML
- **MED**: Ch 1–4 (futures momentum, market microstructure, machine learning for trading). The ML chapters are directly relevant to the LightGBM pipeline in T2·M6.
- **Why rank #5**: Bridges classical quant strategies to ML-based approaches, with practical implementation examples. Ernie's most ML-forward book.
- **Availability**: [inferred] — Wiley; ISBN 9781119219606.

### Papers

**6. Moskowitz, T., Ooi, Y.H., Pedersen, L. — "Time Series Momentum" (Journal of Financial Economics, 2012)**
- **Tracks/Modules**: T2·M2
- **MED**: Full paper. The canonical TSMOM reference.
- **Availability**: [inferred] — SSRN 2092347; also on the authors' academic pages.

**7. Engle, R.F. & Granger, C.W.J. — "Co-Integration and Error Correction" (Econometrica, 1987)**
- **Tracks/Modules**: T2·M3 (cointegration, pairs trading)
- **MED**: Section 1–4 (theory) + Section 6 (empirical tests). The mathematical basis for pairs trading.
- **Availability**: [inferred] — Nobel lecture archives; JSTOR; widely available.

**8. GT-Score paper — "The GT-Score: A Robust Objective Function for Reducing Overfitting in Data-Driven Trading Strategies" (arXiv:2602.00080, MDPI Journal of Risk and Financial Management, 2026)**
- **Tracks/Modules**: T2·M9 (anti-overfitting), T3·M3 (WFO)
- **MED**: Full paper (~30 pages). A critical read for T3·M11 (GT-Score is the anti-overfitting discipline referenced in the curriculum).
- **Why**: 98% higher generalization ratio vs baseline; combines performance, statistical significance, consistency, and downside risk into a single optimization objective. Directly implements the anti-overfitting discipline the curriculum's "GT-Score" references.
- **Availability**: [verified June 2026] — arXiv:2602.00080; also at MDPI (open access).

### Python Libraries

**9. scikit-learn documentation**
- **Tracks/Modules**: T2·M6, T5·ML
- **MED**: "User Guide" sections: Supervised learning (classification + regression), Model selection (cross-validation, GridSearchCV), Preprocessing. Skip clustering and manifold learning on first pass.
- **URL**: https://scikit-learn.org/stable/user_guide.html [verified June 2026]

**10. LightGBM documentation (v4.6)**
- **Tracks/Modules**: T2·M6 (LightGBM signal model)
- **MED**: "Quick Start" + "Parameters" + "Python API" + "Advanced Topics: DART". The feature importance section is critical for signal selection.
- **URL**: https://lightgbm.readthedocs.io/ [verified June 2026]
- **Note**: Moved from Microsoft GitHub to independent `lightgbm-org/LightGBM`; latest stable 4.6.0 (Feb 2025), active development at 4.6.0.99.

**11. hmmlearn documentation (v0.3.3)**
- **Tracks/Modules**: T2·M7 (regime detection, Hidden Markov Model)
- **MED**: Tutorial + API reference for `GaussianHMM`. The `fit()` / `predict()` / `score()` pattern is all you need for regime detection.
- **URL**: https://hmmlearn.readthedocs.io/ [verified June 2026]
- **Note**: Under limited-maintenance mode as of late 2024. Sufficient for curriculum purposes; for production consider `ssm` (state-space models) or custom implementations.

**12. XGBoost documentation**
- **Tracks/Modules**: T2·M6 (ensemble comparison), T5·ML
- **MED**: "Get Started with XGBoost" + "Python API Reference" (scikit-learn API). Read alongside LightGBM docs for comparison.
- **URL**: https://xgboost.readthedocs.io/en/stable/ [verified June 2026]

---

## T3 — Backtesting, Risk, and the Autonomy Ladder

### Books

**1. Pardo, Robert — *The Evaluation and Optimization of Trading Strategies* (2nd ed., Wiley, 2008)**
- **Tracks/Modules**: T3·M1 (bias taxonomy), T3·M3 (WFO), T3·M11 (Monte Carlo simulation)
- **MED**: Ch 1–5 (strategy design, data, in-sample optimization, out-of-sample testing, WFO). Ch 6–8 are reference material.
- **Why rank #1**: The book that named and formalized walk-forward optimization (WFO). Every subsequent backtesting framework references Pardo. Essential for T3·M3.
- **Availability**: [verified June 2026] — Wiley (ISBN 9780470128015); available on Amazon, AbeBooks.

**2. López de Prado — *Advances in Financial Machine Learning* Ch 7, 11–12 (see T2 entry #1 above)**
- **Tracks/Modules**: T3·M3 (CPCV), T3·M1 (leakage), T3·M11 (Monte Carlo)
- **MED**: Ch 7 (purged K-fold CV), Ch 11 (backtesting on synthetic data), Ch 12 (backtesting statistics). These chapters are the T3 core from this book.

**3. Hull, John — *Options, Futures, and Other Derivatives* (11th ed., Pearson, 2022)**
- **Tracks/Modules**: T3·M8 (VaR/CVaR), T3·M5 (derivatives pricing for cost modeling), T3·M13 (asset-class-specific risk for options/futures)
- **MED**: Ch 1–5 (mechanics of futures + options) + Ch 19 (the Greek letters) + Ch 22 (Value at Risk). The rest is deep reference.
- **Why rank #3**: The industry-standard derivatives textbook. Essential for understanding the risk of instruments you're trading.
- **Availability**: [verified June 2026] — Pearson (ISBN 9780136939979 — 11th ed.); also Global Edition ISBN 9781292410654. Widely available.

### Papers

**4. Bailey, D., Borwein, J., López de Prado, M., Zhu, J. — "The Probability of Backtest Overfitting" (Journal of Computational Finance, 2017)**
- **Tracks/Modules**: T3·M3 (CPCV), T3·M11 (anti-overfitting)
- **MED**: Full paper. Introduces the probability of backtest overfitting (PBO) metric, which the GT-Score (T2 #8) extends.
- **Availability**: [inferred] — SSRN 2326253; available on López de Prado's website.

**5. MadEvolve paper — "MadEvolve: Evolutionary Optimization of Trading Systems with Large Language Models" (arXiv:2605.23007, 2026)**
- **Tracks/Modules**: T3·M3 (strategy optimization), T4·M5 (EVOLVE loop)
- **MED**: Full paper (~25 pages). Shows LLM-driven strategy evolution applied to Bitcoin trading, with careful p-hacking analysis. Directly informs the EVOLVE loop design (T4·M5).
- **Why**: The most rigorous 2026 paper on LLM-driven strategy mutation — with a genuine out-of-sample test window (2025 data). The anti-p-hacking discipline here is a model for the EVOLVE loop.
- **Availability**: [verified June 2026] — arXiv:2605.23007; also https://madevolve.org.

### Backtesting Libraries

**6. NautilusTrader (primary backtesting engine)**
- **Tracks/Modules**: T3·M2 (engine landscape), T3·M3–M5 (backtesting, CPCV, transaction costs), T3·M12 (Monte Carlo), T3·M13 (multi-asset)
- **MED**: Getting Started guide + Concepts: Strategies + Tutorials (the backtesting example notebook). The key concept to internalize: `ts_event` vs `ts_init` timestamps are the structural defense against look-ahead bias.
- **URL**: https://nautilustrader.io/docs/latest/ [verified June 2026]
- **Why rank #1 for engines**: Rust-native, production-grade, research-to-live parity by design. The curriculum uses this as the primary execution substrate. The same strategy code runs in backtest and live — eliminating a whole class of implementation risk.
- **Note**: Bi-weekly releases. Use v1.228+ per curriculum specs.

**7. VectorBT PRO (fast hypothesis testing)**
- **Tracks/Modules**: T3·M2, T3·M3 (rapid iteration)
- **MED**: "Fundamentals" documentation section + "Walk-Forward Optimization" + "Combinatorial Cross-Validation". Skip the portfolio optimization section on first pass.
- **URL**: https://vectorbt.pro/documentation/fundamentals/ [verified June 2026]
- **Why rank #2**: Vectorized backtesting — tests thousands of parameter combinations in seconds using NumPy/Numba/Rust. Ideal for early-stage signal hypothesis testing before committing to full NautilusTrader backtests. Note: PRO version requires sponsorship for access; the free `vectorbt` package (`pip install vectorbt`) covers most curriculum needs.
- **Note (2026 update)**: VectorBT PRO now ships with a built-in MCP server and LLM-friendly documentation — aligns well with the AI-native desk.

**8. QuantConnect LEAN (reference architecture)**
- **Tracks/Modules**: T3·M2 (engine comparison), T6·M2 (broker connectivity)
- **MED**: "Getting Started" + "Lean Engine: Getting Started". Use primarily as a reference for how a mature cloud backtesting platform handles data, execution, and reporting.
- **URL**: https://www.quantconnect.com/docs/v2/lean-engine/getting-started [verified June 2026]
- **Why rank #3**: The most mature open-source cloud backtesting platform. Good for cross-checking NautilusTrader results and understanding how institutional-grade platforms handle data normalization.

### Python Libraries for Risk

**9. QuantLib (interest rates, derivatives pricing)**
- **Tracks/Modules**: T3·M5, T3·M8, T3·M13 (bond, options, structured product risk)
- **MED**: Python bindings overview + the interest rate curve and options pricing examples. Use as a reference library; don't build on top of it unless you have specific fixed-income needs.
- **URL**: https://quantlib.org [verified June 2026]

---

## T4 — AI Agent Engineering

### Papers (Primary Reading)

**1. Guo, T. et al. — "TradingAgents: Multi-Agents LLM Financial Trading Framework" (arXiv:2412.20138v5, 2025)**
- **Tracks/Modules**: T4·M1 (LLM-first architecture), T4·M2 (multi-agent debate), T4·M3 (specialist agents)
- **MED**: Full paper (~25 pages). Read the architecture section twice. The debate pattern (Bull/Bear researchers + risk manager + trader) is the closest published architecture to trade-maxxin's multi-agent design.
- **Why rank #1**: The reference architecture for specialist LLM agents in trading. The bull/bear debate pattern, separated risk management, and synthesizing trader agent map directly onto trade-maxxin's information/strategy/orchestration layer.
- **Availability**: [verified June 2026] — arXiv:2412.20138; GitHub: https://github.com/TauricResearch/TradingAgents

**2. Xia, Y. et al. — "Agentic Trading: When LLM Agents Meet Financial Markets" (arXiv:2605.19337, May 2026)**
- **Tracks/Modules**: T4·M1 (landscape), T4·M2–M6 (architecture patterns), T3·M4 (LLM hindsight leakage)
- **MED**: Full paper. Read the taxonomy section and the "reproducibility" findings carefully — they are directly relevant to the LLM hindsight leakage problem (T3·M4).
- **Why rank #2**: The most comprehensive survey of the agentic trading space, covering 77 studies through March 2026. The critical reproducibility findings validate trade-maxxin's emphasis on leakage-free evaluation. The audit-oriented evidence map is extremely useful.
- **Availability**: [verified June 2026] — arXiv:2605.19337

**3. Yu, Y. et al. — "FinMem: A Performance-Enhanced LLM Trading Agent with Layered Memory and Character Design" (arXiv:2311.13743, 2023/2024)**
- **Tracks/Modules**: T4·M6 (memory architecture), T4·M4 (RAG and context)
- **MED**: Full paper + GitHub implementation. Focus on the layered memory architecture (working / episodic / semantic layers) — this directly informs the MemoryNode design.
- **Why rank #3**: The canonical reference for layered memory in LLM trading agents. The hierarchical memory design (short-term for recent trades, long-term for regime patterns, character for risk profile) maps directly onto trade-maxxin's agent memory architecture.
- **Availability**: [verified June 2026] — arXiv:2311.13743; GitHub: https://github.com/pipiku915/finmem-llm-stocktrading

**4. Shinn, N. et al. — "Reflexion: Language Agents with Verbal Reinforcement Learning" (arXiv:2303.11366v4, NeurIPS 2023)**
- **Tracks/Modules**: T4·M10 (postmortem, EVOLVE loop), T4·M5 (Reflexion / self-critique)
- **MED**: Full paper (~15 pages). Focus on the Actor/Evaluator/Self-Reflection three-model architecture and the episodic memory buffer for storing verbal reflections.
- **Why rank #4**: Reflexion is the foundational pattern for the PostMortem loop in T4·M10. The "verbal reinforcement" mechanism — where the LLM critiques its own prior decisions as text added to the next episode's context — is directly applicable to trade-maxxin's strategy-mutation cycle.
- **Availability**: [verified June 2026] — arXiv:2303.11366; GitHub: https://github.com/noahshinn/reflexion

**5. Yang, H. et al. — "FinGPT: Open-Source Financial Large Language Models" (arXiv:2306.06031, IJCAI FinLLM Workshop 2023)**
- **Tracks/Modules**: T4·M1 (LLM selection for finance), T4·M3 (sentiment agents)
- **MED**: Full paper + the "financial sentiment" section. Primarily useful for understanding finance-domain LLM fine-tuning and the data pipeline for sentiment signal extraction.
- **Why rank #5**: The reference for open-source financial LLMs. Useful background for the sentiment analyst agent (T4·M3) and for understanding what domain-specific LLM adaptation buys.
- **Availability**: [verified June 2026] — arXiv:2306.06031; GitHub: https://github.com/AI4Finance-Foundation/FinGPT

### Papers (Secondary)

**6. QuantaAlpha paper — "QuantaAlpha: An Evolutionary Framework for LLM-Driven Alpha Mining" (arXiv:2602.07085, 2026)**
- **Tracks/Modules**: T4·M5 (EVOLVE loop), T2·M6 (alpha mining)
- **MED**: Abstract + architecture section (~10 pages effective read). Complements MadEvolve (T3 #5) with a focus on alpha signal evolution rather than strategy optimization.
- **Availability**: [verified June 2026] — arXiv:2602.07085

**7. "Look-Ahead-Bench: a Standardized Benchmark of Look-ahead Bias in Point-in-Time LLMs for Finance" (arXiv:2601.13770, 2026)**
- **Tracks/Modules**: T3·M4 (LLM hindsight leakage, point-in-time), T4·M9 (outcome embargo)
- **MED**: Full paper. The empirical evidence for the novel LLM hindsight leakage problem this curriculum treats as a first-class bias category.
- **Availability**: [verified June 2026] — arXiv:2601.13770

### Communities and Discussion

**8. AI4Finance-Foundation GitHub**
- **Tracks/Modules**: T4 broadly
- **MED**: Browse the repos: FinGPT, FinRL, FinAgent. Don't try to use FinRL directly — the training setup is complex — but the papers and architectures are excellent references.
- **URL**: https://github.com/AI4Finance-Foundation [verified June 2026]

**9. Papers With Code — "Finance" tag**
- **Tracks/Modules**: T4 broadly (staying current)
- **MED**: Subscribe to the "Finance" and "Trading" tags. Skim abstracts weekly; read anything that touches multi-agent, memory, or hindsight leakage.
- **URL**: https://paperswithcode.com/task/algorithmic-trading [inferred]

---

## T5 — Kailash SDK Mastery

This track's primary resources are local skills already embedded in the repo. External resources supplement but do not replace them.

### Kailash SDK — Local Skills (Primary)

**1. Core SDK Skill — `.claude/skills/01-core-sdk/`**
- **Tracks/Modules**: T5·M1 (WorkflowBuilder, nodes, runtime), T5·M4 (custom nodes)
- **MED**: Read every file in this directory before writing a single node. The patterns here are the ground truth for this SDK.
- **Critical rule**: `runtime.execute(workflow.build())` — NEVER `workflow.execute(runtime)`. String-based node API. These are not suggestions.
- **Availability**: [verified June 2026] — local repo; confirmed present.

**2. DataFlow Skill — `.claude/skills/02-dataflow/`**
- **Tracks/Modules**: T5·M3 (DataFlow, as_of, point-in-time), T3·M3 (leakage prevention via as_of)
- **MED**: The `as_of` parameter documentation, the ConnectionManager pattern, and the FeatureStore TDD mode. These three concepts are how you implement the leakage-free `available_from` constraint across the entire data pipeline.
- **Why non-negotiable**: The `as_of` / point-in-time integrity constraint is THE structural defense against look-ahead bias at the data layer. If you get this wrong, every backtest is invalid.
- **Availability**: [verified June 2026] — local repo.

**3. Kaizen Skill — `.claude/skills/04-kaizen/`**
- **Tracks/Modules**: T5·M2 (BaseAgent, Signature, ReActAgent), T4·M1–M6 (every agent in T4 uses this)
- **MED**: `BaseAgent` + `Signature` + `InputField`/`OutputField` patterns first. Then `ReActAgent` for multi-step reasoning. Then `Pipeline.router()` for routing between agents.
- **Critical rule**: `self.run()` / `self.run_async()` — the LLM does ALL reasoning. No if-else routing. No keyword matching. Tools are dumb data endpoints.
- **Availability**: [verified June 2026] — local repo.

**4. PACT Skill — `.claude/skills/29-pact/`**
- **Tracks/Modules**: T5·M6 (GovernanceEngine, autonomy envelopes, RBAC), T3·M11 (PACT autonomy ladder), T3·M9 (kill switches)
- **MED**: The `GovernanceEngine.verify_action()` pattern and the autonomy envelope configuration. The `@db.model` RBAC decorators. These implement the 5-rung autonomy ladder in code.
- **Availability**: [verified June 2026] — local repo.

**5. Nexus Skill — `.claude/skills/03-nexus/`**
- **Tracks/Modules**: T5·M5 (API + CLI + MCP deployment), T6·M3 (product surface)
- **MED**: The `Nexus(auto_discovery=False)` pattern and explicit route registration. The CLI and MCP channel documentation.
- **Availability**: [verified June 2026] — local repo.

### Kailash SDK — External Documentation

**6. Kailash Python SDK GitHub**
- **Tracks/Modules**: T5 broadly (source of truth)
- **MED**: `docs/guides/` directory + the `tests/` directory for usage examples. The tests are the most reliable API documentation.
- **URL**: https://github.com/terrene-foundation/kailash-py [verified June 2026]
- **Note**: 188 workflow nodes, 13,301 tests, Apache 2.0. The test suite is the definitive API surface documentation.

**7. PyPI: kailash, kailash-dataflow, kailash-nexus, kailash-kaizen, kailash-pact**
- **Tracks/Modules**: T5 (installation)
- **MED**: `pip install kailash` pulls the standard set. Install extras as needed: `pip install kailash[server,http,database,redis,trust,auth,monitoring]`.
- **URL**: https://pypi.org/project/kailash/ [verified June 2026]

### ML and Classical AI Libraries

**8. scikit-learn** (see T2 entry #9 above — same resource, same MED)

**9. LightGBM** (see T2 entry #10 above)

**10. hmmlearn** (see T2 entry #11 above)

**11. DSPy documentation**
- **Tracks/Modules**: T5·M2 (prompt optimization), T4·M1 (LLM agent patterns)
- **MED**: "Getting Started" + "Signatures" + "Optimizers (BootstrapFewShot, MIPRO)". DSPy's Signature concept is conceptually similar to Kailash Kaizen's Signature — understanding one deepens the other.
- **URL**: https://dspy.ai [inferred — previously verified at this URL per existing curriculum references]
- **Note**: The Kaizen Signature is the primary interface in this curriculum; DSPy is context for the broader LLM programming pattern.

---

## T6 — Regulation, Product, and Platform

### Books and Guides

**1. Chan, Ernest P. — *Quantitative Trading* (2nd ed., Wiley, 2021)** (see T2 entry #2)
- **Tracks/Modules**: T6·M1 (regulatory environment for systematic trading), T6·M2 (broker and prime brokerage)
- **MED (T6 view)**: Ch 7–9 (money management, automation, regulatory considerations). Complement with the NFA/CFTC and FCA published guides for your jurisdiction.
- **Note**: The 2025 blog post "Generative AI for Trading & Asset Management" by Ernie Chan (epchan.blogspot.com) is relevant for T4 framing — [inferred available].

**2. NFA/CFTC Self-Study Materials (US)**
- **Tracks/Modules**: T6·M1
- **MED**: The NFA's "Investor Guides" section + the CFTC's "Fraud Advisories" section. Primarily for US commodity/futures trading context.
- **URL**: https://www.nfa.futures.org/investors/ [inferred]

**3. FCA "Algorithmic Trading Compliance" (2018 thematic review)**
- **Tracks/Modules**: T6·M1 (UK/EU regulatory environment for algo trading)
- **MED**: Full document (~40 pages). The FCA's expectations for algo trading governance, testing, and kill switches. Directly relevant to T3·M9 (kill switches) and T3·M10 (proven-edge gate).
- **URL**: Available via FCA website search for "algorithmic trading" [inferred]

### Communities

**4. QuantLib mailing list and forum**
- **Tracks/Modules**: T6 broadly (derivatives pricing questions)
- **URL**: https://quantlib.org/mailinglists.shtml [inferred]

**5. QuantNet community forum**
- **Tracks/Modules**: T6·M2 (broker/prime brokerage questions), T2 broadly
- **URL**: https://www.quantnet.com/forum/ [inferred]

---

## Cross-Cutting Resources

### Newsletters and Staying Current

**1. Quantocracy (aggregator)**
- **Tracks/Modules**: T2–T3 broadly
- **MED**: Weekly digest. Subscribe and skim; read anything tagged "machine learning" or "backtesting". Skip the crypto-hype pieces.
- **URL**: https://quantocracy.com [inferred]

**2. Alpha Architect Blog**
- **Tracks/Modules**: T2·M1–M2 (factor investing), T3·M1 (leakage skepticism)
- **MED**: Search their archive for "data snooping" and "factor zoo" — the most rigorous public writing on overfitting in quant finance.
- **URL**: https://alphaarchitect.com/blog/ [inferred]

**3. arXiv q-fin.TR and cs.AI (weekly)**
- **Tracks/Modules**: T4 (staying current with LLM agent research)
- **MED**: Weekly new submissions to `q-fin.TR` (Trading and Market Microstructure) and `cs.AI` filtered to trading. Read abstracts; full papers only for high-relevance hits.
- **URL**: https://arxiv.org/list/q-fin.TR/recent [verified June 2026]

### Online Communities

**4. Quantitative Finance Stack Exchange**
- **Tracks/Modules**: All tracks (debugging and conceptual questions)
- **MED**: Search before asking. The backtesting tag is particularly useful for T3.
- **URL**: https://quant.stackexchange.com [inferred]

**5. NautilusTrader Discord**
- **Tracks/Modules**: T3·M2 (NautilusTrader questions)
- **MED**: Join and lurk. The maintainer and core contributors are active. Essential for engine-specific questions.
- **URL**: Available via nautilustrader.io [inferred — Discord link on main site]

---

## Appendix: Resource Map by Bias Category

The Five Bias Categories (T3·M1) and the resources that directly address each:

| Bias Category | Primary Resource | Supporting Resources |
|---|---|---|
| Look-ahead / data leakage | López de Prado Ch 1–4 | NautilusTrader `ts_event`/`ts_init` docs; DataFlow skill `as_of` |
| Survivorship bias | Chan *Quantitative Trading* Ch 2 | Harris *Trading and Exchanges* Ch 3 |
| Overfitting / data snooping | López de Prado Ch 7, 11–12; GT-Score paper | Bailey et al. PBO paper; Pardo Ch 5 |
| Transaction cost neglect | Almgren-Chriss paper; Harris Ch 14 | NautilusTrader fill simulation docs |
| Psychological / implementation bias | Chan *Algorithmic Trading* Ch 6 | NautilusTrader live vs backtest parity |
| **LLM hindsight leakage** *(novel)* | Look-Ahead-Bench paper (arXiv:2601.13770) | Agentic Trading Survey §4; DataFlow `available_from` |

---

## Appendix: Minimum Effective Dose Summary

For learners under time pressure — the absolute minimum reads to reach each milestone gate:

**Gate G1 (Markets + Strategy foundations)**:
- Harris Ch 1–9 (market mechanics)
- López de Prado Ch 1–4 (labels, features, sample weights)
- Chan *Quantitative Trading* Ch 1–6

**Gate G2 (Backtesting + Risk gate)**:
- López de Prado Ch 7, 11–12 (CV, backtesting)
- Pardo Ch 1–5 (WFO)
- NautilusTrader "Concepts: Strategies" + tutorials
- GT-Score paper (arXiv:2602.00080)

**Gate G3 (First agent live)**:
- TradingAgents paper (arXiv:2412.20138) — full
- Reflexion paper (arXiv:2303.11366) — full
- All local Kaizen skill files

**Gate G4 (Multi-agent system)**:
- FinMem paper (arXiv:2311.13743) — full
- Agentic Trading Survey (arXiv:2605.19337) — taxonomy section
- All local PACT skill files

**Gate G5 (Production-grade)**:
- MadEvolve paper (arXiv:2605.23007)
- NautilusTrader full documentation
- Look-Ahead-Bench paper (arXiv:2601.13770)
- All local Nexus + PACT skill files
