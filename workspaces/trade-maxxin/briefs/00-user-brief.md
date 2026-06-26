# Brief — AI-Native Trading System ("trade-maxxin")

## Requester

User: jack@terrene.foundation — 2026-06-25.

## Verbatim request

> I want to make a lot of money from trading. I want to create a
> system/platform/app/you-know-what-i-mean, that can take in all information
> sources, do trading strategies, evolve with AI (not the dumb classical ones,
> but real LLM agents augmented by classical AI). Work with a team of agents
> using workflow and discuss with me.

## Initial reading (to be confirmed in scoping discussion)

The request names five capabilities:

1. **Ingest all information sources** — market data, news, filings, social,
   alternative data; structured and unstructured.
2. **Run trading strategies** — generate signals, size positions, manage risk,
   execute (or recommend) trades.
3. **Evolve with AI** — strategies and the system itself improve over time;
   explicitly **LLM-agent-driven reasoning augmented by classical AI**, not
   classical-ML-only.
4. **Team of agents using workflow** — multi-agent orchestration is a
   first-class design constraint, not an implementation detail.
5. **Discuss with me** — human-on-the-loop; the user wants to steer.

## Open scoping decisions (BLOCKING for research direction)

Captured at `/analyze` step 1 ("be explicit about objectives before research").
See `01-analysis/00-scoping.md` for the decision record once resolved.

- **Audience / business model** — personal alpha engine vs. sellable
  platform/product vs. personal-first-then-productize.
- **Asset class** — crypto / equities+options / forex / futures / multi-asset.
- **Trading style & time horizon** — HFT/market-making vs. intraday/swing vs.
  position/thematic. Determines where LLMs add edge vs. where classical AI must
  dominate.
- **Autonomy & capital posture** — autonomous live vs. human-in-the-loop
  signals vs. backtest/paper-first; own capital vs. managing others'
  (regulatory surface).

## Status

`/analyze` in progress. Scoping discussion precedes the deep-research workflow.
