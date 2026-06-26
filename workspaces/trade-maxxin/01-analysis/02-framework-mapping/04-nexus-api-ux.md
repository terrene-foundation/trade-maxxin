# Framework Mapping 04 — Nexus: API / UX / Multi-Channel Layer

**Date:** 2026-06-25 | **Status:** Complete | **Framework:** Kailash Nexus
**Maps:** the API surface, HITL approval channel, live websocket P&L, unified-UX-over-separated-engines,
multi-channel "discuss with the desk," and auth/sessions onto Nexus.
**Authority:** grounded in `00-scoping.md` (LOCKED D1–D4) and `01-research/04-investor-personas.md`.

---

## 0. Scope and the one rule that governs this layer

trade-maxxin needs a presentation/interaction layer that does five things at once:

1. **Serve a dashboard** — total capital, P&L, positions, risk, across crypto + FX + equities + ETFs in one view.
2. **Run the HITL approval loop** — agents PROPOSE a trade; the human APPROVES; only then does it execute (personas C/D/E/F).
3. **Push live updates** — P&L, position deltas, fills, and new agent proposals arrive in the browser without a refresh.
4. **Present ONE seamless UX over strongly-SEPARATED asset-class engines** (D2).
5. **Let the user "discuss with" the desk** across web, command line, AND as an MCP tool surface (the brief's literal "discuss with me").

The **Framework-First** directive (`CLAUDE.md` §1, `rules/framework-first.md`) is absolute here: HTTP API, REST, gateway,
middleware, login, sessions, websockets → **Nexus**. Hand-rolling FastAPI/Flask/Starlette routers, a custom websocket
server, or a bespoke JWT middleware stack for this desk is **BLOCKED**. Nexus owns *authentication* (login, sessions, JWT
middleware); PACT owns *authorization* (the autonomy ladder, RBAC-as-policy, mandate enforcement) — that split is honored
throughout this document and detailed in the PACT mapping.

> **A note on the personal-first sequencing (D1).** v1 is single-user (the founder's own capital). Nexus is still the
> right layer on day one — NOT because v1 needs multi-tenant auth, but because the *same* registration that exposes a
> workflow as an HTTP endpoint also exposes it on the CLI and as an MCP tool. The founder gets a web dashboard, a
> scriptable CLI desk, and a "talk to the desk from inside Claude/an MCP client" surface from ONE codebase. The
> multi-tenant SaaS path (D1→) and the fund investor-portal path (D4) are then config changes on top (auth plugin,
> tenant isolation), not a rewrite. This is the "platform-and-fund-grade architecture, personal-first execution" decision
> made concrete.

---

## 1. The Nexus surface in one diagram (trade-maxxin instantiation)

```
                         ┌──────────────────────────────────────────────┐
   Web dashboard  ─────▶ │                                              │
   (React/SPA)           │   API channel    CLI channel    MCP channel  │  ← register ONCE,
   CLI desk       ─────▶ │   (HTTP/REST)    (nexus run …)  (LLM tools)  │    3 surfaces
   MCP client     ─────▶ │                                              │
   (talk to desk)        │   ┌──────────────────────────────────────┐   │
                         │   │  WebSocketTransport  (live P&L/fills) │   │  ← bidirectional
   Webhooks       ─────▶ │   │  WebhookTransport    (broker/news in) │   │    real-time
   (broker fills,        │   └──────────────────────────────────────┘   │
    exchange events)     │                                              │
                         │   Session Manager (unified, cross-channel)   │
                         │   NexusAuthPlugin (JWT · RBAC · tenant · …)  │
                         │   Function middleware · subapp mounting      │
                         ├──────────────────────────────────────────────┤
                         │              Kailash Core SDK                │
                         │   Workflows · Handlers · AsyncLocalRuntime   │
                         │   Kaizen desk · DataFlow · ML · PACT under   │
                         └──────────────────────────────────────────────┘
```

Verified Nexus components used by this mapping (all read from `.claude/skills/03-nexus/`):

| Component | API | trade-maxxin use |
|---|---|---|
| Zero-config app | `Nexus()` / `Nexus(auto_discovery=False)` | the desk server; `auto_discovery=False` because DataFlow is present |
| Handler registration | `@app.handler(...)` / `app.register("name", wf.build())` | every dashboard/approval/discuss endpoint |
| Multi-channel | one registration → API + CLI + MCP | dashboard (API), scriptable desk (CLI), "discuss with desk" (MCP) |
| WebSocket transport | `WebSocketTransport` (`nexus.transports.websocket`); class handler via `@app.websocket("/path")` | live P&L, position deltas, fills, new-proposal push |
| Webhook transport | `WebhookTransport` (`nexus.transports.webhook`) | inbound broker fills / exchange events / news triggers (HMAC-verified) |
| Auth | `NexusAuthPlugin.basic_auth/.saas_app/.enterprise(...)` | personal (basic) → SaaS (tenant) → fund (enterprise) progression |
| Sessions | unified `app.create_session(...)`, `X-Session-ID` header | cross-channel "continue the conversation" + per-persona mode state |
| Function middleware | `@app.use_middleware` | request timing, per-persona context scoping, audit correlation IDs |
| Subapp mounting | `app.mount("/admin", subapp)` | isolate the fund/LP investor portal as its own mounted Nexus |
| DataFlow bridge | `app.integrate_dataflow(db)` + `@app.on_event("dataflow.*")` | turn position/fill DB writes into push events for the websocket layer |
| Scheduled tasks | `@app.scheduled("5m")` / cron | periodic mark-to-market, regime-digest push, session purge |

---

## 2. The dashboard API — workflows registered as endpoints, not hand-written routes

**The Nexus way:** the dashboard is a set of *handlers*, each registered once and exposed on all three channels. Handlers
are the recommended surface (they bypass the PythonCodeNode sandbox, derive parameters from the function signature, and
deploy to API/CLI/MCP from a single function — verified in `nexus-essential-patterns.md` and `nexus-for-fastapi-users.md`).

```python
# desk_server.py — NO FastAPI. This IS the API.
import os
from nexus import Nexus

# DataFlow is present (point-in-time market data + multi-tenancy), so auto_discovery=False is MANDATORY.
# Without it, Nexus blocks on startup (CRITICAL, nexus-dataflow-integration.md).
app = Nexus(auto_discovery=False, api_port=8000, mcp_port=3001)

# --- Portfolio overview: the seamless top-level view (D2 "seamless") ---
@app.handler("portfolio_overview", description="Total capital, P&L, risk across ALL asset classes")
async def portfolio_overview(account_id: str) -> dict:
    # The handler calls into the Core SDK / DataFlow / Kaizen layers — it is a thin
    # presentation seam, NOT where reasoning or sizing lives.
    book = await aggregate_book(account_id)          # crypto+FX+equities+ETFs, one number
    return {
        "total_equity": book.total_equity,
        "day_pnl": book.day_pnl,
        "open_risk": book.var_95,                     # whole-book risk (personas B/E/F)
        "by_engine": book.by_asset_class,             # drill-down per separated engine
    }

# --- Per-engine detail: the SEPARATED view (D2 "separation") ---
@app.handler("engine_positions", description="Positions for one asset-class engine")
async def engine_positions(account_id: str, engine: str) -> dict:
    # engine ∈ {"crypto","fx","equities","etf"} — a structural data filter, NOT agent reasoning
    # (permitted deterministic logic per agent-reasoning.md Permitted Exception #5/#6).
    return {"positions": await positions_for_engine(account_id, engine)}

# Each handler is now: POST /workflows/portfolio_overview/execute  +  `nexus run portfolio_overview …`  +  an MCP tool.
app.start()
```

What this buys, mapped to personas:

- **Persona E (ETF allocator)** gets `portfolio_overview` rendered as "portfolio value, daily change, vs S&P 500, risk
  score" — the clean top-level number (their §5.5 "extreme simplicity" need).
- **Persona B (quant)** hits the *same* handlers over the **API channel programmatically** (their §2.5 "API-first" hard
  requirement) — and additionally drives the **CLI channel** for scripted multi-strategy operations. Because registration
  is single-source, the quant's API and the allocator's dashboard never diverge.
- **Persona A (degen)** gets `engine_positions(engine="crypto")` as a crypto-only dense view — the asset-class separation
  means they never see an ETF allocation screen (§1.5 "terminal-style density," §7.1 "UX layer separation").

**Why not FastAPI here:** a hand-written FastAPI app would give the dashboard HTTP only. The quant's CLI desk and the
"discuss with me" MCP surface would then be two *more* codebases to write and keep in parity. Nexus collapses three
surfaces to one registration — this is the literal payoff of the framework choice and the reason `rules/framework-first.md`
routes this work to Nexus.

---

## 3. The HITL approval channel — agents propose, the human approves, then it executes

This is the load-bearing interaction for personas C, D, E, and F, and the concrete realization of D4's autonomy ladder
rung "human-in-the-loop approval." The mechanism is a **two-phase handler pair plus a durable proposal record**, with the
*authorization decision* delegated to PACT (Nexus carries the channel; PACT decides whether this account, at this autonomy
rung, may auto-execute or must wait for approval).

```python
# Phase 1 — an agent (Kaizen desk) PROPOSES. This writes a proposal record; it does NOT execute.
@app.handler("propose_trade", description="Agent submits a trade proposal for human review")
async def propose_trade(account_id: str, proposal: dict) -> dict:
    # proposal = {engine, instrument, side, size, thesis, classical_confirmation, risk_check}
    record = await db.express.create("TradeProposal", {
        "account_id": account_id,
        "status": "PENDING_APPROVAL",
        "payload": proposal,
        "proposed_by": proposal["agent_id"],
        "proposed_at": utcnow(),
    })
    # Emit an event so the websocket layer can PUSH "new proposal" to the browser instantly (§4).
    app.emit("proposal.created", {"account_id": account_id, "proposal_id": record["id"]})
    return {"proposal_id": record["id"], "status": "PENDING_APPROVAL"}

# Phase 2 — the human APPROVES (or rejects). Approval is what unlocks execution.
@app.handler("approve_proposal", description="Human approves or rejects a pending trade proposal")
async def approve_proposal(account_id: str, proposal_id: str, decision: str, note: str = "") -> dict:
    # `decision` ∈ {"approve","reject"} — structural, not reasoning (permitted exception).
    proposal = await db.express.read("TradeProposal", proposal_id)

    # AUTHORIZATION is PACT's job, NOT Nexus's: does this account's current autonomy rung +
    # mandate permit executing this proposal at this size on this asset class?
    verdict = await pact.evaluate(account_id, action="execute_trade", context=proposal["payload"])
    if decision == "approve" and verdict.allowed:
        await db.express.update("TradeProposal", proposal_id, {"status": "APPROVED", "approver_note": note})
        await execute_trade(proposal["payload"])     # Core SDK / execution adapter fires
        app.emit("proposal.executed", {"account_id": account_id, "proposal_id": proposal_id})
        return {"status": "EXECUTED"}
    await db.express.update("TradeProposal", proposal_id, {"status": "REJECTED", "approver_note": note})
    app.emit("proposal.rejected", {"account_id": account_id, "proposal_id": proposal_id})
    return {"status": "REJECTED"}
```

Why this shape is correct:

- **No surprise trades.** Persona C's §3.6 and §3.7 say a single unapproved trade is *permanent* churn; Persona E §5.7
  agrees. The proposal record's `PENDING_APPROVAL` → `APPROVED`/`REJECTED` lifecycle makes "AI suggested → you approved →
  you traded" the *only* path. There is no code path from `propose_trade` to execution that skips `approve_proposal`.
- **The approval channel is itself multi-channel.** Because `approve_proposal` is a Nexus handler, the human can approve
  from the **web dashboard** (button), the **CLI** (`nexus run approve_proposal --proposal-id … --decision approve`), OR
  conversationally via the **MCP "discuss" surface** ("approve the NVDA swing"). Persona C wants mobile approval; the API
  channel backs the mobile app. The quant wants to script bulk approval; the CLI channel backs that. One handler, every
  approval ergonomic.
- **Graduated autonomy is a PACT verdict, not a Nexus branch.** As an account climbs the D4 ladder (paper → HITL →
  bounded autonomy), the *only* thing that changes is `pact.evaluate(...)` returning `allowed=True` for an auto-execute
  path that bypasses the human gate within set limits. The Nexus handlers do not change. This is exactly the
  "graduation is a configuration change, not an architectural rebuild" requirement from personas §7.4 — and it keeps
  Nexus (channel) and PACT (policy) on the right sides of the auth split.
- **The proposal record is the audit seed for the fund path (D4/Persona F).** Every proposal carries proposer, thesis,
  classical confirmation, timestamp, approver, and decision — the immutable "every agent decision and trade" trail Persona
  F §6.5 requires. Nexus writes the channel-side record; PACT owns the tamper-evident governance log. They compose.

---

## 4. Live P&L / position updates — the WebSocket transport, fed by the DataFlow event bridge

Personas A and B abandon a platform on execution-lag or stale data (§1.7, §2.7). Personas C/E need fills and P&L to update
without manual refresh. This is the **WebSocketTransport** (`nexus.transports.websocket`, confirmed real in the agent
brief's transport table and `nexus-transport-architecture.md`'s custom-transport example), driven by Nexus's event system.

### 4.1 The pipeline: DB write → Nexus event → websocket push

Nexus's DataFlow event bridge (`app.integrate_dataflow(db)`, `nexus-eventbus-phase2.md`) turns every DataFlow WRITE on a
model into a Nexus event. We bridge the position/fill/proposal models, then fan those events out over the websocket.

```python
from nexus import Nexus
app = Nexus(auto_discovery=False)
app.integrate_dataflow(db)   # DataFlow write events become Nexus events

# When a fill lands in the DB, push it to every subscribed browser connection.
@app.websocket("/stream/live")
class DeskStream(MessageHandler):
    async def on_connect(self, conn):
        # Per-connection subscription state (class-based handler gives per-connection state).
        conn.state.account_id = None
        conn.state.engines = set()                  # which asset-class engines this client cares about

    async def on_message(self, conn, msg):
        # Client subscribes to its account + the engines its current persona-mode shows.
        if msg.get("action") == "subscribe":
            conn.state.account_id = msg["account_id"]
            conn.state.engines = set(msg.get("engines", ["crypto","fx","equities","etf"]))

    async def on_event(self, event: dict):
        # Fired from app.emit(...) / DataFlow bridge. Fan out ONLY to relevant, authorized connections.
        for conn in self.connections:
            if conn.state.account_id != event.get("account_id"):
                continue                            # tenant/account isolation at the push boundary
            engine = event.get("engine")
            if engine and engine not in conn.state.engines:
                continue                            # persona-scoped: degen never gets ETF deltas
            await conn.send_json(event)
```

Events that flow over this stream:

| Event | Source | Personas served |
|---|---|---|
| `position.delta` | DataFlow write on Position model → bridge | all — live book |
| `proposal.created` | `app.emit` in `propose_trade` (§3) | C/D/E/F — "new proposal awaiting you" badge |
| `proposal.executed` / `.rejected` | `app.emit` in `approve_proposal` | C/D/E/F — confirmation, no surprise |
| `fill.received` | WebhookTransport from broker (§5) → `app.emit` | A/B — sub-second fill confirmation |
| `pnl.mark` | `@app.scheduled` mark-to-market → `app.emit` | all — live P&L tick |
| `regime.changed` | Kaizen regime agent → `app.emit` | B (context), D/E (allocation) |

### 4.2 Honest gap — the event system's broadcast maturity

`nexus-event-system.md` documents a v1.0/v1.1 split: in some Nexus builds the event decorators **log** events to a bounded
history and real-time WebSocket broadcasting is the newer capability. The agent brief and `nexus-transport-architecture.md`
/ `nexus-eventbus-phase2.md`, however, describe **WebSocketTransport as a first-class transport**, class-based
`@app.websocket` handlers with `on_event`, and the `janus.Queue` EventBus bridging sync publishers to the async transport
loop — i.e. real-time push IS available in the current transport architecture.

**Disposition (per zero-tolerance Rule 3 — surface gaps, don't paper over them):** at implementation time we MUST pin the
installed `kailash-nexus` version and confirm `on_event` actually fans out over the live websocket (a Tier-2 test: open a
ws client, write a Position row, assert the client receives `position.delta` within a latency budget). If the installed
build only *logs* events, the structural fallback is SSE/polling over `app.get_events(session_id=…)` until the broadcast
path is confirmed — but the design target is push, and the transport surface supports it. This is a **verify-at-build**
item, not a redesign risk: the handler/registration code above is unchanged either way; only the fan-out wiring differs.

> Marked as inference (not asserted as fact): the *exact* installed Nexus version's broadcast behavior is unverified in
> this analysis session — I read the skill surface, not a live `pip show kailash-nexus`. The transport architecture
> supports push; the per-build wiring is the thing to confirm first at `/implement`.

---

## 5. Inbound real-time — the Webhook transport for broker fills, exchange events, and news triggers

The desk does not only push; it *receives*. Broker fill confirmations, exchange order-status callbacks, and news/event
webhooks (the LLM-sweet-spot trigger for persona C's event-driven swing) arrive as inbound HTTP. Nexus's
**WebhookTransport** (`nexus.transports.webhook`) is the receiver, and the agent brief is explicit about its security
posture, which matters enormously for a money-moving system:

- **HMAC-SHA256 signature verification** (`hmac.compare_digest`) on every inbound webhook — a forged "fill" or "news"
  event must be rejected. This is non-negotiable for an execution system.
- **SSRF prevention via DNS-pinned delivery** on the outbound side (when the desk calls back out).
- **Idempotency deduplication** — a broker re-delivering the same fill must not double-count the position. Bounded
  collections track delivery IDs.

```python
# Inbound broker fill → verified → becomes a Nexus event → fans out over the §4 websocket.
@app.webhook("/hooks/broker/fills", verify="hmac-sha256")     # signature-verified at the boundary
async def broker_fill(payload: dict) -> dict:
    if await already_processed(payload["fill_id"]):           # idempotency: no double-count
        return {"status": "duplicate-ignored"}
    await db.express.create("Fill", payload)                  # DataFlow write → bridge → position.delta
    app.emit("fill.received", {"account_id": payload["account_id"],
                               "engine": payload["engine"], "fill": payload})
    return {"status": "accepted"}
```

Why this is the Nexus way and not a raw Flask webhook receiver: the HMAC verification, SSRF-pinning, and idempotency dedup
are **built into the transport** — rolling these by hand is exactly the "custom HTTP server" pattern `rules/framework-first.md`
and `rules/security.md` (parameterized, input-validated, secret-safe) route away from. A money-moving webhook with a
hand-rolled signature check is a security incident waiting to happen; the transport gives us the verified path for free.

---

## 6. Unified UX over separated engines — how Nexus enforces D2's "separation with seamless UX"

D2 and personas §7.1 decompose "separation with seamless UX" into a precise set of requirements. Nexus is the layer where
the *seamless* half lives and where the *separation* is enforced at the presentation/session boundary (the deeper
data/risk separation is DataFlow + PACT; the LLM-context separation is Kaizen). Mapping each requirement:

| Requirement (personas §7.1) | Nexus mechanism |
|---|---|
| **Single login, single portfolio view** | One `NexusAuthPlugin` session; `portfolio_overview` handler aggregates all engines into one number. |
| **Unified position management** (whole-book risk) | `portfolio_overview` + `pnl.mark` events compute risk across the entire book regardless of engine. |
| **Consistent design language** | One API/websocket contract; the SPA renders identical charting/typography, only content density changes. |
| **Shared LLM layer with scoped context** | One MCP channel + one session; per-session "active mode" scopes which engine's context the "discuss" surface surfaces (§7). |
| **UX layer separation** (degen never sees allocator mode) | `engine_positions(engine=…)` is a structural filter; the websocket `on_event` fan-out filters by `conn.state.engines`; the *feature gating* is a per-session/persona flag set at onboarding. |
| **Information-flow separation** (memecoin narrative ≠ macro thesis journal) | per-session mode scoping + per-engine event channels; the macro thesis journal subscribes to different events than the crypto narrative feed. |

The key Nexus primitive for "seamless" is the **unified session** (`nexus-sessions.md`): a session created in the API
channel continues in the CLI and MCP channels with state preserved (`X-Session-ID`). For trade-maxxin the session carries
the user's **active persona-mode** and **risk envelope**, so:

- the dashboard, the CLI, and the "discuss with desk" MCP tool all agree on which engines are visible *right now*;
- expanding the envelope (degen unlocking, or allocator opting into a small crypto satellite per §5.4) is a session-state
  change surfaced identically on every channel — the "unlock additional modes with explicit opt-in" onboarding flow from
  §7.2 is one session update, not three separate UI states.

**Hard separation that Nexus enforces but does NOT own alone:** persona §5.8 and §7.1 require that the ETF allocator's
data and risk be *technically* isolated from the crypto/quant layers — "not just UI-level." That technical isolation is
**DataFlow multi-tenancy + PACT mandate scoping**; Nexus's contribution is (a) tenant resolution on every request
(`TenantConfig`, §8), (b) per-account/per-engine filtering at the websocket push boundary (§4.1), and (c) the mounted
**subapp** option for the fully-isolated fund/LP portal (§7). Nexus is necessary but not sufficient for the separation;
this document is honest about that boundary rather than claiming Nexus does it all.

---

## 7. Multi-channel "discuss with the desk" — web + CLI + MCP, and the mounted LP portal

The brief's literal phrase is "discuss with me … work with a team of agents." Nexus's three channels map directly:

- **Web (API channel):** the dashboard's chat panel posts to a `discuss` handler; the response streams back. Backs
  personas C/D/E who want plain-language conversation ("Should I add to my NVDA position after earnings?", §3.8; "Summarize
  3 months of central-bank communications," §4.5).
- **CLI channel:** `nexus run discuss --message "rebalance my ETF sleeve toward intl equities"` — the scriptable desk for
  the quant (B) and the power user. Same handler, no extra code.
- **MCP channel:** the desk's capabilities become **MCP tools an LLM client can call**. This is the deepest realization of
  "discuss with me": the founder (or a future Claude-side agent) talks to the desk *from inside an MCP-capable client*,
  and the desk's handlers — `portfolio_overview`, `propose_trade`, `approve_proposal`, `engine_positions` — are discoverable
  tools. The "team of agents" (Kaizen desk) and the human both reach the desk through the same MCP surface.

```python
@app.handler("discuss", description="Converse with the trading desk; routes to the Kaizen agent team")
async def discuss(account_id: str, message: str, session_id: str) -> dict:
    # NO keyword routing here (agent-reasoning.md ABSOLUTE RULE): the message goes to the Kaizen
    # desk, and the LLM team decides what the user wants. Nexus is the dumb channel; Kaizen reasons.
    session = app.session_manager.get(session_id)              # carries active persona-mode + envelope
    reply = await kaizen_desk.run(account_id=account_id, mode=session.metadata["mode"], message=message)
    return {"reply": reply.text, "proposals": reply.proposals} # proposals surface in the HITL queue (§3)
```

> **agent-reasoning compliance (critical):** the `discuss` handler MUST NOT classify the message in code
> (`if "rebalance" in message…`). That is BLOCKED by `rules/agent-reasoning.md`. The handler is a pure relay to the Kaizen
> desk; the LLM team owns ALL routing/intent/classification. Nexus carries the bytes; it does not decide.

### 7.1 The fund/LP investor portal as a mounted subapp (D4 / Persona F)

Persona F needs a *separate* investor-reporting surface: monthly/quarterly reports, a risk dashboard (VaR, drawdown from
HWM, gross/net), a communication channel — but NOT the trading terminal. Nexus's **subapp mounting** (`app.mount("/admin", subapp)`,
confirmed in the agent brief) lets the LP portal be its own Nexus instance with its own handlers and its own auth posture,
mounted under a path on the main desk:

```python
lp_portal = Nexus(auto_discovery=False)
lp_portal.register("investor_report", report_workflow.build())       # PDF/web institutional report
lp_portal.register("risk_summary", risk_summary_workflow.build())    # VaR / drawdown / exposure only
app.mount("/lp", lp_portal)                                          # GET /lp/... is the investor portal
```

This gives Persona F a structurally separated surface (their §6.4 "the risk summary, NOT the trading terminal") while
reusing the same Nexus auth/session machinery. The LP never sees the degen's perpetual-futures ladder; the mount boundary
+ a distinct auth scope is the enforcement. This is the personas' §7.4 "full institutional controls in the same underlying
system" requirement realized as a mount, not a fork.

---

## 8. Auth and sessions — the personal → SaaS → fund progression

Nexus owns authentication; the autonomy/mandate *authorization* is PACT. The auth progression maps 1:1 to D1's
personal-first-then-productize-then-fund sequence, and `NexusAuthPlugin`'s three factory methods are exactly the three
rungs (`nexus-auth-plugin.md`, `nexus-enterprise-features.md`):

| D1 stage | NexusAuthPlugin factory | What it adds | Persona served |
|---|---|---|---|
| **Personal (v1)** | `basic_auth(jwt=JWTConfig(secret=…), audit=…)` | JWT login + audit trail of every request | founder only; audit seeds the D4 trail |
| **SaaS (productize)** | `saas_app(jwt=…, rbac={…}, tenant_isolation=TenantConfig(jwt_claim="tenant_id"))` | per-tenant isolation + role permissions | one tenant per paying user; isolates A from E's data |
| **Fund (manage others)** | `enterprise(jwt=…, rbac=…, rate_limit=RateLimitConfig(backend="redis"), tenant_isolation=…, audit=AuditConfig(log_request_body=True))` | full audit body logging, Redis-distributed rate limit, SSO (JWKS) | LP mandates, one tenant per LP (Persona F) |

```python
import os
from nexus import Nexus
from nexus.auth.plugin import NexusAuthPlugin
from nexus.auth import JWTConfig, TenantConfig, RateLimitConfig, AuditConfig

# Fund-grade target (v-many). Note the EXACT param names — these are the documented gotchas:
auth = NexusAuthPlugin.enterprise(
    jwt=JWTConfig(
        secret=os.environ["JWT_SECRET"],          # `secret` NOT `secret_key`; >= 32 chars or ValueError
        exempt_paths=["/health", "/docs"],         # `exempt_paths` NOT `exclude_paths`
    ),
    rbac={"owner": ["*"], "lp": ["read:reports", "read:risk"], "viewer": ["read:risk"]},
    tenant_isolation=TenantConfig(jwt_claim="tenant_id", admin_role="super_admin"),  # singular admin_role
    rate_limit=RateLimitConfig(requests_per_minute=5000, backend="redis",
                               redis_url=os.environ["REDIS_URL"]),
    audit=AuditConfig(backend="dataflow", redact_fields=["password", "token", "api_key"]),
)
app = Nexus(auto_discovery=False)
app.add_plugin(auth)
app.start()
```

Critical correctness constraints carried from the skills (these are real, documented footguns):

1. **`JWTConfig(secret=…)` not `secret_key`; `exempt_paths` not `exclude_paths`; `TenantConfig(admin_role=…)` singular, not
   `admin_roles`.** Wrong names raise `TypeError`. (`nexus-auth-plugin.md` Common Gotchas; `CLAUDE.md` agent brief §6.)
2. **Never `from __future__ import annotations`** in any file with Nexus dependency injection — PEP 563 stringizes
   annotations and breaks Nexus's `Request`/`Depends` injection. (Agent brief §7; `nexus-auth-plugin.md`.) This is a
   project-wide constraint, not just an auth-file one.
3. **HS256 secret ≥ 32 chars**, enforced with a `ValueError`. The `JWT_SECRET` comes from `.env` (per
   `rules/env-models.md` + `rules/security.md` "no hardcoded secrets") — never a literal.
4. **RBAC requires JWT.** Configuring `rbac=` without `jwt=` raises `ValueError`.
5. **Middleware ordering is automatic:** `Audit → RateLimit → JWT → Tenant → RBAC → Handler`. Do NOT add these manually;
   the plugin installs them in the correct order. (`nexus-auth-plugin.md` Middleware Execution Order.)

**Sessions** carry the cross-channel "active persona-mode + risk envelope" state (§6), persisted in Redis for multi-replica
deployments (`session_backend="redis"`, `nexus-sessions.md`). The session is also where the HITL "who approved this" actor
is resolved for the audit trail.

**The Nexus/PACT auth split, restated for this layer:** Nexus answers *"who are you and are you logged in?"* (JWT, session,
tenant resolution). PACT answers *"are you allowed to auto-execute a $X crypto trade at autonomy rung 3 under this
mandate?"* (`pact.evaluate(...)` in §3). RBAC in the NexusAuthPlugin handles coarse surface permissions (LP can read
reports, not place trades); PACT handles the fine-grained autonomy-ladder + mandate logic. Putting mandate logic in Nexus
RBAC would be the wrong layer and would not survive the move to per-LP mandates — that is why D4's governance is
PACT-heavy, with Nexus as the authenticated channel.

---

## 9. Production deployment shape

From `nexus-production-deployment.md` + `nexus-enterprise-features.md`, the deployment posture for the desk:

```python
app = Nexus(
    api_port=int(os.getenv("PORT", "8000")),
    api_host="0.0.0.0",
    mcp_port=3001,
    auto_discovery=False,                 # ALWAYS with DataFlow
    enable_monitoring=True,               # Prometheus /metrics; CARE audit to SQLite WAL
    session_backend="redis",
    redis_url=os.getenv("REDIS_URL"),
    cors_origins=["https://desk.trade-maxxin.example"],
    cors_allow_credentials=False,
    log_format="json",
)
```

- **Ports:** 8000 (API + websocket), 3001 (MCP). Health at `/health`; metrics at `/metrics`.
- **`NEXUS_ENV=production`** auto-enables auth + rate limiting and turns off `auto_discovery`.
- **K8s:** liveness/readiness on `/health`, HPA on CPU; Redis for distributed sessions + rate-limit backend so multiple
  replicas share session and limit state.
- **Health discipline:** `app.health_check()` returns component status — wire it into the readiness probe so a replica
  with a broken DataFlow connection does not receive traffic.

---

## 10. What Nexus provides vs. the gaps (honest ledger)

### Provides cleanly (maps well)

- **One registration → API + CLI + MCP** — the "discuss with the desk" multi-channel requirement, for free.
- **HITL approval as a handler pair + proposal record** — propose/approve lifecycle with no code path skipping approval.
- **WebSocketTransport + DataFlow event bridge** — live P&L / fills / proposal push.
- **WebhookTransport with HMAC + SSRF-pinning + idempotency** — secure inbound broker/exchange/news events.
- **Unified cross-channel sessions** — carries persona-mode + envelope identically across web/CLI/MCP (the "seamless" half of D2).
- **NexusAuthPlugin three-rung progression** — basic → saas → enterprise maps 1:1 to personal → SaaS → fund (D1/D4).
- **Subapp mounting** — the isolated LP/fund investor portal (Persona F) as a mount, not a fork.
- **Function middleware** — audit correlation IDs, per-request timing, per-persona context scoping.

### Gaps / verify-at-build / not-Nexus's-job

1. **Event broadcast maturity (VERIFY FIRST).** Pin the installed `kailash-nexus` version and confirm `@app.websocket`
   `on_event` fans out in real time over the live socket (Tier-2 test: ws client + DataFlow write + assert receipt within a
   latency budget). If a given build only *logs* events, fall back to SSE/polling over `app.get_events()` until push is
   confirmed. **The handler/registration code is identical either way; only fan-out wiring differs** — low redesign risk,
   but it is the #1 thing to confirm at `/implement`. *(Marked inference: exact installed-build behavior unverified in this
   analysis session.)*
2. **Hard data/risk separation between engines is NOT Nexus's job.** Nexus does tenant resolution + push-boundary
   filtering; the *technical* isolation persona §5.8 demands ("not just UI-level") is **DataFlow multi-tenancy + PACT
   mandate scoping**. This document is explicit that Nexus is necessary-but-not-sufficient for D2 separation.
3. **Authorization (autonomy ladder + mandates) is PACT, not Nexus RBAC.** Nexus RBAC is coarse surface permissions; the
   fine-grained "may this account auto-execute at this rung under this mandate" lives in `pact.evaluate(...)`. Mis-placing
   mandate logic in Nexus RBAC would not survive the per-LP fund path — a real architectural trap this mapping avoids.
4. **The agent "discuss" surface MUST NOT route in code.** `rules/agent-reasoning.md` is ABSOLUTE: the `discuss` handler is
   a pure relay to the Kaizen desk; any `if "keyword" in message` routing is BLOCKED. Nexus carries the channel; the LLM
   team reasons. This is a discipline constraint on how the handler is written, not a Nexus limitation.
5. **Mobile excellence (personas C/E §10.5) is a client concern.** Nexus serves the API/websocket the mobile app consumes;
   the native-app quality bar (competing with Robinhood/Betterment) is downstream of this layer. Nexus makes the contract
   uniform across web and mobile; it does not build the mobile client.
6. **PDF/institutional report rendering (Persona F §6.4).** Nexus exposes the `investor_report` handler and serves the
   bytes; the actual PDF generation is a Core SDK node / library inside the workflow, not a Nexus feature. The mount +
   handler is the seam; the rendering is downstream.

### Anti-patterns explicitly avoided (Direct FastAPI/Flask BLOCKED)

| Tempting raw pattern | Why BLOCKED | Nexus way |
|---|---|---|
| Hand-written FastAPI routes for the dashboard | HTTP-only; CLI + MCP would be 2 more codebases | `@app.handler(...)` → 3 channels, 1 registration |
| Custom websocket server (`websockets`/`socket.io`) | re-implements connection mgmt, per-conn state, fan-out | `@app.websocket` class handler + event bridge |
| Raw Flask webhook receiver for broker fills | no HMAC/SSRF/idempotency → money-moving security hole | `@app.webhook(verify="hmac-sha256")` |
| Hand-rolled JWT middleware stack | wrong middleware order, secret-length bugs, RBAC drift | `NexusAuthPlugin.enterprise(...)` (auto-ordered) |
| `if "rebalance" in message` intent routing in `discuss` | violates `rules/agent-reasoning.md` ABSOLUTE RULE | relay to Kaizen desk; LLM reasons |
| A second app for the LP portal | divergent auth/session machinery | `app.mount("/lp", lp_portal)` |

---

## 11. Cross-references

- **Scoping authority:** `00-scoping.md` (D1 personal-first-then-fund; D2 separation+seamless; D4 autonomy ladder).
- **Personas:** `01-research/04-investor-personas.md` (§7.1 separation-with-seamless decomposition; §7.4 trust gradient;
  §6 Persona F portal; §3.6/3.7 no-surprise-trades).
- **PACT mapping** (sibling, to be written): owns the autonomy ladder + mandate evaluation that §3/§8 delegate to
  `pact.evaluate(...)`; owns the immutable audit trail the proposal record seeds.
- **DataFlow mapping** (sibling): owns point-in-time market data + the multi-tenant isolation §6/§10-gap-2 require; the
  event bridge in §4 rides DataFlow writes.
- **Kaizen mapping** (`01-kaizen-agent-desk.md`): owns the agent team the `discuss` handler (§7) and `propose_trade` (§3)
  relay to — all reasoning lives there, none in Nexus handlers.
- **Rules honored:** `framework-first.md` (Nexus owns API/UX, FastAPI BLOCKED); `agent-reasoning.md` (no code routing in
  `discuss`); `security.md` (HMAC webhooks, `.env` secrets, no hardcoded keys); `env-models.md` (`JWT_SECRET` from env);
  `evidence-first-claims.md` (event-broadcast maturity marked as verify-at-build inference, not asserted).
```