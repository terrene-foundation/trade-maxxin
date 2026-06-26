# Flow 02 — Onboarding & First-Run: Zero to First Trust

> **Scope:** The founder's journey from a blank machine to a working paper trading desk. By the end of this flow, they have authenticated paper accounts across three venue families, seen a unified portfolio view, received a machine-generated thesis with its reasoning visible, placed one paper trade, and watched it settle into an immutable audit record. The "aha" moment is the moment they trust the system enough to come back tomorrow.

---

## Personas Served

| Persona | Why this flow matters for them |
|---------|-------------------------------|
| **A — Crypto-Native/Degen** | First-mover; wants Bybit testnet live fast; low tolerance for friction |
| **B — Systematic Intraday Quant** | Validates execution infrastructure before trusting signals |
| **C — Active Swing Trader** | Needs to see the thesis + reasoning chain before committing |
| **D — Macro/Thematic Discretionary** | Values auditability; wants to see the LLM reasoning trail persisted |

---

## Pre-Conditions

- Machine has Python 3.11+
- No prior trade-maxxin installation
- Three paper/testnet accounts exist (or will be created during setup):
  - Bybit testnet (free; `testnet.bybit.com`)
  - Alpaca paper (`paper-api.alpaca.markets`)
  - OANDA practice (`api-fxpractice.oanda.com`)
- A `.env` file will be populated during this flow

---

## Step 0 — C3 Import-Sweep (GO / NO-GO Gate)

**What happens:** Before writing a line of application code, the system runs a framework verification sweep. This confirms that all five Kailash frameworks are importable at their pinned versions and surfaces which capabilities need to be built from scratch versus used as-is.

**User experience:** The founder runs a single verification script. It takes under a minute. It prints a table: green rows are ready to use; amber rows are capabilities that must be custom-built (the "must-build" list); red rows are blockers.

**The known must-builds (from `specs/11-kailash-architecture.md` §4.1):**
- Point-in-time window read via `ConnectionManager` — DataFlow 1.2.0 does not include this natively
- HMM regime detection node — must be built on `kailash.nodes.BaseNode`
- Portfolio optimization node (HRP) — same
- NautilusTrader backtest node
- Performance-drift monitor
- GT-Score fitness function for the evolve loop

**The five capabilities ABSENT from DataFlow 1.2.0 (must NOT be assumed present):**
- Data Fabric Engine
- Derived Models
- Retention engine
- Write events / EventBus
- Provenance[T] / audit query

**GO criteria:** Every load-bearing "use-as-is" symbol imports cleanly, resolves, and its signature matches the spec.

**NO-GO action:** If any load-bearing symbol is absent or signature-mismatched, stop here. Re-baseline the build ledger before proceeding. This gate is a hard block — proceeding with phantom APIs produces a system that appears to work but silently fails in production.

**Edge — C3 NO-GO:** System surfaces the specific phantom API and which spec section references it. Founder either pins a different version or marks the symbol as a must-build. Flow does not continue until C3 passes.

---

## Step 1 — Install and Configure

**What happens:** Install the full Kailash stack at pinned versions, then populate `.env` with paper account credentials and model names.

**Install (pinned — versions locked after C3 sweep):**
```
pip install kailash kailash-kaizen kailash-nexus kailash-dataflow kailash-ml kailash-pact
```

**`.env` keys required for this flow:**
```
# Bybit testnet
BYBIT_TESTNET_API_KEY=...
BYBIT_TESTNET_API_SECRET=...

# Alpaca paper
ALPACA_PAPER_KEY=...
ALPACA_PAPER_SECRET=...

# OANDA practice
OANDA_PRACTICE_TOKEN=...
OANDA_PRACTICE_ACCOUNT_ID=...

# LLM — model name from provider docs; never hardcode
LLM_MODEL=...
LLM_API_KEY=...

# DataFlow — single-tenant v1 (multi-tenant substrate ready but deactivated)
DATABASE_URL=...
```

**What the user sees:** A checklist. Each item turns green when set. No item has a hardcoded default.

**Edge — missing key:** System surfaces which key is missing and which account page to visit. Setup does not advance until all keys for at least one venue are present.

---

## Step 2 — Authenticate Paper Accounts

**What happens:** Three venue adapters are initialized. Each adapter is the same code path with `environment=PAPER` — no special paper-trading code branches. The adapter registry: `CryptoAdapter` (Bybit testnet, CCXT `sandbox=True`), `EquityAdapter` + `EtfAdapter` (Alpaca paper), `FxAdapter` (OANDA practice).

**Instrument ID convention used throughout:** `asset_class::symbol@venue`
- e.g. `CRYPTO::BTC-USDT-PERP@BYBIT`, `EQUITY::AAPL@ALPACA`, `FX::EUR/USD@OANDA`

**User experience:** Three cards, one per venue. Each card shows connection status, account balance, and a timestamp of the last successful ping.

**What a success looks like:**
- Bybit testnet: balance in USDT (test funds)
- Alpaca paper: balance in USD paper funds
- OANDA practice: balance in base currency

**Edge — account will not authenticate:**
- System shows a typed error message: "Bybit testnet connection failed. Check BYBIT_TESTNET_API_KEY and ensure testnet mode is enabled on your API key settings page."
- The other two venues proceed independently.
- A partial desk (one or two venues authenticated) IS a valid starting point. The system marks the failed venue as "offline" and continues.
- Retry button available. The failed venue rejoins the desk the moment it authenticates.

---

## Step 3 — Unified Multi-Asset Portfolio View

**What happens:** The DataFlow bitemporal store is initialized. The Nexus API layer starts serving the unified portfolio view. The user sees positions, cash balances, and account equity across all authenticated venues in one screen.

**Architecture layer doing this:**
- L1 (Ingestion): Core SDK workflow ingests positions from each venue adapter
- L8 (Governance/Audit): PACT records the ingestion event with `valid_time` (when position is true in the world) and `transaction_time` (when we learned it)
- L7 (HITL/UX): Nexus serves the unified view

**Critical DataFlow discipline:**
- The `valid_time` / `transaction_time` columns are explicit user columns — DataFlow auto-manages `created_at`/`updated_at` separately
- All models carry `__dataflow__ = {"multi_tenant": True}` even in single-operator v1 — the schema is productize-ready
- `auto_discovery=False` is set on DataFlow when Nexus is running in the same process

**What the user sees:** A dashboard with three sections — Crypto (Bybit testnet), Equities/ETFs (Alpaca paper), FX (OANDA practice) — showing unified paper P&L in a single base currency.

**Edge — data source is down:**
- System shows last-known position state with a timestamp: "Bybit testnet data — last updated 14 minutes ago. Live feed unavailable."
- Stale data is clearly marked. The user can still navigate the rest of the flow using the last-known state.
- System retries silently every 60 seconds and updates the timestamp when it reconnects.

---

## Step 4 — First Signal / Thesis

**What happens:** The LLM Agent Desk (L3, Kaizen) reads market data from DataFlow, synthesizes a thesis for one instrument, and presents it with its reasoning visible. The classical signal engine (L2, ML) runs in parallel and produces a signal confirmation or rejection.

**How this works under the hood (visible to the user as outcomes, not code):**
- The Kaizen `BaseAgent` reads OHLCV data, order book snapshot, and recent news from the DataFlow as-of store
- The `as_of` timestamp is set to "now" — the agent cannot read rows from the future
- The agent produces a structured output including: instrument, direction (long/short/flat), time horizon, `llm_reasoning` (a paragraph the user can read), and confidence
- The classical ML engine produces an independent signal (e.g. HMM regime + momentum) and either confirms or contradicts the LLM thesis

**What the user sees:**
> **Thesis:** Long `CRYPTO::BTC-USDT-PERP@BYBIT`
> **Horizon:** Intraday (4-6 hours)
> **Reasoning:** "BTC has consolidated above the 200-period moving average on the 1H chart following a volume spike. Recent macro news (Fed hold) reduces short-term downside risk. The HMM regime detector (which I cannot override) is in 'trending' state. Classical signal confirms: momentum Z-score +1.8."
> **Signal agreement:** Classical engine CONFIRMS
> **Risk gate status:** Pending (see next step)

**Key discipline — LLM-first:** The LLM does all reasoning. The classical engine provides a signal, not a decision. There is no if-else routing here. The LLM reads the classical signal as data, not as a veto.

---

## Step 5 — Place First Paper Trade

**What happens:** The user clicks "Place paper trade." This triggers the full execution pipeline at `autonomy_level=PAPER`. The D-RT3 Pre-Trade Risk Gate runs as a hard block before the order reaches any venue.

**The D-RT3 Pre-Trade Risk Gate (binding, even in PAPER mode):**
1. **Quarter-Kelly position sizing:** size = Kelly fraction × 0.25 × account equity. If the LLM suggests a size larger than Quarter-Kelly, the gate clips it and records the clip.
2. **Leverage gate:** venue-native bracket/stop required before the order is submitted. If the venue cannot accept stops on this instrument in paper mode, the order is blocked.
3. **Stress-correlation cap:** if this position correlates > threshold with existing open positions (stress scenario), the gate reduces size or blocks outright.
4. **Per-venue capital cap:** no single venue may hold > configured % of total paper equity.

**If any gate fails:** System surfaces the specific gate that blocked, the reason in plain language, and the clipped or blocked position size. Example: "Quarter-Kelly cap applied. Your suggested size of 0.5 BTC was reduced to 0.12 BTC based on current account equity."

**The OrderIntent that flows through:**
```
instrument: CRYPTO::BTC-USDT-PERP@BYBIT
direction: LONG
autonomy_level: PAPER
llm_reasoning: <the paragraph from Step 4>
```

**Execution Router (Core SDK workflow):**
`OrderValidationNode → ExecutionRouterNode → FillProcessorNode → PositionUpdateNode → AuditLogNode`

**The CryptoAdapter submits to Bybit testnet.** The fill comes back with `raw_venue_response: dict` — the full venue payload, never discarded. This is a fund/RIA audit requirement even in paper mode.

**What the user sees:** An order confirmation card showing the clipped size, the limit/stop prices, and the order status. The reasoning trail is attached to the order.

---

## Step 6 — First Outcome and Audit Record

**What happens:** The fill settles (or times out on testnet). The system records the outcome and makes the full audit trail visible.

**What the user sees:**

**Outcome card:**
> `CRYPTO::BTC-USDT-PERP@BYBIT` — Paper Long 0.12 BTC @ 67,420 USDT
> Status: FILLED
> Entry: 67,420 | Current: 67,580 | Unrealized P&L: +$19.20 (paper)

**Audit record (visible, inspectable):**
> Order ID: `ord_2026...`
> Placed: 2026-06-25 14:32:11 UTC (valid_time)
> Recorded: 2026-06-25 14:32:11 UTC (transaction_time)
> LLM Reasoning: "BTC has consolidated above the 200-period moving average..."
> Risk gate clip: Quarter-Kelly applied (0.5 → 0.12 BTC)
> Fill: 0.12 BTC @ 67,420 (Bybit testnet)
> Raw venue response: [expandable JSON]
> PACT audit entry: immutable, append-only

The reasoning trail is stored as `llm_reasoning` on the Fill record. It cannot be edited after the fact. The raw venue payload is attached. The risk gate clip is recorded.

---

## The "Aha" Moment

**The first trust moment occurs when the user sees the audit record and can read the LLM reasoning trail next to the fill.**

Not when the system places the trade — placing a trade is something any automated system can do.

The "aha" is: "I can see *why* this decision was made, I can verify the risk gate clipped my size for the right reason, and the record is immutable. If I came back tomorrow and the trade was wrong, I could read the reasoning and understand what the system was thinking — and I could trust that the record hasn't been altered."

For Persona A (crypto degen): the aha is speed + auditability together. They expected one or the other. Getting both is the surprise.

For Persona B (systematic quant): the aha is seeing the classical signal and LLM signal in the same record, confirmed by an independent engine they can inspect.

For Persona C (swing trader): the aha is the readable reasoning paragraph. They can evaluate whether the thesis matches their own view before the next trade.

For Persona D (macro discretionary): the aha is the immutable audit trail. This is what they'd need to show an allocator.

---

## Edge Paths Summary

| Edge condition | What the system does |
|---------------|---------------------|
| C3 import-sweep fails (phantom API) | Hard stop. Surface the specific symbol. Require re-baseline before continuing. |
| Paper account will not authenticate | Mark that venue as offline. Continue with authenticated venues. Show typed error with the exact setting to check. |
| Data source is down after initial connection | Show last-known state with staleness timestamp. Retry silently. Flag stale data clearly. |
| D-RT3 gate clips position size | Show plain-language clip reason. Show original vs clipped size. Proceed with clipped size. |
| D-RT3 gate hard-blocks the order | Show which gate failed and why. Do not submit the order. Allow user to adjust parameters. |
| Bybit testnet fill is delayed | Show "pending" status with timestamp. Poll for fill. Surface fill confirmation when received. |

---

## Exit Condition

The user exits this flow with:

1. At least one paper account authenticated and connected
2. The unified portfolio view showing real-time (or last-known) positions
3. At least one LLM thesis visible with reasoning
4. At least one paper trade in the audit log with an immutable `llm_reasoning` trail
5. A clear path to come back: "Your paper desk is running. The system will continue generating theses. You'll see updates here when you return."

They want to come back tomorrow because:
- The system did something they can inspect and verify
- The audit record proves the reasoning was recorded before the outcome was known
- The risk gate showed the system has guardrails

---

## Specs Exercised

| Spec | What this flow exercises |
|------|--------------------------|
| `specs/11-kailash-architecture.md` | C3 import-sweep (Step 0); eight-layer architecture (Steps 1-6); must-build ledger |
| `specs/02-instrument-execution.md` | Adapter registry; `environment=PAPER`; D-RT3 Pre-Trade Risk Gate; OrderIntent; `raw_venue_response`; AuditLogNode |
| `specs/01-data-spine.md` | Bitemporal as-of read; `valid_time`/`transaction_time`; as-of read contract; multi-tenancy; C8 hot-store seam |

---

## Phase 2+ Steps Unlocked After This Flow

- **Live account authentication** (same adapter code, `environment=LIVE`): configuration change, not a code change
- **Multi-operator substrate activation**: single-operator v1 transitions to multi-operator config
- **Evolve loop**: GT-Score fitness function + `GeneticOptimizationStrategy` begins learning from paper outcomes
- **HITL live trading**: `autonomy_level=HITL` — system proposes, user approves in Nexus
- **Performance-drift monitor**: triggers retraining when live performance diverges from paper
- **Fund/RIA audit export**: full audit trail export via PACT governance layer

---

## Flow Gaps Surfaced

1. **Bybit testnet fill latency is variable:** Testnet response times on Bybit can be slow (>5s per fill). The flow does not currently specify a timeout or fallback for the first-run experience. A paper fill that takes 30 seconds with no progress indicator will feel broken. Must-build: testnet-aware fill polling with visible progress.

2. **No strategy warmup period for classical signal:** The HMM regime detector and momentum signals require historical data. On first run, the DataFlow store may have zero history. The flow needs a "data warmup" phase (or a seed from a public market data API) before Step 4 can produce a credible classical signal. Currently unspecified in the specs.

3. **OANDA practice account requires manual approval:** OANDA practice accounts sometimes require email verification that takes hours. The flow assumes instant availability. Need a "OANDA practice pending" state that allows the flow to continue with Bybit + Alpaca only.

4. **C3 sweep tooling is not yet a runnable script:** The spec describes the procedure; the actual verification script is a must-build. This is the first deliverable in Phase 0.
