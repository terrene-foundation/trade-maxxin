---
flow_id: 05
title: "The Self-Evolving Desk — From the User's Seat"
version: 1.0.0
authority: 01-analysis/00-scoping.md + 02-plans/00-decisions-ratified.md
ratified: 2026-06-26
scope: v1-single-operator (founder)
phase2_plus_marked: true
---

# Flow 05 — The Self-Evolving Desk: From the User's Seat

> This is the USP made tangible. The user does not run a static strategy set that
> slowly degrades. They watch an AI desk that reads the world, generates ideas,
> pressure-tests them, and hands the user a new hypothesis to judge. They approve
> or veto. They watch it prove itself. They watch it decay. They steer what it
> learns next. The longer they run it, the harder any competitor can replicate it.

---

## WHO

**Primary persona (v1):** The founder — a technically sophisticated, financially
literate single operator. In this flow they embody both the **Systematic Intraday
Quant** side (Persona B — cares about model explainability, regime characterization,
backtest integrity) and the **Macro/Thematic Discretionary** side (Persona D — cares
about WHY a strategy works, not just that it does). In v1, both sides are the same
person at the same screen.

**JTBD (Job to be Done):** "Show me that the desk is genuinely getting smarter —
that each new strategy is grounded in a real mechanism — and let me keep my hand on
the wheel without having to babysit every execution decision."

**Trigger for this flow:** The evolve loop has completed a generation cycle. The
desk surfaces a new strategy hypothesis for the user to review. The user did not
ask for it; it arrived on its own. That is the point.

---

## HAPPY PATH

### Step 1 — The hypothesis arrives in the review queue

**System does:** The Track-A evolve loop (spec `05-evolve-loop.md` §3) has run a
full cycle: StrategyIdeator generated a hypothesis, HypothesisCritic approved it,
the deterministic backtester filtered it through the OOS gate, and the strategy
passed the PBO / DSR proven-edge gate (spec `06a-validation-pipeline.md` §3, §8
Rung 1 entry criteria). The system places the hypothesis in the HITL review queue.

**User sees:** A card in the evolve-loop panel (Nexus-delivered, spec
`05-evolve-loop.md` §8, `HumanInLoopStrategy`):

```
NEW STRATEGY FOR YOUR REVIEW
─────────────────────────────────────────────────────────────
Hypothesis type:  Event/News-Driven Swing
Factor:           BTC on-chain exchange-netflow reversal
                  predicts a 48–72h price reversal when
                  combined with a falling funding rate
Expected regime:  BEAR → BULL transition (range or early-bull)
Failure modes:    (1) Delayed exchange data, (2) Funding spike
                  masking an organic outflow, (3) Tight low-vol
                  windows with no sustained follow-through
Testability:      Live: net-inflow rate + funding-rate slope
                  both flip within 72h of signal
Expiry:           2026-09-26 (90 days — re-test or retire)
────────────────────────────────────────────────────────────
Backtest result (filter only — cannot promote):
  Walk-forward Sharpe: 1.12    DSR: 1.31    PBO: 0.14
  Regime breakdown: +ve in 3 of 3 regimes tested
────────────────────────────────────────────────────────────
LLM rationale:
  "On-chain netflows measure the balance of spot conviction.
   When long-side funding premiums compress while exchange
   reserves are falling, it suggests spot buyers absorbing
   selling pressure rather than derivative speculators
   driving the move. The mechanism is structural: the first
   category has a holding incentive; the second does not."
────────────────────────────────────────────────────────────
What the desk learned from past failures it is using here:
  [From intermediate memory — 2 prior confirming episodes]
  "Funding-rate-only signals in low-volatility ranges generated
   false positives 67% of the time. Adding the netflow filter
   reduced false-positive rate to 18% in the same window."
────────────────────────────────────────────────────────────
[ APPROVE — start forward paper ]  [ REQUEST CHANGES ]  [ VETO ]
```

**HAPPY MOMENT 1:** The user reads the LLM rationale and immediately sees a
mechanism they recognize — not "momentum works" but a specific causal chain about
who is holding what and why. They think: "I understand why this should work." The
desk is reasoning, not curve-fitting.

**Spec mapping:** `05-evolve-loop.md` §3.1 (hypothesis payload fields),
`05-evolve-loop.md` §4.1 (backtest labeled as filter-only, cannot promote),
`05-evolve-loop.md` §7 (memory lessons surfaced from intermediate/deep memory),
`03-strategies.md` §2.1 (event/swing horizon), `03-strategies.md` §2.2
(on-chain crypto signals are LLM-alpha-strong).

---

### Step 2 — The user reads the rationale and the past-failure context

**User does:** Reads the hypothesis, the failure modes, and — critically — the
"what the desk learned from past failures" section. They check whether the
mechanism makes intuitive sense and whether the failure modes are the real ones
they would worry about.

They notice the desk is telling them what conditions would make this wrong. That is
the point of `failure_modes` and `testability` in the hypothesis payload (spec
`05-evolve-loop.md` §3.1). The user is not just reading a P&L; they are reading a
structured thesis with a self-test criterion.

**User does (optional — steers desk direction):** The user may set a direction
preference for this or future cycles:

```
DESK DIRECTION PREFERENCES
[ ] Favor event-driven over intraday for the next 3 cycles
[x] Request more on-chain crypto emphasis (current: 1 of 4 hypotheses)
[ ] Widen to FX macro thematic
RISK BUDGET FOR NEW STRATEGIES: 0.5% (rung-1 default, locked by config)
```

**Spec mapping:** `05-evolve-loop.md` §3.1 (`failure_modes`, `testability`,
`expected_regime` fields), `05-evolve-loop.md` §9 (LLM-first reasoning —
the LLM produced the rationale; the user reads reasoning, not a decision tree),
`03-strategies.md` §2.2 (on-chain signals as LLM-augmented alpha category).

`[FLOW-GAP]` The direction-preference UI is not yet specified in any spec. The
mechanism for the user to set soft steering signals (e.g., "favor on-chain for
next N cycles") would influence the StrategyIdeator's context read. The spec
describes what the StrategyIdeator ingests (memory + regime + recent attempts)
but not a user-preference injection channel. Mark for `/todos`.

---

### Step 3 — The user approves: forward-paper enrollment begins

**User does:** Clicks APPROVE.

**System does:**
1. Records the HITL approval via `HumanInLoopStrategy` + `BaseAgent.ask_user_question`
   (spec `05-evolve-loop.md` §8 framework mapping).
2. Enrolls the strategy at Rung 0 (paper-only, no capital) via PACT autonomy-ladder
   enroll — spec `05-evolve-loop.md` §4 / `08-autonomy-ladder.md`.
3. Starts the forward-paper clock. D-RT1 is non-negotiable: the clock runs on live
   forward time only. Rung 0 → Rung 1 requires N forward days of positive forward
   GT-Score (spec `05-evolve-loop.md` §4.2). The model version is stamped onto the
   strategy enrollment record (spec `06a-validation-pipeline.md` §7 `model_version`
   field; `05-evolve-loop.md` §4.3 auto-demotion clause).
4. The strategy runs in paper mode via the live infrastructure (NautilusTrader
   paper engine — the ONLY way an LLM strategy earns a promotion rung per
   `06a-validation-pipeline.md` §8 Rung-3 gate note).

**User sees:**

```
APPROVED — Forward paper started
─────────────────────────────────────────────────────────────
BTC On-Chain Netflow / Funding Reversal
Strategy ID: STR-0041   Rung: 0 (paper-only, no capital)
Forward clock started: 2026-06-26
Rung 1 gate: N forward days + positive forward GT-Score
             (currently: day 0 of N)
────────────────────────────────────────────────────────────
The strategy is now running on paper. No capital is deployed.
To earn its first capital allocation, it must prove itself
in real market conditions — not in backtests.
```

**HAPPY MOMENT 2:** The user understands the forward-paper contract intuitively.
The desk is saying: "I can make a good backtest. Backtests are cheap. What costs
something is forward time — and that is what I am asking the strategy to pay."
They trust this. The discipline is visible and legible.

**Spec mapping:** `05-evolve-loop.md` §4.2 (rung ladder, Rung 0 entry),
`05-evolve-loop.md` §4.3 (model_version stamped at enrollment),
`06a-validation-pipeline.md` §7 (audit fields), `06a-validation-pipeline.md` §8
(Rung 3 = the only rung an LLM strategy can clear to earn capital — the user
understands this is a long-term contract, not an instant approval-to-trade).

---

### Step 4 — Monitoring: the strategy earns rung 1 (first capital)

**System does (over N days):** The strategy generates paper signals daily. The
forward GT-Score is tracked (spec `05-evolve-loop.md` §5.1 — GT-Score is the
fitness function, not raw Sharpe). The rolling IC and regime attribution are
reported back to the classical layer (spec `03-strategies.md` §5.2
`ic_rolling_30d` and `hmm_regime` fields).

**User sees (periodic check-in):**

```
STR-0041 — BTC On-Chain Netflow / Funding Reversal
Status: Forward paper — Rung 0
────────────────────────────────────────────────────────────
Forward performance (last 14 days):
  Forward GT-Score:     +0.83   [gate: positive]
  Regime hit rate:      4 of 4 signals in BEAR→BULL transition
                        (expected regime matched: 4/4)
  Rolling IC (14d):     +0.07  [expected: 0.06–0.10 per spec]
  Failure modes seen:   None triggered yet
────────────────────────────────────────────────────────────
  Rung 1 gate progress: [=========>  ] 14 / N days
  Next gate: N forward days + sustained IC ≥ band
```

**User does:** Checks in periodically. They are not required to take any action —
the desk runs. The monitoring panel updates automatically.

**HAPPY MOMENT 3:** The user sees that the IC (0.07) is right in the expected band
their own spec said to expect (0.06–0.10 for on-chain crypto signals — spec
`03-strategies.md` §8.1). The desk is behaving as theorized. Not just profitable
today — mechanistically consistent with the hypothesis.

**Spec mapping:** `05-evolve-loop.md` §4.2 (rung-1 gate — positive forward
GT-Score + N days), `05-evolve-loop.md` §5.1 (GT-Score as fitness function),
`03-strategies.md` §5.2 (classical→LLM payload includes rolling IC),
`03-strategies.md` §8.1 (IC expectations by strategy type — on-chain signals).

---

### Step 5 — Promotion to rung 3 (capital, regime-stratified gate)

**System does:** After forward paper performance clears the regime-stratified gate
(spec `05-evolve-loop.md` §4.4, C-EVO7: ≥2 distinct regimes with positive forward
performance), the PACT autonomy-ladder gate fires. CI must be green (spec
`05-evolve-loop.md` §4.2, C5). An HITL promotion request is sent.

**User sees:**

```
PROMOTION READY — Rung 0 → Rung 3 (capital eligible)
─────────────────────────────────────────────────────────────
STR-0041 — BTC On-Chain Netflow / Funding Reversal
Forward track record: N+ days
────────────────────────────────────────────────────────────
Regime-stratified forward performance (D-RT4 gate):
  BEAR → BULL transition:   Sharpe +1.21, IC 0.08   PASS
  RANGE (low-vol):          Sharpe +0.61, IC 0.04   PASS
  (2 of 2 required regimes — gate cleared)
────────────────────────────────────────────────────────────
Capital at rung 3: 2% of account risk (quarter-Kelly, D-RT3)
Venue-native stop: set simultaneously with entry order
This record is immutably audited (PACT)
────────────────────────────────────────────────────────────
[ APPROVE CAPITAL ] [ HOLD AT PAPER ] [ RETIRE ]
```

**User does:** Reviews the regime breakdown. The strategy worked in two genuinely
different market environments. The user understands this is the real gate — not
a single-regime bet on one favorable stretch of time.

**User does:** Clicks APPROVE CAPITAL.

**HAPPY MOMENT 4:** The user sees that the first capital is capped at 2% risk
(quarter-Kelly). They do not have to manually limit the position size — the risk
discipline is built in. They feel safe saying yes.

**Spec mapping:** `05-evolve-loop.md` §4.4 (C-EVO7, regime-stratified gate),
`05-evolve-loop.md` §4.2 (C5, CI-aware gate), `05-evolve-loop.md` §4.5
(C-EVO8, new-strategy capital throttle at rung minimum), `03-strategies.md`
§4.2 (D-RT3 quarter-Kelly cap + venue-native bracket/stop),
`06a-validation-pipeline.md` §7 (PACT-recorded immutable promotion audit trail).

---

### Step 6 — Live monitoring: the strategy is deployed

**User sees (ongoing panel):**

```
LIVE STRATEGIES
──────────────────────────────────────────────────────────────
STR-0041  BTC On-Chain Netflow / Funding Reversal
Status: LIVE — Rung 3 (2% risk)     Forward days: 47
────────────────────────────────────────────────────────────
30-day rolling Sharpe:  1.08  [baseline: 0.92]
Rolling IC (30d):       0.07  [expected band: 0.06–0.10]
Regime: BEAR → BULL transition (current)
Alpha-decay monitor:    HEALTHY (Sharpe vs baseline: +0.16σ)
────────────────────────────────────────────────────────────
STR-0038  [other live strategy]  ...
```

**Spec mapping:** `05-evolve-loop.md` §6.1 (C-EVO12: alpha-decay monitor
runs continuously, stage thresholds: -2σ → 50% size reduction, negative
30d → halt, negative 60d → retire), `03-strategies.md` §5.2 (rolling IC
in classical→LLM payload), `06a-validation-pipeline.md` §8 Rung 4/5 (ongoing
Sharpe-decay + regime monitoring).

---

### Step 7 — Alpha-decay: the strategy begins to fade

**System does (automatic, no user action required):** The strategy's rolling-30d
Sharpe drops more than 2 standard deviations below baseline — the stage-1 alpha-
decay threshold (spec `05-evolve-loop.md` §6.1).

**User sees:**

```
ALPHA DECAY ALERT — STR-0041
─────────────────────────────────────────────────────────────
BTC On-Chain Netflow / Funding Reversal
────────────────────────────────────────────────────────────
30-day rolling Sharpe:   0.31  [baseline: 0.92 — 2.1σ below]
Alpha-decay stage:       1 of 3
Action taken (automatic): Position size reduced 50%
                          (0.1% account risk, D-RT4)
────────────────────────────────────────────────────────────
The desk has automatically reduced exposure. No capital at
risk requires your intervention. The strategy continues to run
at reduced size while the desk watches for recovery or decay.
────────────────────────────────────────────────────────────
LLM assessment:
  "The mechanism may be losing edge as the on-chain monitoring
   ecosystem has grown. Alternative hypothesis: the regime has
   shifted to a structurally different liquidity environment
   that does not generate the same netflow signal clarity.
   Queueing reanalysis in the evolve loop."
```

**HAPPY MOMENT 5:** The user sees automatic de-risking has already happened. They
did not need to be watching the screen. The desk protected capital on its own,
as specified by D-RT4. The LLM's regime-level reanalysis tells them WHY — not just
that performance fell, but what the competing explanation is.

**Spec mapping:** `05-evolve-loop.md` §6.1 (C-EVO12 stage 1: rolling-30d Sharpe
2σ below baseline → auto-reduce 50%), `02-plans/00-decisions-ratified.md` (D-RT4:
alpha-decay auto-derisks without human action), `05-evolve-loop.md` §9 (LLM-first
assessment of the decay cause — PostMortem is LLM reasoning, not if/else on P&L).

---

### Step 8 — Retirement: the strategy exits gracefully

**System does (automatic, at day-60 of negative Sharpe):** Stage-3 of the
alpha-decay ladder fires (spec `05-evolve-loop.md` §6.1). The strategy is retired
from live, queued for reanalysis.

**User sees:**

```
STRATEGY RETIRED — STR-0041
─────────────────────────────────────────────────────────────
BTC On-Chain Netflow / Funding Reversal
────────────────────────────────────────────────────────────
Retired after 60 days of negative forward Sharpe (stage 3)
Live period: 127 days total   Peak Sharpe: 1.21
────────────────────────────────────────────────────────────
PostMortem (desk-generated):
  Failure classification: REGIME EXPIRY
  "The on-chain netflow signal appears to have lost predictive
   power as large-scale spot ETF flows now dominate exchange
   netflow data, reducing the signal-to-noise ratio of organic
   accumulation patterns. The mechanism was valid at inception;
   the structural environment changed."
────────────────────────────────────────────────────────────
Memory update:
  Lesson promoted to intermediate memory (confirmation
  count: 1 of 3 required for deep memory).
  Next hypothesis for this regime context will adjust for
  ETF-flow contamination in netflow signals.
────────────────────────────────────────────────────────────
Strategy archived. Reanalysis queued for next evolve cycle.
```

**HAPPY MOMENT 6:** The user sees the PostMortem explain the failure in
mechanistic terms: not "performance dropped" but "the mechanism broke because X
happened to the signal environment." The desk updated its memory. The next
hypothesis will be smarter. The user watches the system genuinely get better —
not just running more strategies, but encoding WHY the ones that failed failed.

**Spec mapping:** `05-evolve-loop.md` §6.1 (stage 3: retire from live, queue
reanalysis), `05-evolve-loop.md` §3 stage 6 (PostMortem LLM node — failure
classification is LLM output, not if/else), `05-evolve-loop.md` §7 (C10
deep-memory: lesson accrues in intermediate memory until ≥3 confirmations before
deep-memory promotion, §7.2 C10-b).

---

## EDGE / FAILURE PATH

### Edge: A promoted strategy fails live (the forward gate missed one)

This is the hardest moment in the user relationship. A strategy cleared every
validation gate — DSR, PBO, walk-forward, regime-stratified forward paper — and
still lost meaningful capital in its first live week. The forward gate catches most
of these, but not all. The user needs to understand why without losing trust in
the overall system.

**What happens:**

**System does:** The live position hits the daily loss limit (2% deployed, spec
`06a-validation-pipeline.md` §8 Rung-4 gate: "daily loss ≤ 2% deployed"). The
pre-trade risk gate (D-RT3, spec `03-strategies.md` §4.2) fires. Bracket/stop
executes via the venue. The strategy is demoted to paper-watch automatically.

**User sees:**

```
LIVE STRATEGY — CIRCUIT BREAKER HIT
─────────────────────────────────────────────────────────────
STR-0044  FX Macro Rotation — USD/JPY Carry Unwind
────────────────────────────────────────────────────────────
Daily loss limit reached: -2.1% deployed capital
Action (automatic): all positions closed, bracket/stop executed
                    strategy moved to paper-watch (rung demoted)
────────────────────────────────────────────────────────────
Loss contained: the risk gate limited total exposure to
                the per-rung capital cap (D-RT3)
────────────────────────────────────────────────────────────
PostMortem (queued — will appear within 24h):
  The desk will analyze what the signal missed and whether
  this failure class was visible in any prior episode.
  You will see a full explanation here.
```

**User sees (24h later — PostMortem delivered):**

```
POST-MORTEM: STR-0044  FX Macro Rotation — USD/JPY Carry Unwind
─────────────────────────────────────────────────────────────
Failure classification (LLM):
  REGIME MISMATCH — CRISIS ONSET
────────────────────────────────────────────────────────────
What the model saw:
  Carry unwind signal was present (USD/JPY funding differential
  compressing). LLM thesis approved: risk-off carry reversal.
────────────────────────────────────────────────────────────
What the model missed:
  The strategy's expected regime was BEAR (standard risk-off).
  The realized regime was CRISIS (acute liquidity shock). The
  strategy is tested on BEAR and RANGE regimes; CRISIS was
  insufficient in forward-paper (0 CRISIS events in forward
  window — the regime-stratified gate cleared on 2 available
  regimes, not all possible ones).
────────────────────────────────────────────────────────────
System integrity note:
  The forward gate (D-RT1) correctly required ≥2 regimes with
  forward positivity. CRISIS is a low-frequency regime that
  did not appear during the forward-paper window. The gate
  performed as designed; the failure is a low-frequency
  regime-sampling gap, not a gate design error.
────────────────────────────────────────────────────────────
Memory update:
  Lesson encoded in intermediate memory:
  "FX carry-unwind strategies require explicit CRISIS-regime
   forward-paper evidence before Rung 3 promotion.
   Re-test policy: hold at Rung 2 until ≥1 CRISIS episode
   in forward-paper window."
  (confirmation count: 1 — deep memory requires 3)
────────────────────────────────────────────────────────────
Capital impact: contained within rung-3 daily loss limit
Evolve loop action: hypothesis queued for crisis-regime retest
```

**What makes or breaks trust here:**

The user sees three things that preserve trust:

1. **The loss was contained.** D-RT3 + the rung-capital throttle did their job.
   The user did not blow up on a new strategy; they paid a learning cost within
   a pre-committed limit.

2. **The explanation is mechanistic and honest.** The desk does not rationalize
   ("the market was random") or minimize. It explains exactly where the forward
   gate had a gap (low-frequency CRISIS regime under-sampled in the forward window)
   and why the gate was correctly designed for the information it had.

3. **The system updated.** The memory now knows: "FX carry strategies need explicit
   CRISIS-regime evidence." The next FX carry strategy will not make the same
   gap.

**What would destroy trust (must be avoided in product behavior):**
- A vague "market conditions changed" PostMortem with no mechanism
- No acknowledgment that the validation regime had a gap
- Loss that exceeded the user's pre-committed risk budget
- No visible action on what the desk learned

**Spec mapping:** `03-strategies.md` §4.2 (D-RT3 daily circuit breaker),
`06a-validation-pipeline.md` §8 (Rung-4 daily loss ≤ 2% deployed gate),
`05-evolve-loop.md` §4.4 (C-EVO7: the regime-stratified gate requires ≥2
regimes, not all possible regimes — CRISIS is low-frequency; this is not a gate
failure but a sampling reality), `05-evolve-loop.md` §3 stage 6 (PostMortem
LLM node), `05-evolve-loop.md` §7.2 (C10-b: 1 confirmation → intermediate
memory; 3 needed for deep memory).

---

## EXIT ASSESSMENT

**Did the user get what they came for?**

When this flow runs well:
- The user reviewed a strategy hypothesis they understood (the mechanism was legible)
- They approved it knowing what would make it wrong (failure modes named)
- They watched it prove itself in real market conditions before any capital moved
- They saw automatic protection fire when performance faded (D-RT4 auto-derisks)
- After a loss, they received an honest explanation and saw the system update

**Come back vs. churn signals:**

COME BACK WHEN:
- The PostMortem explains WHY in mechanistic terms they can evaluate
- The desk's memory is visibly compounding (each new hypothesis references what
  prior failures taught)
- The risk limits actually held during a loss
- The forward gate discipline is transparent and consistent

CHURN WHEN:
- The PostMortem is vague ("market conditions were adverse")
- The deck cannot explain what it learned from a failed strategy
- A loss exceeds what the user understood was committed (risk limits violated
  or invisible)
- The LLM hypothesis rationale is generic ("momentum tends to work in trending
  markets") rather than mechanistic and testable
- The user has to manually manage the decay of every underperforming strategy
  (auto-derisking not working)

---

## WHAT MAKES THEM HAPPY — EXPLICIT LIST

1. **Reading a mechanism, not a result.** The LLM's rationale says WHY the factor
   should work, in terms the user can evaluate and potentially falsify.

2. **Seeing the desk learn from its own mistakes.** The PostMortem tells them
   what the failure was, and the memory log shows what changed. The desk is not
   running the same bad hypothesis twice.

3. **Watching the regime-stratified gate.** Knowing that the forward gate requires
   real performance in ≥2 distinct market conditions means approved strategies are
   not single-regime bets. The user feels the discipline is real.

4. **Automatic protection firing.** Alpha-decay de-risking happened without the
   user watching the screen. The desk protected capital as promised by D-RT4.

5. **Post-loss honesty.** When a strategy fails live, the system explains the
   gap with precision (CRISIS regime not in forward window) rather than deflecting.
   The user can evaluate the explanation — they are not asked to just trust the
   system.

6. **The time-moat becoming visible.** As weeks pass, the hypotheses reference
   more prior failure lessons. The user can see the desk's memory compounding. A
   competitor starting today cannot replicate six months of forward-paper track
   records and encoded failure lessons.

---

## SPEC MAPPING SUMMARY

| Flow step | Primary spec | Section | Key constraint |
|-----------|-------------|---------|----------------|
| Hypothesis card arrives | `05-evolve-loop.md` | §3.1 | Hypothesis payload fields |
| Backtest labeled filter-only | `05-evolve-loop.md` | §4.1 (C-EVO5) | Backtest rejects, never promotes |
| Memory lessons surfaced | `05-evolve-loop.md` | §7, §7.2 (C10-b) | ≥3 confirmations for deep memory |
| Forward paper enrollment | `05-evolve-loop.md` | §4, §4.2 | Rung ladder, PACT enroll |
| Model version stamped | `05-evolve-loop.md` | §4.3 (C-EVO6) | Auto-demotion on model upgrade |
| GT-Score as fitness | `05-evolve-loop.md` | §5.1 (C-EVO9) | Not raw Sharpe |
| Regime-stratified gate | `05-evolve-loop.md` | §4.4 (C-EVO7) | ≥2 regimes in forward |
| Capital throttle | `05-evolve-loop.md` | §4.5 (C-EVO8) | Rung-min cap at promotion |
| IC expectations | `03-strategies.md` | §8.1 (C4) | On-chain: 0.06–0.10 |
| Quarter-Kelly + bracket/stop | `03-strategies.md` | §4.2 (D-RT3) | Venue-native, stress-correlation gate |
| PACT audit trail | `06a-validation-pipeline.md` | §7 | Immutable promotion record |
| Rung-4 daily loss gate | `06a-validation-pipeline.md` | §8 | ≤ 2% deployed |
| Alpha-decay auto-derisks | `05-evolve-loop.md` | §6.1 (C-EVO12, D-RT4) | 3 stages, automatic |
| PostMortem classification | `05-evolve-loop.md` | §3 stage 6, §9 | LLM output, not if/else on P&L |
| Memory update | `05-evolve-loop.md` | §7, §7.1 (C10-a), §7.2 (C10-b) | Evidence-tagged, 3-confirmation rule |

---

## FLOW-GAP FLAGS

`[FLOW-GAP-1]` **User steering channel.** The user's direction preferences
(e.g., "favor on-chain for next N cycles") have no spec-defined injection point
into the StrategyIdeator's context. The StrategyIdeator reads memory + current
regime + recent attempts (spec `05-evolve-loop.md` §3.1), but there is no
`user_direction_preferences` field in the hypothesis payload or context
specification. Mark for `/todos` as a HITL steering channel.

`[FLOW-GAP-2]` **CRISIS-regime forward-paper coverage.** The edge case shows a
real product tension: the regime-stratified gate (C-EVO7) requires ≥2 regimes,
but low-frequency regimes (CRISIS) may not appear in any given forward-paper
window. The spec does not define a minimum forward-window length that would make
CRISIS coverage statistically likely, or a policy for strategies with "incomplete"
regime coverage. This is a product design question the `/todos` plan should address
for the fund path (Phase-4), where fiduciary duty raises the bar on regime
sampling completeness.

`[FLOW-GAP-3]` **PostMortem delivery timing.** Step 8 (edge path) shows the
PostMortem delivered "within 24h." The spec defines the PostMortem as a stage-6
LLM agent in the evolve cycle (spec `05-evolve-loop.md` §3 stage 6) but does
not specify when the cycle re-runs after a live failure event or what triggers
an expedited PostMortem. Mark for `/todos`.

---

## PHASE-2+ STEPS

Steps and features in this flow that are v1 (single-operator) are designed for
the founder to run solo. The following items are explicitly Phase-2+ and must not
be over-built in v1:

- **Multi-tenant strategy approval routing** — in Phase-2 (Persona B + C early
  adopters), the HITL approval queue routes per-operator; in v1 there is only one
  operator and no routing is needed.

- **Fund-path promotion gates (Phase-4)** — the PACT governance for managing
  others' capital (D4 graduation) adds an additional layer of co-sign and
  compliance record requirements beyond the single-operator HITL. In v1 the
  founder is owner, approver, and beneficiary. The PACT audit trail still runs
  (spec `06a-validation-pipeline.md` §7) because it is the same infrastructure —
  but the multi-person co-sign is Phase-4.

- **CRISIS-regime requirement policy** — for the fund path (Phase-4), the product
  may need to impose a harder policy on regime-sampling completeness (see
  FLOW-GAP-2). In v1 the founder accepts the risk of low-frequency regime
  under-sampling; a fund LP would not.

- **Evolve-loop direction dashboard** — a rich UI for the user to set steering
  preferences, veto hypothesis types, and view the evolve loop's population of
  in-flight candidates is a Phase-2 product surface. In v1, the founder interacts
  with individual hypothesis cards as they arrive.
