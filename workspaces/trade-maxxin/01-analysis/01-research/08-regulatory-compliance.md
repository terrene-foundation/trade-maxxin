# Research: Regulatory Compliance — The Graduated Path from Own Capital to Fund Management

**Domain:** Regulatory compliance, licensing, audit architecture, and governance
**Audience:** trade-maxxin (multi-asset, multi-horizon AI trading desk)
**Locked vision anchor:** D4 — own capital first, architected for fund/RIA path; PACT-governed autonomy ladder
**Date:** 2026-06-25

---

## Executive Summary

The single most important compliance insight for trade-maxxin: **the regulatory surface today (one founder, own capital) is minimal — but the architecture must be built as if the fund already exists.** Every shortcut taken in audit trail design, data segregation, or governance structure will cost 10× to retrofit when the first external investor arrives or when the autonomy ladder reaches bounded live trading. This document maps the full regulatory landscape across the graduated path, identifies what must be architected now vs. what can be deferred to later rungs, and connects every obligation to the Kailash PACT layer.

---

## 1. The Regulatory Ladder — Four Distinct Surfaces

The graduated path creates four distinct regulatory profiles, each with meaningfully different obligations:

| Rung | Capital | AUM | Regulatory surface |
|------|---------|-----|--------------------|
| **A** | Own capital only, personal account | <$100M | Near-zero (US); SFO exemption (SG) |
| **B** | Own capital, entity structure (LLC/Ltd) | <$100M | Minimal — no investor registration needed |
| **C** | External investors, private fund | <$150M US / <S$250M SG | ERA (US) or ex-RFMC CMS (SG); full AML/KYC; Form PF |
| **D** | Registered adviser / licensed fund manager | Any | Full RIA (US) / CMS-LFMC (SG); investor-grade reporting |

The design principle: **architect for Rung D, execute at Rung A.** The cost of a properly architected system at Rung A is marginal. The cost of retrofitting Rung A architecture to meet Rung D requirements is catastrophic.

---

## 2. US Regulatory Framework

### 2.1 Investment Adviser Act — The Primary Vehicle

**Own capital / proprietary trading (Rung A/B):** A person trading only their own capital for their own account is NOT an investment adviser under the Advisers Act. No SEC registration required. This is the single most important fact for the personal-alpha phase.

**The trigger:** The moment trade-maxxin accepts capital from even one external investor, or exercises discretion over another person's assets, it becomes an investment adviser subject to registration or exemption.

**Exempt Reporting Adviser (ERA) — the private fund on-ramp:**
- Applies when advising only private funds (hedge fund structure) with total US AUM under $150M
- Must file Form ADV with the SEC (less comprehensive than full RIA) within 60 days of crossing $25M AUM
- At $25M+ AUM: must notice-file with SEC alongside state registration
- At $150M+ US AUM: must register as full SEC-registered RIA within 90 days of annual update
- ERAs are subject to anti-fraud provisions and must maintain certain books and records — but with far less burden than registered advisers

**Full RIA Registration:**
- Required at $100M+ regulatory AUM (for non-private-fund advisers) or $150M+ AUM in private funds
- Must file Form ADV Parts 1, 2A, 2B
- Subject to SEC examination — AI/algorithmic trading is an explicitly stated 2026 examination priority
- Must adopt written compliance policies and procedures (Rule 206(4)-7)
- Fiduciary duty to clients — every trade decision must be in clients' best interests

### 2.2 CFTC / NFA — The Derivatives Overlay

**Why this matters:** trade-maxxin trades FX and crypto futures. These are CFTC-regulated instruments. This creates a parallel regulatory track entirely separate from the Advisers Act.

**Commodity Pool Operator (CPO):**
- Required when managing a "pool" (fund structure) that trades commodity interests (futures, FX contracts, swaps, crypto derivatives)
- Must register with CFTC and become NFA member
- Key exemption: CFTC Regulation 4.13(a)(1) — trading for own account only, no pool = no CPO registration required
- Key exemption: CFTC Regulation 4.13(a)(3) — private pool with no more than 15 investors, no public solicitation, and either (i) all investors are "qualified eligible persons" or (ii) notional value of commodity interest positions does not exceed 5% of liquidation value of portfolio (the "de minimis" test)

**Commodity Trading Adviser (CTA):**
- Required when advising others (not pooled) on trading commodity interests for compensation
- Own-capital trading: exempt
- Advisory exemption: fewer than 15 persons advised in 12 months AND not holding out as a CTA

**NFA Interpretive Notice on AI/Algorithmic Systems (2024):**
- Periodic review of automated trading systems required
- Real-time alerts for operational or execution anomalies
- Designated supervisory contact responsible for oversight
- Testing and documentation mandatory before deployment
- CFTC December 2024 advisory: black-box models that cannot be audited violate transparency expectations — explainability is a regulatory expectation, not just best practice

**Forex-specific:** Retail FX trading with US-regulated entities requires the counterparty to be a registered FCM or RFED. Trading through a non-US broker for own account has no registration requirement, but managing pools trading FX requires CPO registration.

**CLARITY Act (2025-2026):** The House passed the Digital Asset Market Clarity Act in July 2025; Senate Banking Committee approved it in May 2026. Key implications:
- Establishes CFTC as primary regulator for "digital commodities" (BTC, ETH and other sufficiently decentralized assets)
- Digital commodity exchanges must register with CFTC
- Creates a "mature blockchain" test for SEC-to-CFTC jurisdiction shift
- A treasury company holding crypto may constitute a commodity pool — potential CPO registration for simple BTC holders if this passes
- Status as of June 2026: awaiting full Senate vote; three unresolved fights (stablecoin yield, DeFi oversight, ethics provision)

### 2.3 AML/KYC — FinCEN Overlay

**Current state for own-capital traders:** No AML program required. FinCEN's new investment adviser AML rule (finalized, originally effective January 1, 2026) was formally delayed by FinCEN/Treasury on July 21, 2025 to **January 1, 2028.**

**Who is covered when the rule takes effect:**
- SEC-registered RIAs and ERAs
- **Exempt:** Family offices, mid-size advisers, pension consultants, advisers managing only sub-advised funds

**Core requirements when applicable:**
- Risk-based AML/CFT program (board-approved)
- AML Officer designation (internal, not external)
- Customer Due Diligence (CDD): risk profiles for each investor, source of funds, PEP status
- Suspicious Activity Reports (SARs): transactions ≥$5,000 within 30 days
- Currency Transaction Reports (CTRs): cash transactions >$10,000
- Annual independent testing

**Architecture implication:** Even though the rule is delayed to 2028, the data model for KYC should be built now. When investor onboarding begins, the data must be there from day one.

### 2.4 SEC Examination Priorities for AI/Algorithmic Trading (2025-2026)

The SEC's 2026 Examination Priorities (released November 17, 2025) made AI a primary focus. Examiners specifically look for:

1. **AI inventory**: Does the firm know every AI tool in use, including those of affiliates and vendors?
2. **Pre-deployment evaluation**: How are AI tools assessed before being used in production?
3. **Output monitoring**: How are AI-generated recommendations or decisions monitored in real-time?
4. **Human oversight documentation**: Is there a written record of where humans are in the loop?
5. **Written information security programs**: Do they address AI-specific risks?
6. **Audit trail completeness**: Immutable, detailed logs of all trading decisions — must be available for inspection
7. **Vendor due diligence**: For third-party AI systems, the firm retains liability — cannot delegate responsibility to the vendor
8. **AI governance policies**: Written policies covering audit trails, data privacy, vendor risk

**Regulation S-P deadline:** Smaller RIAs (<$1.5B AUM) must comply with updated Regulation S-P by June 3, 2026, including vendor due diligence, breach notification, and recordkeeping for any AI vendor touching client data.

**Large-firm AI deadline:** Firms with AUM ≥$1.5B had a December 3, 2025 deadline for AI governance compliance.

**FINRA 2026 Oversight Report:** AI, cybersecurity, and compliance risks are the top three priorities. FINRA's technologically neutral rules apply to AI systems the same way they apply to any other technology — meaning existing supervision, suitability, and documentation rules all apply to AI-generated outputs.

### 2.5 Key US Reporting Forms (Fund Path)

| Form | Trigger | Frequency | Content |
|------|---------|-----------|---------|
| Form ADV (Parts 1, 2A, 2B) | RIA registration | Annual + material changes | Adviser background, conflicts, strategies |
| Form PF | Hedge fund adviser with ≥$1.5B AUM | Quarterly (within 60 days of quarter-end) | Fund exposures, leverage, liquidity |
| Form 13F | ≥$100M in 13(f) securities | Quarterly | Long equity holdings |
| Form 13H | Large trader threshold | Annual + quarterly amendments | Trading volumes in NMS securities |
| Schedule 13G/13D | ≥5% of a company's securities | Within 10 days of threshold crossing | Ownership disclosure |

---

## 3. Singapore / MAS Regulatory Framework

Terrene Foundation is Singapore-incorporated. This makes the MAS framework the primary home jurisdiction and potentially the most relevant licensing path for the fund phase.

### 3.1 License Types — The Post-RFMC Landscape

**Critical 2024 update:** The RFMC (Registered Fund Management Company) regime was **formally repealed on 1 August 2024.** MAS stopped accepting new RFMC applications from **1 January 2024.** The post-RFMC landscape has four pathways:

**Exempt Fund Manager (EFM) — Single Family Office:**
- No CMS license required when managing only one family's assets
- No AUM limit, no investor limit — but must be a genuine single-family structure
- Separate 13O/13U tax incentive applications available (S$20M / S$50M minimum AUM, updated January 2025)
- **Trading own capital as an individual or through a company that manages only own/family assets falls into this category — no license required**
- Crypto trading (DPTs) and leveraged FX would still require separate Payment Services Act considerations (see 3.3)

**CMS Licence — Fund Management (Full):**
- Successor to the RFMC for managers seeking to manage external capital
- No AUM cap, can serve all investor categories including retail
- Minimum base capital: S$1,000,000
- Minimum 2 full-time Singapore-based individuals for fund management activity (3 for retail access)
- CEO must have relevant experience (10 years for retail)
- Timeline: 6-12 months for approval
- The only path for managing external investor capital as of August 2024

**Venture Capital Manager Exemption:**
- No AUM limit, no capital requirement
- Restricted to equity in early-stage private companies — explicitly excludes listed securities, derivatives, FX, crypto
- Not relevant for trade-maxxin's multi-asset strategy

**VCC Structure (Variable Capital Company):**
- Singapore's equivalent of a Cayman or BVI fund structure
- Must be managed by a licensed/registered fund manager (CMS licence holder)
- Offers tax efficiency and structural flexibility for the fund path
- Eligible for 13O/13U tax incentives

### 3.2 The MAS Regulatory Transition for trade-maxxin

**Phase 1 (now — own capital):** Singapore individual or company trading own capital in any asset class (equities, ETFs, FX, crypto) does not require a fund management license. No regulatory obligation beyond standard tax compliance and, for crypto, PSA compliance.

**Phase 2 (first external investor):** Must obtain CMS licence for fund management (the RFMC path is closed). This is a 6-12 month process requiring significant preparation. The architecture must anticipate this transition.

**Phase 3 (fund scale):** CMS-licensed LFMC (Licensed Fund Management Company) — full regulatory regime, MAS examination, comprehensive investor reporting.

### 3.3 MAS Digital Assets / Crypto Regulation

Singapore's crypto framework is governed by the **Payment Services Act 2019 (PSA)**, significantly amended in 2021 and with phases taking effect through 2027.

**Digital Payment Token (DPT) Service Providers:**
- Entities providing DPT services (exchange, transfer, custody) must be licensed under the PSA
- Individual traders and fund managers accessing licensed DPT exchanges are NOT themselves DPT service providers
- **Key distinction:** Using a licensed crypto exchange to trade ≠ being a DPT service provider
- MAS clarified in June 2025 that all Singapore-incorporated digital token service providers serving only overseas clients must either obtain a Part 9 licence or cease operations (effective 30 June 2025)

**PSA Amendment Phases (post-2025):**
- Phase 1 (July 2026): Capital adequacy and governance requirements take effect
- Phase 2 (January 2027): Full operational compliance required

**2025 Retail Investor Protections (applicable to licensed platforms, not to trade-maxxin directly):**
- Customer asset segregation mandatory from June 2025
- Mandatory Risk Awareness Quiz before retail clients can trade on licensed platforms
- These apply to platforms, not to sophisticated managers trading their own capital through those platforms

**AML/CFT under MAS:** MAS maintains strict AML/CFT requirements regardless of licensing status. All entities (including unlicensed own-capital traders) must comply with MAS Notice SFA 04-N02 / Notice PSN01 for AML/CFT purposes when interacting with regulated financial institutions.

### 3.4 13O/13U Tax Incentives (Fund Path)

For the fund path, Singapore's tax incentive schemes are highly relevant:

| Scheme | AUM minimum | Annual local expenditure | Local professionals | Tax benefit |
|--------|-------------|-------------------------|---------------------|-------------|
| 13O (Enhanced Tier) | S$20M | S$200,000 | 2 minimum | Exemption on specified income |
| 13U (Ultra-Enhanced) | S$50M | S$500,000 | 3 minimum | Exemption on specified income |

Updated January 2025. These require CMS licence or EFM status and substantial Singapore economic substance.

---

## 4. EU / MiCA Regulatory Framework

MiCA (Markets in Crypto-Assets Regulation) is fully applicable across all EU member states from December 2024. If trade-maxxin deploys capital via EU-based venues or accepts EU investors, MiCA creates compliance obligations.

### 4.1 MiCA Core Requirements for CASPs

**Authorization:** Crypto-Asset Service Providers (CASPs) must be authorized by a national competent authority (NCA). Once authorized, can passport services across the entire EU.

**Capital Thresholds:**
- €50,000 minimum for advice or order execution services
- €125,000 for crypto-asset exchanges and multi-service providers
- Higher thresholds for custody and larger-scale operations

**Operational Compliance:**
- Segregation of client assets from company funds
- AML/KYC per AMLD/Travel Rule — sender and receiver information required for every crypto transfer
- Data retention and record-keeping obligations
- Conflict of interest policies
- Order book record keeping in standardized format (ESMA guidelines)

**Key deadline:** EU-wide transitional period ends **July 1, 2026.** Entities not yet authorized by that date cannot rely on transitional arrangements. National transitional windows varied (Netherlands: July 2025, Italy: December 2025, others: July 2026).

**Staff competence (January 2026):** ESMA published guidelines requiring CASPs to assess knowledge and competence of staff advising on or providing information about crypto-assets.

**Enforcement:** Penalties up to €5 million. BaFin (Germany), AMF (France), AFM (Netherlands) actively conducting supervisory reviews.

### 4.2 MiCA Relevance to trade-maxxin

**Not a CASP:** trade-maxxin as structured (using regulated exchanges, not providing services to others) is NOT itself a CASP and does not need MiCA authorization. The exchanges it uses (e.g., Binance EU, Kraken EU) are the CASPs that must be MiCA-authorized.

**EU investor path:** If trade-maxxin ever accepts EU-domiciled investors, the fund structure and marketing would trigger AIFMD (Alternative Investment Fund Managers Directive) requirements — a separate, significant compliance layer. AIFMD requires authorization as an AIFM (Alternative Investment Fund Manager) for funds marketed in the EU above €100M AUM.

**Practical implication:** Use only MiCA-authorized exchanges for EU crypto trading. Verify authorization status of all crypto venue counterparties.

---

## 5. What Must Be Architected Now — The Non-Negotiables

This section identifies the compliance infrastructure that must exist from day one, even before the first external investor or fund registration. These are not optional deferments — they are architectural requirements that become structurally impossible to retrofit later.

### 5.1 Immutable Audit Trail of Every Agent Decision and Trade

**Regulatory basis:** SEC (AI governance, audit trail requirements), CFTC (Regulation 166.3 supervisory requirement, December 2024 advisory on explainability), MAS (MAS Notice SFA 04-N02 general record-keeping). All three regulators in all three jurisdictions have converged on the same requirement: every AI-assisted or autonomous trading decision must leave an immutable, auditable record.

**What "immutable" means in practice:**
- Cryptographically secured, append-only ledger
- Entries hashed and chained to ensure tamper-evidence
- Not deletable by application-layer operations
- Retention: 3-6 years under SEC rules; 5 years under MAS; 5 years under CFTC

**What must be logged for every trade decision:**
1. The triggering input (market data state, news event, signal values, strategy context)
2. The agent's reasoning (hypotheses generated, thesis statement, confidence assessment)
3. The classical signal values at decision time (momentum, mean-reversion score, risk metrics)
4. The proposed action (instrument, direction, size, target price/conditions)
5. The human approval event (or bounded-autonomy authorization and its parameters)
6. The execution confirmation (order ID, fill price, timestamp, venue)
7. Post-trade attribution (P&L attribution, risk contribution, strategy tag)
8. Any override or modification and the rationale

**Architecture connection:** This maps directly to PACT's audit logging capabilities. Every node in a Kailash workflow that produces a trading decision must emit a PACT audit event. The coordination log concept from PACT (append-only JSONL, signed records) is the correct primitive. DataFlow provides the point-in-time data layer ensuring backtestable replay of any decision.

### 5.2 Point-in-Time Data Integrity

**Regulatory basis:** SEC examination question "could you reconstruct why you made this trade?" requires point-in-time data. This is also the foundation of leakage-free backtesting (research file 05).

**What this means:** Every piece of information that was available to any agent at decision time must be stored with a timestamp and made available for replay. No look-ahead contamination. No data mutation after the fact.

**Architecture connection:** DataFlow's point-in-time market data architecture is built for this. Every market data subscription, every news feed ingestion, every alternative data import must be timestamped at ingestion and stored in DataFlow's immutable history. This is NOT just for backtesting — it is the evidentiary record for every trade.

### 5.3 Strategy and Position Segregation by Regulatory Bucket

Even before managing external capital, the data model must support multi-tenancy and regulatory segregation. Why:
- Different strategies may have different regulatory treatment (own capital vs. managed accounts)
- Some strategies may be in regulatory-sensitive instruments (futures, options, leveraged FX) requiring separate tracking
- Fund path requires immediate ability to segregate investor positions and P&L attribution

**Architecture connection:** DataFlow's multi-tenancy model must tag every position, trade, and P&L calculation with:
- Account/entity identifier
- Strategy identifier
- Asset class regulatory bucket (securities / commodity interests / FX / digital assets)
- Autonomy level at execution time (human-approved / bounded-autonomous)

### 5.4 Surveillance Hooks — Market Manipulation Detection

**Regulatory basis:** SEC and CFTC both focus on algorithmic trading producing market manipulation patterns. The CFTC AI Fraud and Market Manipulation Task Force (active 2024-2026) has warned that AI systems without clear supervision risk exacerbating market fragility. Common patterns under surveillance scrutiny:
- Spoofing (placing orders with intent to cancel)
- Layering (multiple orders creating false depth)
- Momentum ignition (trading to trigger algorithmic reactions)
- Wash trading (trading with oneself)
- Marking the close (trading at end of day to influence settlement prices)

**What must be built:** Pre-trade surveillance checks that validate each order against these patterns BEFORE submission. Post-trade surveillance that runs daily/weekly pattern detection across the portfolio. These are not just good practices — they are the defensive evidence against regulatory action.

**Architecture connection:** ML layer running classical pattern detection on every order. Kaizen agents monitoring for anomalous trading behavior. PACT logging every surveillance check result alongside the trade. Nexus providing the HITL channel for surveillance escalations.

### 5.5 Human-in-the-Loop Approval Architecture

**Regulatory basis:** The graduated autonomy ladder (D4) requires documented evidence of human oversight at each stage. The SEC's 2026 examination priorities specifically ask for documentation of human oversight of AI systems. The CFTC advisory requires designated supervisory contacts for automated systems.

**What must be built:**
- Every stage of the autonomy ladder (paper → HITL → bounded autonomous) must be a distinct, documented mode
- The transition between modes must require explicit human authorization (logged as a PACT governance event)
- Bounded-autonomy parameters (position limits, drawdown limits, instrument restrictions) must be configurable, versioned, and logged
- Human approvals must be timestamped and attributed to the approver's identity

**Architecture connection:** PACT's autonomy ladder is the direct implementation. Nexus provides the approval channel (API + UI + "discuss with me" interface). Every approval is a PACT signed event in the audit trail.

---

## 6. The Fund Path — Compliance Infrastructure That Must Scale

### 6.1 Investor-Grade Reporting

When the first external investor arrives, reporting must be investor-grade from day one. There is no "good enough for now" acceptable to a sophisticated investor.

**Required reporting stack:**
- **NAV calculation:** Daily or weekly verified Net Asset Value with methodology documented
- **Performance attribution:** Returns decomposed by strategy, asset class, horizon, and manager (LLM layer vs. classical layer)
- **Risk reporting:** VaR, max drawdown, Sharpe/Sortino by strategy and portfolio-wide, gross/net exposure
- **Position transparency:** Investor-level holdings, concentration limits, sector/geography exposure
- **Fee calculations:** Management fee and performance fee calculations with audit trail
- **Tax reporting:** K-1 (US fund) or equivalent

**Architecture implication:** DataFlow must store all position and transaction data in a format that enables these reports to be generated on demand for any historical period. The audit trail from 5.1 doubles as the source data for performance attribution.

### 6.2 KYC/AML Data Architecture

**When needed:** At the moment of accepting the first external investor — not when the FinCEN rule takes effect.

**What must be collected and stored:**
- Investor identity verification (passport, corporate documents)
- Source of funds documentation
- PEP (Politically Exposed Person) screening results
- Sanctions screening results (OFAC, UN, EU)
- Beneficial ownership information (for entity investors)
- Risk classification (low/medium/high AML risk)
- Ongoing monitoring records (annual re-verification, transaction monitoring)

**Architecture connection:** DataFlow stores investor KYC data with versioning (each re-verification creates a new record, historical states preserved). PACT governs who can access KYC data and logs every access. Nexus provides the investor onboarding interface.

### 6.3 Custody and Asset Protection Architecture

**Regulatory context:** MiCA, SEC, and MAS all require segregation of investor assets from manager assets. This is not just legal structure — it is technical architecture.

**Requirements:**
- Clear separation at the account level between investor assets and manager capital
- Investor assets must be held in custody at a regulated custodian (not co-mingled with manager assets)
- Reconciliation process: daily comparison of custodian records vs. internal DataFlow records
- Discrepancy detection and escalation process

**Architecture connection:** DataFlow must maintain a ledger of "authorized positions" that is reconciled daily against custodian statements. PACT logs every reconciliation run and any discrepancies found.

### 6.4 Regulatory Reporting Automation

The fund path creates ongoing reporting obligations that cannot be handled manually at scale:

| Obligation | Trigger | Build-now vs defer |
|-----------|---------|-------------------|
| Form PF filing | ≥$1.5B hedge fund AUM | Defer — but data model must support it |
| Form 13F filing | ≥$100M in 13(f) securities | Defer — but daily position data must be captured |
| Form 13H (Large Trader) | ≥2M shares or $20M single day | Build now — trade data must be aggregated |
| SAR filing | Suspicious transaction ≥$5,000 | Build hook now — manual filing acceptable initially |
| MAS fund reporting | CMS licence | Defer — but NAV and position data must support it |

---

## 7. Jurisdiction-Specific Compliance Matrix

### 7.1 US — Own Capital Phase (Current)

| Obligation | Status | Action |
|-----------|--------|--------|
| Investment Adviser registration | NOT required (own capital) | None |
| CPO/CTA registration | NOT required (own account futures/FX) | Monitor CLARITY Act |
| FINRA broker-dealer | NOT required | None |
| AML program | NOT required (FinCEN rule delayed to 2028) | Architect data model now |
| Form 13H large trader | Required if thresholds hit | Monitor trade volumes |
| Tax reporting | Required | Standard |
| Wash sale rules (US equities) | Required | Build detection |

### 7.2 Singapore — Own Capital Phase (Current)

| Obligation | Status | Action |
|-----------|--------|--------|
| CMS fund management licence | NOT required (own capital) | None |
| DPT Service Provider licence | NOT required (trading through licensed exchanges) | Verify exchange licences |
| AML/CFT compliance | Required (MAS Notice SFA 04-N02) | Standard financial services compliance |
| 13O/13U tax incentive | Optional but valuable | Consider if S$20M+ AUM |
| PSA compliance | Required for DPT activity | Use licensed exchanges only |

### 7.3 EU — Current (No EU Presence or EU Investors)

| Obligation | Status | Action |
|-----------|--------|--------|
| MiCA authorization | NOT required (not providing crypto services) | Verify exchange MiCA status |
| AIFMD authorization | NOT required (no EU investors) | None |
| GDPR | Required if any EU person's data processed | Data residency architecture |

---

## 8. Compliance-as-Data — The Architectural Philosophy

The key insight for trade-maxxin is that compliance should not be a separate system bolted onto the trading platform. It should be a first-class data layer — **compliance-as-data** — where regulatory state is queryable, auditable, and automatically maintained alongside trading data.

This philosophy has five principles:

**1. Every decision is a first-class data record.** Not a log file, not an event stream that gets discarded — a persistent, queryable record stored in DataFlow with the same care as a trade or position. "Why did the system buy 100 shares of AAPL at 2:14pm on March 15?" should be answerable in seconds from the data layer.

**2. Compliance state is derived from the same data as operations.** Position limits are checked against real-time DataFlow position data. KYC status is a field in the investor record. Autonomy level is a configuration in PACT queried at every decision node. There is no "compliance copy" of the data — there is one truth.

**3. Regulatory transitions are version-controlled.** When the autonomy ladder advances (paper → live), when an investor is onboarded, when a regulatory rule changes — these are events logged in PACT with full audit trail. The system can answer "what was the regulatory state of this portfolio at any point in time?"

**4. Surveillance is embedded in execution, not post-trade.** Pre-trade compliance checks (position limits, instrument restrictions, blacklist screening) run as Kailash workflow nodes in the execution path. They cannot be bypassed. Their results are logged. A blocked trade generates a PACT compliance event.

**5. Reports are generated from the source data, never manually assembled.** Investor reports, regulatory filings, performance attribution — all generated programmatically from DataFlow. Manual spreadsheet assembly is not a compliance-grade process.

---

## 9. Mapping to Kailash PACT

PACT (Policy, Audit, Compliance, and Trust) is the Kailash framework purpose-built for this problem. Key PACT capabilities and their compliance use cases:

| PACT Capability | Compliance Use Case |
|----------------|---------------------|
| **Audit logging** | Immutable trade decision audit trail (5.1); every agent action logged with signed provenance |
| **Policy enforcement** | Pre-trade compliance checks; position limits; autonomy-level enforcement; instrument restrictions |
| **Autonomy ladder** | Graduated autonomy from paper to bounded-live; each rung requires explicit authorization |
| **RBAC (Role-Based Access Control)** | Who can approve trades; who can access investor KYC data; who can modify risk limits |
| **Governance events** | Authorization to advance autonomy rung; investor onboarding approval; strategy approval |
| **D/T/R addressing** | Decision/Trust/Responsibility tracking — who is responsible for each agent action |
| **Envelope management** | Bounded-autonomy parameters (max position, max drawdown, permitted instruments) — versioned and auditable |
| **Report generation** | Compliance reports derived from audit log; regulatory filing data preparation |

**Key PACT workflow integration points:**

```
Signal generated by ML layer
  → PACT policy check: is this strategy authorized at current autonomy level?
  → PACT compliance check: does proposed position breach size limits?
  → PACT surveillance check: does order pattern match any flagged manipulation signatures?
  → Human approval node (if HITL mode) OR bounded-autonomy authorization check
  → PACT audit event: decision logged with all context
  → Execution
  → PACT audit event: execution confirmed with fill details
  → Post-trade PACT event: P&L attribution, risk contribution logged
```

---

## 10. Data Retention Architecture

Regulatory minimum retention requirements across jurisdictions:

| Jurisdiction | Regulation | Minimum retention | Category |
|-------------|-----------|-------------------|---------|
| US (SEC) | Advisers Act Rule 204-2 | 5 years (most records) | Trade confirmations, communications, financial records |
| US (CFTC) | 17 CFR Part 1.31 | 5 years | All CFTC-required records |
| US (SEC) | Rule 17a-4 (broker-dealer) | 3-6 years (varies) | Order records, communications |
| Singapore (MAS) | SFA / FAA | 5 years | Trade records, communications, financial records |
| EU (MiCA) | MiCA Article 75 | 5 years | All CASP records |
| EU (GDPR) | Varies by purpose | Duration of processing + limitation period | Personal data |

**Architecture implication:** DataFlow must support a 7-year retention window as a safe harbor (5 years + buffer for disputes). Archived data must be queryable, not just stored. Deletion must be controlled and logged (GDPR right-to-erasure must be balanced against financial record retention obligations — GDPR has a carve-out for legal and regulatory obligations).

---

## 11. Trade Surveillance — Technical Architecture

The regulatory expectation for trade surveillance in 2025-2026 has shifted from "rules-based flags" to "AI-augmented pattern detection." The CFTC AI Fraud and Market Manipulation Task Force and SEC examiners both expect modern surveillance capability.

**Detection targets:**
- **Spoofing/layering:** Order placement patterns that create false depth and are then cancelled
- **Momentum ignition:** Trading that appears designed to trigger algorithmic followers
- **Wash trading:** Round-trip trades that generate volume without genuine economic risk transfer
- **Marking the close:** Concentrated trading in final minutes to influence settlement/closing prices
- **Front-running patterns:** Trading ahead of large client orders (relevant when managing external capital)
- **Insider trading patterns:** Anomalous position-taking before material non-public information events

**Architecture:** ML layer (Kailash ML) running classical pattern detection algorithms. Surveillance results stored in DataFlow alongside trade data. Alerts escalated through Nexus to human review. PACT logs every surveillance run, every alert generated, every human disposition of an alert. This audit trail of surveillance activity is itself a regulatory deliverable.

---

## 12. Open Risks and Regulatory Uncertainties

**High-certainty current risks:**

1. **CFTC oversight of AI:** CFTC has stated that existing Regulation 166.3 (supervisory requirement) applies to AI systems. Any autonomous trading system must have documented supervisory procedures and a designated supervisor. This applies to own-account trading once the system is autonomous.

2. **MAS DPT compliance for crypto trading venues:** If using Singapore-based or Singapore-serving exchanges for crypto, verify each exchange holds a valid PSA DPT licence. Using an unlicensed exchange creates regulatory exposure for the platform (not the trader directly, but creates AML/CFT risk).

3. **CFTC/SEC jurisdictional grey area for crypto:** Until CLARITY Act passes (if it passes), BTC and ETH spot trading occupies an uncertain jurisdiction (SEC claims crypto is securities, CFTC claims commodities, neither has full authority). The safest architecture treats crypto as a commodity interest for CFTC purposes.

**Evolving / uncertain risks:**

4. **CLARITY Act passage:** If passed and signed, substantially changes the crypto regulatory landscape. BTC/ETH definitively become CFTC-regulated commodities. A treasury company holding crypto may require CPO registration — potentially affecting the entity structure. Monitoring required.

5. **SEC AI rulemaking:** SEC has examination priorities but no finalized AI-specific rules for investment advisers (as of June 2026). The regulatory direction is clear (explainability, audit trails, human oversight) but the specific rule text has not been finalized. Build to the spirit of the examination priorities, not just the current letter.

6. **FinCEN AML rule for investment advisers:** Delayed to 2028, but could be reinstated earlier, modified, or expanded. The data architecture for KYC should be built to 2028 compliance standards in the design phase even if not yet required.

7. **Singapore CMS licensing timeline:** The 6-12 month CMS licensing process means that when the decision is made to accept external investors, the regulatory lead time is substantial. The architecture should be prepared so that no technical work is on the critical path for the licence application.

8. **EU AIFMD exposure:** If any EU-domiciled person invests, AIFMD may apply. AIFMD has a "reverse solicitation" exemption (EU investors proactively approaching a non-EU manager) but regulators have been narrowing this exemption. Do not market to EU investors without AIFMD analysis.

---

## 13. Key Decisions for Architecture

The following are architecture decisions that must be made in the design phase (not deferred) because they are structurally load-bearing:

**Decision 1: Primary jurisdiction for the fund entity.**
Singapore (VCC under CMS licence) vs. Cayman Islands (classic offshore hedge fund) vs. Delaware LLC. Each has different regulatory, tax, and investor implications. Singapore VCC is the recommended path given Terrene Foundation's Singapore domicile — it allows 13O/13U tax efficiency and MAS regulatory clarity.

**Decision 2: Audit trail storage primitive.**
The PACT coordination-log pattern (append-only JSONL, cryptographically chained, signed records) is the correct primitive. This must be the single source of truth for all decision audit — not application logs, not database rows that can be updated.

**Decision 3: Point-in-time data architecture.**
DataFlow must store all market data and alternative data with immutable timestamps. No retroactive correction is permitted — corrections are additive (new records superseding old ones), not destructive.

**Decision 4: Autonomy level as a first-class configuration object.**
The current autonomy level (paper / HITL / bounded-autonomous) must be a PACT-managed configuration, versioned, and queryable at any point in time. Every trade decision must be tagged with the autonomy level at which it was made.

**Decision 5: Surveillance-before-execution architecture.**
Pre-trade surveillance checks must be in-line (blocking) in the execution workflow, not post-trade (advisory). A trade that would violate position limits or trigger a manipulation pattern must be blocked, not flagged after the fact.

---

## Sources

- [MAS Fund Management Licensing Guide 2026 — Karman.sg](https://karman.com.sg/blog/singapore-fund-management-license-mas)
- [MAS Capital Markets Services Licence — Official](https://www.mas.gov.sg/regulation/capital-markets/apply-for-licensing-or-registration-of-capital-market-entities/cms-licence)
- [Singapore RFMC Regime — RT Compliance](https://rtcompliance.sg/rfmc-license/)
- [SEC RIA Registration Requirements — Innreg](https://www.innreg.com/blog/sec-ria-registration-steps-and-requirements)
- [AI Compliance for RIAs in 2026 — Ncontracts](https://www.ncontracts.com/nsight-blog/investment-advisers-artificial-intelligence)
- [SEC AI Compliance Guide 2026 — DKBinnovative](https://dkbinnovative.com/secure-ai-investment-firms-sec-compliance-2026/)
- [FINRA 2026 Oversight Report — ACA Group](https://www.acaglobal.com/industry-insights/finra-releases-2026-oversight-report-highlighting-ai-cybersecurity-and-compliance-risks/)
- [NFA CPO Registration — NFA.futures.org](https://www.nfa.futures.org/registration-membership/who-has-to-register/cpo.html)
- [CFTC and NFA AI Regulations — Turnkey Trading Partners](https://www.turnkeytradingpartners.com/cftc-and-nfa-ai-regulations/)
- [CLARITY Act Overview — Datawallet](https://www.datawallet.com/crypto/clarity-act-explained)
- [CLARITY Act CFTC Crypto Rules — FinTech Weekly](https://www.fintechweekly.com/news/what-is-the-clarity-act-digital-asset-market-structure-explained-2026)
- [Digital Commodity Pool — Global Finreg Blog](https://www.globalfinregblog.com/2025/07/the-clarity-act-treasury-companies-and-the-digital-commodity-pool/)
- [MiCA Regulation 2026 Guide — Innreg](https://www.innreg.com/blog/mica-regulation-guide)
- [MiCA Compliance for CASPs — Global Relay](https://www.globalrelay.com/resources/the-compliance-hub/rules-and-regulations/navigating-mica-compliance-for-crypto-asset-service-providers/)
- [FinCEN AML Rule for Investment Advisers — IQ-EQ](https://iqeq.com/insights/fincen-final-rule-on-aml-cft-requirements-for-investment-advisers-effective-january-1-2026/)
- [AML Regulations for US Investment Advisers 2025 — ComplyAdvantage](https://complyadvantage.com/insights/aml-regulations-for-us-investment-advisers-a-2025-update/)
- [Exempt Reporting Adviser Guide — Repool](https://repool.com/fundpedia/exempt-reporting-adviser/)
- [Trade Surveillance AI 2025 — Trapets](https://www.trapets.com/resources/blog/ai-machine-learning-trade-surveillance)
- [Singapore Crypto Regulations 2026 — Signzy](https://www.signzy.com/blogs/singapore-cryptocurrency-regulations)
- [MAS Payment Services Act Amendments — Zitadelle](https://www.zitadelleag.com/news/singapore-mas-payment-services-act-amendments)
- [Annual Reporting for Investment Managers 2026 — Day Pitney](https://www.daypitney.com/2026-annual-and-periodic-reporting-compliance-for-investment-managers)
- [Can an AI Agent Legally Trade Stocks 2026 — Medium](https://medium.com/@Micheal-Lanham/can-an-ai-agent-legally-trade-stocks-in-2026-e44b0365323c)
- [Tamper-Evident Audit Trails for AI Agents — Kiteworks](https://www.kiteworks.com/regulatory-compliance/ai-agent-audit-trail-siem-integration/)
- [Singapore SFO Exemption — Ask.gov.sg/MAS](https://ask.gov.sg/mas/questions/clx8ktis900dbryozeeumiiux)
- [SEC Algorithmic Trading Exam Guide — Terms.Law](https://terms.law/Trading-Legal/guides/sec-exam-algorithmic-trading.html)
