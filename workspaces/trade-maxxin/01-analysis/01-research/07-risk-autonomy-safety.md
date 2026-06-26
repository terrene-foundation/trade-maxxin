# Risk Management & Graduated-Autonomy Safety Ladder

**Domain:** Risk management · position sizing · portfolio risk · pre-trade checks · kill-switches · autonomy governance  
**Scope:** Multi-asset (crypto · FX · equities · ETFs), all horizons, personal-first → fund/RIA path  
**Date:** 2026-06-25  
**Status:** Research complete — feeds architecture and `/todos`

---

## 1. Framing: Why Risk Is the Load-Bearing Layer

The locked scoping establishes the AI philosophy clearly: **LLMs do not predict prices.** The classical AI layer owns signal extraction, sizing, risk, portfolio optimization, and execution. Risk management is therefore not a bolt-on feature — it is the classical AI layer's primary deliverable. Every LLM decision ultimately lands as a trade only if it passes through deterministic risk gates. Those gates are the architectural contract between the fuzzy/strategic plane (LLM agents) and the numeric/disciplined plane (classical AI + execution).

Three properties must hold simultaneously throughout the system's life:

1. **Hard guardrails an LLM cannot override.** When the meta-allocator agent generates an `OrderIntent` for 40% of NAV in a single crypto perpetual, the risk engine must refuse it — not "veto with reasoning" but structurally, in code, before the order reaches any execution adapter.
2. **Earned autonomy.** Each rung of the ladder (backtest → paper → HITL → bounded live → fund/RIA) is only climbed when a statistically meaningful edge has been demonstrated at the prior rung. The governance system holds the door closed until evidence unlocks it.
3. **Fund-grade audit trail from day one.** Every risk decision — pass, reject, modify — is immutably logged with the agent reasoning, the hard-gate verdict, and the resulting action. This is the audit record that regulators and LPs will eventually inspect.

---

## 2. The Two-Plane Architecture: What Is LLM-Decided vs. Hard-Coded

This is the critical boundary. Blurring it is the single most common failure mode in AI trading systems.

### 2.1 LLM-Decided (Fuzzy / Strategic Plane)

The LLM layer **proposes, does not execute.** It reasons about:

- **Regime classification** — "We appear to be in a risk-off macro regime driven by Fed language shift and EM credit stress. Intraday trend signals should be downweighted."
- **Trade thesis generation** — "BTC/USD perpetual long based on accumulation pattern + favorable funding rate + positive macro regime score."
- **Strategy evolution** — "The intraday mean-reversion strategy has underperformed its walk-forward baseline for 3 consecutive weeks in this regime. Propose reducing capital allocation by 50%."
- **Capital allocation preferences** — "Meta-allocator recommends shifting 20% of capital from intraday crypto to thematic ETF rotation for the next 5 trading days."
- **Hypothesis critique** — "Counterargument to the BTC long: on-chain data shows elevated exchange inflows which historically precede sell pressure. Risk/reward is asymmetric against us."
- **Approval requests** (in HITL mode) — "Requesting human approval to execute the following swing trade: details, thesis, confidence level, suggested position size, stop-loss."

All LLM outputs are **structured proposals** (`OrderIntent`, `AllocationDelta`, `StrategyUpdate`) that enter a deterministic pipeline. The LLM never calls an exchange API directly.

### 2.2 Hard-Coded (Deterministic Risk Plane)

The risk engine enforces invariants that **cannot be overridden by any LLM output, regardless of how confident or well-reasoned the proposal appears.** These are `BLOCKED` patterns at the code level:

| Invariant | Example Hard Limit |
|---|---|
| Single-position size cap | No single position > N% of NAV |
| Single-asset concentration | No single instrument > M% of portfolio gross exposure |
| Daily loss limit | Auto-halt if daily P&L < -X% of NAV |
| Drawdown circuit breaker | Suspend new trades if rolling drawdown > Y% |
| Notional cap per order | No single order notional > $Z (or portfolio pct) |
| Leverage ceiling | Portfolio gross leverage ≤ L× |
| Correlation cap | No two positions with ρ > 0.85 unless intentional pair |
| Asset class cap | No single asset class > A% of NAV |
| Venue/counterparty cap | No single exchange exposure > V% of NAV |
| Order rate limiter | Max N orders per minute per strategy |

These limits are **compiled constants with override requiring explicit human action** (raising the autonomy envelope), not LLM reasoning. The code structure enforces this: the risk engine is a pure function `check(OrderIntent, PortfolioState, RiskParams) -> (PASS | REJECT | MODIFY, reason)`.

### 2.3 The Gateway Pattern

Every `OrderIntent` from any LLM agent traverses this pipeline before touching any execution adapter:

```
LLM Agent
    │
    ▼ OrderIntent (structured object)
┌─────────────────────────────────┐
│  RISK ENGINE (deterministic)    │
│                                 │
│  1. Pre-flight schema check     │
│  2. Position sizing gate        │
│  3. Portfolio-level risk gate   │
│  4. Pre-trade checks            │
│  5. Autonomy-rung gate          │
│  6. Audit log write (immutable) │
└──────────────┬──────────────────┘
               │
       PASS / REJECT / MODIFY
               │
    ┌──────────┼──────────┐
    │          │          │
  REJECT     MODIFY     PASS
  (logged)   (logged)     │
               │          ▼
               │    ┌──────────────┐
               │    │ HITL channel │ (if autonomy rung requires)
               │    └──────┬───────┘
               │           │ Human APPROVE / REJECT
               └───────────┤
                           ▼
                   Execution Adapter
```

The Survivability-Aware Execution (SAE) framework (arxiv:2603.10092, Binance BTCUSDT/ETHUSDT replay 2025) demonstrates this architecture's effectiveness: when an execution-layer invariant enforcement wrapper was placed between strategy engine and exchange, MDD dropped from 0.4643 to 0.0319 (93.1% improvement) and CVaR99 shrank ~97.5%. This is the empirical case for non-bypassable execution-layer risk gates.

---

## 3. Position Sizing: Kelly / Fractional Kelly / Vol-Targeting

### 3.1 The Kelly Criterion — Theory and Practice

The Kelly Criterion (Kelly, 1956) defines the optimal fraction of capital to wager to maximize long-run geometric growth:

```
f* = (edge) / (variance)
   = (μ - r_f) / σ²        [continuous time, log-normal]
   = (p * b - q) / b        [discrete, binary outcome: win prob p, gain b, loss q=1-p]
```

Full Kelly maximizes log-wealth growth but produces drawdowns too severe for practical trading. A 50% drawdown is mathematically certain with full Kelly given sufficient time.

**Fractional Kelly is the professional standard.** Practitioners use:
- **Half Kelly (f*/2):** retains ~75% of maximum growth rate; halves variance. The Atlas Peak Research synthesis (2025) identifies half Kelly as the standard starting point.
- **Quarter Kelly (f*/4):** conservative; suitable for high-uncertainty/low-backtest strategies.
- **Dynamic fraction:** scale the Kelly fraction as a function of estimated edge quality, regime certainty, and recent drawdown.

### 3.2 The 5-Step Position Sizing Protocol

The synthesized best practice from Atlas Peak Research (2025 quant practice survey):

**Step 1: Quantify expected excess return (μ - r_f)**
- For LLM-generated theses: the classical AI signal layer converts the thesis into a quantified edge estimate (not the LLM itself)
- Walk-forward expected return with bias correction
- Minimum N-trades backtest before any Kelly calculation is trusted

**Step 2: Quantify uncertainty**
- Realized volatility (rolling 20-day EWMA)
- Estimation uncertainty on edge (wider band = smaller fraction)
- Tail loss estimate (CVaR, not just σ)
- Regime-adjusted: vol estimate in current regime, not unconditional
- Liquidity: illiquid positions get a haircut on Kelly fraction

**Step 3: Compute raw Kelly**
- Per-position Kelly fraction (standalone)
- Portfolio Kelly: account for correlation with existing positions
- Marginal contribution to portfolio risk

**Step 4: Apply fractional multiplier**
Start at half Kelly, then adjust:
- Up: high-conviction regime, calibrated signal, long backtest
- Down: regime uncertain, short backtest, thin liquidity, high skew risk

**Step 5: Clip for hard limits**
Apply the deterministic risk gate (§2.2). The Kelly output is an *input* to the gate, not the final position size. Gates override Kelly when they bind.

### 3.3 Volatility Targeting

Volatility targeting scales position size inversely with realized volatility to maintain a constant risk contribution:

```
size_today = target_vol / realized_vol_today × base_size
```

This produces automatic position reduction in volatile regimes and expansion in calm regimes — countercyclical sizing that improves Sharpe and reduces tail losses. Bridgewater's All Weather Fund returned +20.4% in 2025 with roughly half the drawdown of equity-only strategies; its mechanics are vol-targeted risk parity.

**Implementation for trade-maxxin:**
- Maintain rolling EWMA volatility estimates per instrument (λ = 0.94 for daily, 0.97 for intraday)
- Target portfolio-level volatility (e.g. 10% annualized for conservative, 20% for aggressive)
- Apply vol scalar as a multiplier on the Kelly/baseline size
- Recompute on each new signal; do not lock in sizes for multi-day holds

### 3.4 Risk Parity for Multi-Asset Allocation

For the meta-allocator's capital distribution across the strategy portfolio:

**Risk Contribution Equalization:**
Each strategy (intraday crypto, swing FX, thematic ETF, etc.) should contribute approximately equally to total portfolio risk, not equal capital. This requires:
- Per-strategy volatility estimate
- Cross-strategy correlation matrix (rolling, regime-aware)
- Inverse-variance weighting as baseline
- Hierarchical Risk Parity (HRP) for non-Gaussian, correlated strategy returns

**Python library: Riskfolio-Lib 7.3+** (verified available on PyPI as of 2026)
- Supports Kelly Criterion optimization, 26 convex risk measures including CVaR
- HRP with 35 risk measures
- Relaxed Risk Parity
- Maximum Drawdown (Calmar Ratio) objectives
- Directly usable via `pip install riskfolio-lib`

The Kailash ML framework wraps portfolio optimization into reproducible workflow nodes. **Custom scipy/cvxpy optimization is BLOCKED** — use `kailash-ml` optimization nodes.

---

## 4. Portfolio-Level Risk: VaR, CVaR, Drawdown, Exposure Caps

### 4.1 Value-at-Risk and Conditional Value-at-Risk

**VaR(α):** The loss that will not be exceeded with probability α over horizon T.
- Daily VaR(95%): "We expect to lose no more than X in 95% of days."
- Parametric VaR (fast, assumes normality — inadequate for crypto fat tails)
- Historical VaR (resampled from actual returns — better for tail behavior)
- Monte Carlo VaR (computationally expensive, most flexible)

**CVaR(α) (Expected Shortfall):** The expected loss *given* that the VaR threshold is breached.
- CVaR(95%) = average of the worst 5% of outcomes
- Always larger than VaR; preferred for fat-tailed assets
- **CVaR is the correct portfolio-level risk metric for crypto + multi-asset desks** because it correctly penalizes tail risk, which VaR underweights

The SAE paper (arxiv:2603.10092) uses CVaR(99%) as the primary survivability metric; |CVaR_0.99| shrinks 97.5% under deterministic risk gates.

**Practical portfolio limits for trade-maxxin (suggested starting points, to be calibrated):**

| Metric | Personal Phase (own capital) | Fund Phase (others' capital) |
|---|---|---|
| Daily VaR(95%) | ≤ 2% NAV | ≤ 1% NAV |
| Daily CVaR(99%) | ≤ 4% NAV | ≤ 2% NAV |
| Weekly CVaR(99%) | ≤ 8% NAV | ≤ 4% NAV |

### 4.2 Drawdown Limits and Circuit Breakers

Drawdown is the real-time measure of pain; circuit breakers are the automated response.

**Drawdown ladder (multi-level intervention):**

| Drawdown Level | Response |
|---|---|
| 5% from NAV peak | Reduce new position sizing by 25%; alert |
| 10% from NAV peak | Reduce new position sizing by 50%; HITL required for any new trade > 1% NAV |
| 15% from NAV peak | No new positions; work down open risk; alert with full P&L summary |
| 20% from NAV peak | Full trading halt; human decision required to resume |
| 30% from NAV peak | All positions unwound over 24-48h; system goes to cash |

**Daily loss circuit breakers (separate from drawdown):**

| Daily Loss | Response |
|---|---|
| 2% of NAV intraday | Alert; auto-reduce sizing by 50% for rest of day |
| 3% of NAV intraday | No new intraday positions; swing/position trades only with HITL |
| 5% of NAV intraday | Full intraday halt; open positions held; human reset required next day |

**Implementation note:** Circuit breakers must be implemented at the risk engine level as non-bypassable state transitions. The state machine: `NORMAL → CAUTIOUS → RESTRICTED → HALTED → RESUME_PENDING`. LLM agents observe the state but cannot transition it upward (from HALTED to NORMAL). Only human action or time-based decay (with conditions) resumes trading.

### 4.3 Exposure and Concentration Caps

**Per-instrument caps:**
- Max single instrument: 10% NAV (personal phase); 5% NAV (fund phase)
- Max single crypto perpetual: 8% NAV (high volatility asset class)
- Max single equity/ETF: 15% NAV (lower volatility, better liquidity)

**Per-asset-class caps:**
- Max crypto: 50% NAV (personal); 30% NAV (fund)
- Max FX: 40% NAV (personal); 25% NAV (fund)
- Max equities + ETFs: 60% NAV (personal); 50% NAV (fund)
- Max alternatives (if added): 20% NAV

**Per-direction caps:**
- Max gross long exposure: 200% NAV (leverage ceiling)
- Max gross short exposure: 100% NAV
- Max net exposure: ±80% NAV

**Factor exposure caps (relevant once strategies accumulate):**
- No single factor (momentum, value, carry) to dominate > 30% of risk budget
- Hidden correlation check: if portfolio correlation between seemingly-independent positions rises above 0.7, flag for review

### 4.4 Leverage and Margin Monitoring

Multi-asset leverage compounds risk across asset classes with different margin conventions:

- Crypto perpetuals: leverage is explicit (e.g., 5x notional position / margin)
- FX: typically 20:1 to 50:1 on margin accounts (OANDA US caps at 50:1)
- Equities: 4x intraday, 2x overnight (Alpaca, Reg T)

**Portfolio-level leverage calculation:**
```
gross_leverage = Σ|position_notional| / NAV
net_leverage = Σ(signed_position_notional) / NAV
```

Hard ceiling: gross leverage ≤ 3× NAV (personal phase). Cross-asset margin calls are dangerous because they can force liquidation of profitable positions to cover losses elsewhere — the risk engine must maintain a real-time margin buffer estimate.

---

## 5. Pre-Trade Checks: The Last Line of Defense Before Execution

Pre-trade checks run synchronously in the order pathway, after the risk gate and before the execution adapter. They are deterministic and fast (sub-10ms).

### 5.1 Required Pre-Trade Check Suite

**1. Size sanity check**
- Order notional > 0
- Order notional ≤ hard per-order cap
- Position size after fill ≤ per-instrument cap

**2. Notional vs. available liquidity**
- Order size ≤ N% of average daily volume (ADV) to avoid market impact
- Typical threshold: ≤ 1% ADV for liquid instruments; ≤ 0.1% ADV for thin markets
- For crypto: check order book depth vs. order size; if slippage estimate > threshold, reject or downsize

**3. Price sanity checks**
- Limit order price within ±N% of current market price (prevents erroneous far-away orders)
- For market orders: expected fill price vs. theoretical; reject if slippage estimate > bound
- Stale quote check: reject if bid/ask data > X seconds old

**4. Instrument validity**
- Instrument is in the approved tradeable universe
- Instrument is not halted or in an auction
- Session hours check: do not submit equities orders outside market hours unless extended-hours flag is set

**5. Account state checks**
- Sufficient buying power (cash + available margin)
- No pending conflicting orders for the same instrument
- Position exists for close/reduce orders (prevent naked shorts if not permitted)

**6. Portfolio state checks**
- Proposed fill would not breach any concentration cap
- Proposed fill would not breach leverage ceiling
- Portfolio correlation check (high correlation with existing positions → alert or block)

**7. Regulatory/compliance checks**
- PDT (Pattern Day Trader) rule: ≤ 3 day trades in 5 business days for accounts < $25k (US equities)
- Short-selling availability (borrowable) before shorting equities
- Wash sale tracking (for tax-efficient operation)

### 5.2 Pre-Trade vs. Post-Trade Risk

Pre-trade is about **preventing bad trades from entering the market**. Post-trade is about **monitoring what got through and responding**.

Post-trade risk monitoring runs continuously:
- Real-time P&L per position, per strategy, per asset class
- Real-time exposure vs. caps (update on every fill event)
- Real-time drawdown calculation vs. circuit breaker thresholds
- Correlation monitoring: recalculate cross-position correlation on each new data tick
- Slippage analysis: actual fill vs. expected fill (signals liquidity deterioration)

---

## 6. Kill Switches and Circuit Breakers: Architecture

### 6.1 The Kill Switch Taxonomy

Kill switches must be testable, reliable, and operate at multiple granularities. A kill switch that has never been tested under production conditions is not a kill switch — it is an optimistic comment in the code.

| Level | Scope | Trigger | Action |
|---|---|---|---|
| Strategy kill | Single strategy | Drawdown / Sharpe breach / edge decay | Halt new signals from that strategy; close positions per close policy |
| Asset class kill | All crypto / all FX / all equities | Asset class drawdown / macro event flag | Halt all new orders in asset class; close or hold per policy |
| Portfolio kill | All positions | Full drawdown breach / connectivity loss | Halt all orders; enter defensive mode |
| Nuclear kill | Everything + cancel open orders | System integrity concern / manual trigger | Cancel all open orders; halt all new orders; alert loudly |

**Kill switch requirements:**
- Must execute in < 5 seconds from trigger to effect
- Must be operable from the HITL interface (human can hit it)
- Must be durable: survives process crash and restart in halted state
- Must be auditable: trigger reason, timestamp, operator identity all logged
- Must be testable in paper mode without risking live positions

### 6.2 Connectivity Loss and Stale Data Handling

A kill switch the system cannot reach is useless. The risk engine must handle connectivity failures safely:

- **Exchange disconnection:** If WebSocket feed drops, treat all positions as open and stale; do not place new orders; attempt reconnection; if reconnection fails within T minutes, escalate to portfolio kill
- **Stale market data:** If price data is > N seconds old, pause signal generation; if > M seconds, halt new orders
- **API rate limit breach:** If 429 received, back off per exchange policy; if repeat bans occur, suspend trading on that venue
- **Partial fill monitoring:** Track open orders; if an order is partially filled and the market moves against the residual, the risk engine must reassess

### 6.3 Implementation in Kailash Core SDK

Kill switches are `WorkflowNode` state machines with durable state via DataFlow:

```python
# Conceptual structure (Kailash Core SDK pattern)
workflow.add_node("RiskStateNode", "portfolio_risk_state", {
    "initial_state": "NORMAL",
    "transitions": {
        "NORMAL": ["CAUTIOUS", "RESTRICTED", "HALTED"],
        "CAUTIOUS": ["NORMAL", "RESTRICTED", "HALTED"],
        "RESTRICTED": ["HALTED", "RESUME_PENDING"],
        "HALTED": ["RESUME_PENDING"],
        "RESUME_PENDING": ["NORMAL"]  # only after human action
    }
})
```

State is persisted in DataFlow (point-in-time, multi-tenant-ready). Transitions are logged as immutable events. LLM agents read the state but cannot write it directly — they submit `StateTransitionRequest` events that the risk engine evaluates.

---

## 7. The Graduated-Autonomy Safety Ladder

### 7.1 The Four Rungs

The scoping decision (D4) specifies: backtest/paper → HITL → bounded autonomy → fund/RIA. Each rung has entry conditions and operating constraints.

**Rung 0: Backtest / Simulation**

*Entry:* Always available.  
*Operating constraints:*
- All trades are simulated; no real capital at risk
- Slippage, transaction costs, and market impact are modeled (not ignored)
- Full risk engine runs identically to live — this is the dress rehearsal
- LLM agents operate freely; their proposals go through the risk engine but execution is simulated
- **Key discipline:** Backtest must use point-in-time data (no lookahead). DataFlow's temporal query model enforces this.

*Exit to Rung 1 requires:*
- Strategy has positive risk-adjusted returns (Sharpe > 0.5) over ≥ 12 months backtest window
- Backtest uses walk-forward methodology (not in-sample only)
- No evidence of overfitting (out-of-sample performance within reasonable band of in-sample)
- Risk engine has been validated against the full backtest data set (no spurious signals passing gates)

**Rung 1: Paper Trading (Live Market, Simulated Fills)**

*Entry:* Rung 0 exit conditions met.  
*Operating constraints:*
- Live market data; simulated fills at mid or pessimistic fill model
- Full risk engine runs; position states maintained as if real
- LLM agents operate normally; all decisions logged
- HITL channel is available but not required (training for Rung 2)
- Paper P&L tracked separately from live P&L

*Exit to Rung 2 requires:*
- ≥ 3 months live paper trading
- Paper Sharpe ≥ 0.7 (accounting for realistic execution)
- Max paper drawdown within pre-set threshold
- No systematic risk engine violations (LLM proposals hitting hard limits repeatedly is a signal of miscalibrated sizing)
- Human review of key decisions confirms LLM reasoning quality

**Rung 2: Human-in-the-Loop (HITL) — Live Capital, Human Approval Required**

*Entry:* Rung 1 exit conditions met; human decision to deploy capital.  
*Operating constraints:*
- Live capital; all trades require human approval before execution
- Risk engine runs identically; pre-screens proposals before presenting to human
- HITL interface (Nexus channel) presents: trade thesis, expected edge, proposed size, stop-loss, supporting data, LLM confidence, regime assessment
- Human has three options: **APPROVE**, **MODIFY** (change size/levels), **REJECT**
- Approval time limit: if human does not respond within T minutes, the trade is auto-rejected (not auto-approved)
- Small trades below a size threshold MAY auto-approve in a "fast HITL" mode (human notified, can cancel within N minutes)
- Full audit trail: every approval/rejection logged with human identity and timestamp
- **Kill switch is available and tested**

*Exit to Rung 3 requires:*
- ≥ 6 months HITL trading
- Live Sharpe ≥ 0.8 over period
- Human approval rate ≥ 70% (if too low, LLM quality is poor; if 100%, human is rubber-stamping)
- Max realized drawdown within pre-set threshold
- HITL decisions show consistent pattern: human and LLM in agreement on regime and trade direction > 80% of time
- Risk engine has zero hard-limit violations that reached execution
- Explicit human decision to proceed to Rung 3

**Rung 3: Bounded Autonomy — Live Capital, Rules-Based Auto-Approval**

*Entry:* Rung 2 exit conditions met; explicit human envelope expansion.  
*Operating constraints:*
- Live capital; trades auto-execute within the defined operating envelope
- **The envelope is the human's expression of trust, not the system's defaults**
- Envelope parameters (human-set, hard-coded by human, cannot be widened by LLM):
  - Max auto-trade size (e.g., ≤ 1% NAV per trade)
  - Max auto-approve per day (e.g., ≤ 20 trades/day)
  - Permitted strategy types (e.g., intraday crypto + swing FX only; no thematic ETF)
  - Permitted asset classes
  - Drawdown hard stop (e.g., auto-halt at 10% drawdown; requires human to resume)
- Trades outside the envelope still require HITL
- Human is "on the loop": daily summary with full trade review; anomaly alerts in real time
- **PACT clearance model:** the autonomy envelope is a PACT operating envelope with monotonic tightening (bounds can only be reduced by the system automatically; widening always requires human action)

*Exit to Rung 4 requires:*
- ≥ 12 months bounded-autonomy operation
- No envelope violations; no unexpected large losses
- Regulatory/legal work for fund/RIA structure (this is human/legal work, not system work)
- The architecture has been running fund-grade audit trail from day one — this is why architecture-first matters

**Rung 4: Fund / RIA — Managing Others' Capital**

*Operating constraints:*
- Full regulatory compliance layer active (KYC/AML hooks, reporting, custody awareness)
- Per-investor allocation tracking via DataFlow multi-tenancy
- Trade surveillance and market abuse detection
- Investor-grade reporting (risk attribution, P&L, drawdown analysis)
- PACT governance active: all agent decisions logged with D/T/R accountability grammar
- Conflict-of-interest detection between own capital and client capital
- Independent risk oversight

### 7.2 PACT Envelopes and Clearance Mapping

The Kailash PACT framework (`pip install kailash-pact`) provides the governance substrate for autonomy management. Key concepts mapped to trade-maxxin:

**Operating Envelope:** A PACT `Envelope` defines the allowed action space for an agent. For the meta-allocator:
```
Envelope(
    max_trade_size_pct_nav = 0.01,  # 1% NAV max per auto-trade
    permitted_strategies = ["intraday_crypto", "swing_fx"],
    permitted_venues = ["coinbase", "kraken", "oanda"],
    daily_trade_count_limit = 20,
    auto_approve_enabled = True,   # Rung 3
    hitl_required_above_size = 0.005  # >0.5% NAV triggers HITL even in Rung 3
)
```

Envelopes are **monotonically tightening** by default: the system can automatically reduce limits (e.g., in response to drawdown) but cannot widen them. Widening requires explicit human action.

**Clearance Levels:** Different agents in the system have different clearance:
- `market-data-agent`: clearance to read all market data; no trade authority
- `signal-generator`: clearance to generate signals; no trade authority
- `meta-allocator`: clearance to propose `OrderIntent` objects within envelope; no direct exchange access
- `risk-engine`: clearance to evaluate, pass, reject, modify `OrderIntent`; no direct exchange access
- `execution-adapter`: clearance to submit orders to exchanges; subject to all upstream gates

**No agent has end-to-end clearance.** The pipeline enforces separation of concerns cryptographically through the PACT trust plane.

**D/T/R Accountability Grammar:**
Every agent decision is logged with:
- **Decision:** What was decided (e.g., "Approve OrderIntent for BTC long 0.8% NAV")
- **Trigger:** Why (e.g., "Signal: funding rate negative + positive regime score")
- **Reasoning:** How (e.g., LLM chain-of-thought captured in structured log)

This is the audit trail that survives for regulatory review.

---

## 8. Concrete Implementation Blueprint

### 8.1 The Risk Engine Node

The risk engine is a **pure deterministic node** in the Kailash workflow. It reads portfolio state from DataFlow and returns a structured verdict. It does NOT make any LLM calls. It does NOT have side effects beyond logging.

```python
# Kailash Core SDK — string-based node registration (framework pattern)
workflow.add_node("RiskEngineNode", "risk_gate", {
    "portfolio_state_query": "SELECT * FROM portfolio_positions WHERE account_id = ?",
    "risk_params": {
        "max_single_position_pct": 0.10,
        "max_daily_loss_pct": 0.03,
        "max_drawdown_pct": 0.15,
        "max_gross_leverage": 3.0,
        "max_order_notional": 50000,
    },
    "sizing_params": {
        "kelly_fraction": 0.5,        # half Kelly default
        "vol_target_annual": 0.15,    # 15% portfolio vol target
        "ewma_lambda": 0.94,
    }
})
```

### 8.2 The HITL Channel via Nexus

The HITL approval flow uses `kailash-nexus` to expose an approval endpoint and notification channel:

```python
# Nexus HITL pattern — approval request workflow
workflow.add_node("HITLApprovalNode", "hitl_gate", {
    "approval_timeout_minutes": 15,
    "auto_reject_on_timeout": True,       # CRITICAL: timeout = reject, not approve
    "notification_channels": ["telegram", "email", "dashboard"],
    "approval_payload": ["thesis", "size_pct_nav", "entry_level", "stop_loss", 
                         "expected_edge", "regime_context", "confidence_score"],
    "fast_approve_threshold_pct_nav": 0.002,   # <0.2% NAV auto-approves with notification
    "fast_approve_cancel_window_minutes": 5,
})
```

The HITL notification includes the full LLM reasoning context — not just the trade parameters. The human needs to understand *why* the system wants this trade to give meaningful approval or rejection.

### 8.3 Logging and Audit Trail

Every risk event is logged immutably via DataFlow:

```python
# Risk audit log schema (DataFlow)
class RiskDecisionLog:
    decision_id: UUID          # immutable record identifier
    timestamp: datetime        # UTC, microsecond precision
    agent_id: str              # which LLM agent proposed the trade
    order_intent: dict         # full OrderIntent (instrument, side, size, rationale)
    risk_verdict: str          # PASS | REJECT | MODIFY | HITL_REQUIRED
    rejection_reason: str      # which gate fired and why
    portfolio_state_snapshot: dict  # NAV, positions, exposure at decision time
    autonomy_rung: int         # 0-4, current rung
    human_action: Optional[str]  # APPROVE | REJECT | MODIFY if HITL
    human_actor: Optional[str]  # identity if human acted
    actual_fill: Optional[dict]  # execution result if trade proceeded
```

DataFlow's point-in-time model means this log is queryable at any historical timestamp — critical for post-hoc analysis and regulatory audit.

### 8.4 Volatility and Risk Metrics Pipeline

Classical AI signal nodes for real-time risk metric computation:

```python
# Kailash ML — classical signal nodes (use kailash-ml, not raw numpy/scipy)
workflow.add_node("VolatilityNode", "vol_estimator", {
    "method": "ewma",
    "lambda": 0.94,
    "annualization_factor": 252,   # equities; use 365 for crypto 24/7
    "lookback_days": 60
})

workflow.add_node("PortfolioRiskNode", "portfolio_risk", {
    "metrics": ["var_95", "cvar_99", "drawdown", "gross_leverage", "net_exposure"],
    "correlation_window_days": 60,
    "var_method": "historical",    # historical simulation preferred for fat-tailed assets
    "monte_carlo_paths": 10000     # for full CVaR simulation
})
```

### 8.5 Runtime Governance: Path-Based Compliance

The arxiv:2603.16586 paper (Runtime Governance for AI Agents: Policies on Paths, 2026) establishes that effective governance requires tracking **execution paths** — sequences of agent actions over time — not just individual actions. This is especially relevant for cross-asset desks where information barrier breaches (e.g., an LLM agent that reads proprietary order flow information and then generates trading signals) must be detected across a sequence of actions, not in any single step.

**Path-based compliance policies in trade-maxxin:**

1. **Insider information barrier:** If the information-ingestion agent reads a non-public data source flagged as "material non-public" (MNPI), the risk engine blocks all trading in related instruments for T hours.

2. **Wash trading detection:** If the system executes a buy and a sell of the same instrument within N minutes with no price improvement rationale, the path policy flags it.

3. **Churning detection:** If the same instrument is traded more than K times per day across strategies, the path policy flags potential churning.

4. **Cross-strategy coordination:** If two "independent" strategies both propose large positions in the same instrument on the same day, the path policy detects hidden correlation and escalates to HITL.

---

## 9. Asset-Class-Specific Risk Considerations

### 9.1 Crypto (24/7, High Volatility, Liquidation Risk)

Crypto-specific risks that require dedicated handling:

- **Perpetual funding rates:** Long positions in perpetuals pay/receive funding every 8h. Extreme funding rates (>1% per 8h) are a risk cost that must be factored into position sizing and Kelly calculations.
- **Liquidation cascades:** In leveraged markets, forced liquidations trigger price moves that liquidate more positions. Crypto's thin order books amplify this. **Circuit breakers must be more aggressive in crypto** — the 5%/10%/15%/20% ladder should be tightened to 3%/7%/12%/18% for crypto-only strategies.
- **Exchange risk / counterparty risk:** Crypto exchange failures (FTX 2022) mean concentration on a single venue is a counterparty risk, not just market risk. Hard venue cap: no more than 30% of capital held on any single exchange. Use multi-venue distribution.
- **Weekend gap risk:** Even 24/7 markets have liquidity thin spots (Sunday UTC). The risk engine should reduce position sizes on Friday UTC if significant macro events are scheduled for the weekend.
- **On-chain DEX risk:** Hyperliquid-style perpetuals carry smart contract risk on top of market risk. Treat DEX exposure as higher risk weight than equivalent CEX exposure.

### 9.2 FX (24/5, Interest Rate Differentials, Roll Cost)

FX-specific considerations:

- **Carry and roll cost:** FX positions held overnight accrue interest at the daily swap rate (difference in interest rates). For OANDA accounts, this is explicit in the position accounting. Long AUD/JPY is a carry trade with known roll cost — factor this into Kelly.
- **Central bank risk:** FX is disproportionately exposed to central bank decisions (rate hikes, FX interventions). LLM regime assessment should specifically track central bank meeting calendars and intervene on sizing before major central bank decisions.
- **Weekend gap risk (FX):** Unlike crypto, FX markets close Friday 5pm NY and reopen Sunday 5pm. Gap risk is real. The risk engine should close or significantly reduce FX positions by Friday 4pm NY, or set wide stop-losses to survive gaps.
- **Margin call timing:** OANDA and IBKR can margin-call during the weekend. Maintain a cash buffer of ≥ 30% of FX margin in free cash.

### 9.3 Equities / ETFs (Market Hours, Regulatory, PDT)

- **PDT rule (US):** Accounts < $25k cannot make > 3 day trades in 5 business days. The risk engine must track day trade counts and block additional day trades if the limit is approached. **For personal accounts starting small, this is a hard operational constraint.**
- **T+1 settlement (US equities):** Cash from a sale is available T+1. The pre-trade cash check must account for unsettled trades.
- **After-hours risk:** ETFs and equities trade in extended hours with very thin liquidity and wide spreads. The risk engine should flag after-hours orders as requiring explicit approval (HITL regardless of size).
- **ETF vs. underlying premium/discount:** ETF NAV can trade at a premium or discount to its underlying basket intraday. The LLM research layer should be aware of this; the risk engine should flag large premium/discounts as a liquidity concern.
- **Earnings announcement risk:** Single-stock equities near earnings announcements carry gap risk similar to weekend gaps. The risk engine should check earnings calendars and reduce size / require HITL for positions held through earnings.

---

## 10. Mapping to Kailash Frameworks

| Risk Function | Kailash Framework | Rationale |
|---|---|---|
| Risk state machine (circuit breakers, kill switches) | Core SDK `WorkflowBuilder` + DataFlow state | Durable state, audit trail, workflow orchestration |
| Position sizing (Kelly, vol targeting) | Kailash ML classical signal nodes | Vetted optimization; no raw scipy/numpy |
| Portfolio risk (VaR, CVaR, correlation) | Kailash ML portfolio risk nodes | Riskfolio-Lib integration via ML framework |
| HITL approval channel | Nexus (multi-channel notification + approval API) | Unified UX, "discuss with me" capability |
| Autonomy envelope management | PACT envelopes + clearance model | Monotonic tightening, accountability grammar |
| Audit trail (immutable logs) | DataFlow (point-in-time, immutable) | Multi-tenant ready, regulatory-grade |
| Pre-trade checks | Core SDK deterministic nodes (no LLM) | Sub-10ms, no latency from LLM calls |
| MNPI / path-based compliance | PACT D/T/R + Core SDK workflow state | Path-level policy enforcement |
| LLM strategy reasoning | Kaizen agents + workflows | LLM reasoning isolated from execution plane |

**The risk engine does not use Kaizen.** It is a classical deterministic system. Kaizen is only for the LLM reasoning plane. The separation is architectural — LLM output is an input to the risk engine, not embedded within it.

---

## 11. Open Questions and Risks

### 11.1 Kelly Estimation Risk

Kelly's formula requires accurate edge estimation. In practice, edges are estimated from backtests that may be subject to overfitting, regime change, and execution cost underestimation. If the true edge is zero and the system believes it is positive, Kelly prescribes betting — and losing.

**Mitigation:** Use conservative (quarter or half) Kelly fractions until multi-year live track record exists. Cross-validate edge estimates across different time periods, regimes, and asset classes.

### 11.2 Correlation Regime Changes

Correlation between assets that are normally independent can spike to near-1.0 during market stress (COVID March 2020: all assets correlated down; September 2022 crypto/equity correlation spike). Risk parity and diversification fail exactly when you need them most.

**Mitigation:** Stress-test the portfolio with historical correlation regimes (2020, 2022, 2023 crypto winter). The drawdown circuit breakers provide the ultimate backstop. The risk engine should run a "stress correlation" scenario (all correlations → 0.9) as a secondary risk metric.

### 11.3 Execution Latency and Risk Gate Latency

For intraday strategies, the round-trip time from signal generation → risk gate → HITL (if required) → execution is the critical path. If the risk gate adds 500ms and the signal has a 200ms half-life, HITL is not viable for that signal.

**Mitigation:** Design a speed-tier system: fast intraday signals use auto-approval (within tight envelope); slower swing/position signals use HITL. The risk gate itself must be sub-10ms — no database calls in the hot path; use in-memory state with periodic DataFlow sync.

### 11.4 LLM Hallucination and the Autonomy Ladder

An LLM agent generating high-confidence, plausible-sounding trade rationales for a fundamentally wrong thesis is the core hallucination risk. At Rung 2 (HITL), the human is the backstop. At Rung 3 (bounded autonomy), the hard limits are the backstop.

**Mitigation:** The classical signal confirmation is mandatory — the LLM thesis is not auto-approved unless classical signals corroborate. The size of corroboration required scales with position size. Large positions require both LLM thesis AND classical confirmation AND HITL.

### 11.5 Kill Switch Reliability Under Stress

Kill switches are most needed during market dislocations — exactly when systems are most stressed. A kill switch that requires a database write to activate, and the database is experiencing latency, is unreliable.

**Mitigation:** Kill switch state must be held in in-memory state (with DataFlow sync on success, not before action). The "halt" action must be executable locally without any external dependency. The "cancel all open orders" action must use exchange-level cancel-all endpoints (not iterate per order).

---

## 12. Summary: The Safety Architecture in One View

```
┌─────────────────────────────────────────────────────────────┐
│              LLM REASONING PLANE (Kaizen)                   │
│  Information ingestion → Regime assessment → Thesis gen     │
│  Strategy evolution → Meta-allocator → OrderIntent proposal │
└─────────────────────────────┬───────────────────────────────┘
                              │ OrderIntent (structured object)
                              │ LLM cannot proceed further
                              ▼
┌─────────────────────────────────────────────────────────────┐
│         DETERMINISTIC RISK GATE (Core SDK + ML)             │
│                                                             │
│  [1] Pre-flight schema validation                           │
│  [2] Position size gate (Kelly + vol-target + hard cap)     │
│  [3] Portfolio risk gate (VaR, CVaR, drawdown, leverage)    │
│  [4] Concentration / exposure caps                          │
│  [5] Pre-trade checks (liquidity, price sanity, session)    │
│  [6] Path-based compliance (PACT)                           │
│  [7] Circuit breaker state check                            │
│  [8] Autonomy rung check (HITL required? envelope OK?)      │
│  [9] Immutable audit log write (DataFlow)                   │
│                                                             │
│  → PASS | REJECT | MODIFY | HITL_REQUIRED                   │
└─────────────────────────────┬───────────────────────────────┘
                              │
                   ┌──────────┴──────────┐
                   │                     │
             HITL_REQUIRED           PASS (Rung 3)
                   │                     │
          ┌────────▼────────┐            │
          │  NEXUS HITL     │            │
          │  (Rung 1 & 2)   │            │
          │  Human: APPROVE │            │
          │         REJECT  │            │
          │         MODIFY  │            │
          └────────┬────────┘            │
                   │ (if APPROVE)        │
                   └──────────┬──────────┘
                              ▼
┌─────────────────────────────────────────────────────────────┐
│         EXECUTION ADAPTER (Kailash Nexus + CCXT)            │
│                                                             │
│  Order type conversion → Venue routing → Wire submission    │
│  Fill monitoring → Slippage analysis → Settlement tracking  │
└─────────────────────────────────────────────────────────────┘
```

**The LLM plane never touches the execution adapter.** The risk gate is the architectural boundary. Every risk decision is logged before execution. Kill switches and circuit breakers operate on the risk gate state — halting the gateway, not individual strategies one by one.

This is the structure that makes graduated autonomy trustworthy: at Rung 0-1, it validates logic; at Rung 2, it pre-screens for humans; at Rung 3, it is the only line of defense before execution; at Rung 4, it is the compliance engine that regulators inspect.

---

## 13. Verified Sources

- arxiv:2603.10092 — Survivability-Aware Agentic Crypto Trading (OpenClaw-style local executors; SAE framework; Binance BTCUSDT/ETHUSDT replay Sept-Dec 2025; MDD drop 93.1%, CVaR improvement 97.5%)
- arxiv:2603.16586 — Runtime Governance for AI Agents: Policies on Paths (path-based compliance; deterministic policy separation from LLM reasoning; trading information barrier use case)
- arxiv:2604.01483 — Type-Checked Compliance: Deterministic Guardrails for Agentic Financial Systems Using Lean 4 (SEC Rule 15c3-5; mathematically-provable hard limits at microsecond latency)
- Atlas Peak Research (2025) — The Kelly Criterion in Financial Markets: Optimal Position Sizing, Portfolio Construction, and Risk Management (5-step protocol; half Kelly standard; friction-adjusted Kelly)
- Riskfolio-Lib 7.3 documentation (PyPI, verified 2026) — 26 convex risk measures, Kelly optimization, HRP, relaxed risk parity
- Bridgewater All Weather Fund 2025 performance: +20.4% return, ~half the drawdown of equity-only strategies (risk parity empirical evidence)
- FRM Quiz Bank — Algorithmic Trading Risks and Controls (kill switch standards, circuit breaker taxonomy)
- Kailash Python SDK PyPI (`kailash`, `kailash-pact`) — PACT organizational governance: operating envelopes, monotonic tightening, clearance levels, D/T/R accountability grammar
- arxiv:2509.23994 — Policy-as-Prompt: Turning AI Governance Rules into Guardrails for AI Agents
- McKinsey AI Trust Maturity 2026 — agentic AI governance dimension (5-dimension trust model)
- EU AI Act (2026 enforcement active) — HITL as compliance requirement for high-risk AI systems in financial services
