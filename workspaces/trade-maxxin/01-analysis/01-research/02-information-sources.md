# Research: Information Sources
# trade-maxxin — 01-analysis/01-research/02-information-sources.md
# Status: DRAFT — authored 2026-06-25

Locked authority: `01-analysis/00-scoping.md`. Every finding below connects to the
multi-asset (crypto · FX · equities · ETFs), multi-horizon (intraday · swing · position)
desk described there, and maps to a role in the AI philosophy: LLMs own the
fuzzy/unstructured/strategic layer; classical AI owns the numeric/fast/disciplined layer.

---

## 0. Reading Guide

Each source section covers:
- **What it is** and **what data it provides**
- **Access method** (REST, WebSocket, bulk download, SDK)
- **Cost / licensing** (verified June 2026; prices change — recheck before contract)
- **Latency class**: Real-time (<1 s), Near-real-time (1–60 s), Delayed (1–15 min), Batch/daily
- **Structured vs Unstructured**: structured = numeric/tabular; unstructured = text/audio/image
- **LLM-processable**: yes = primary or useful input for LLM agents; no = signal/numeric only
- **Asset classes covered**
- **Kailash mapping** — which framework layer ingests/stores/processes this

Latency classes that matter by horizon:
- Intraday systematic → Real-time WebSocket feeds
- Event/news swing → Near-real-time (seconds to minutes acceptable)
- Position/thematic → Batch/daily is fine

---

## 1. Crypto Market Data

### 1.1 Exchange Direct WebSocket Feeds

**What**: Tick-level trades, L1 quotes (best bid/ask), L2 order book depth (full or
top-N levels), aggregated candlestick bars. Sourced directly from each exchange's
matching engine.

**Key exchanges and their APIs (2026)**:

| Exchange | Spot | Perp Futures | Options | WebSocket Latency | Notes |
|----------|------|-------------|---------|-------------------|-------|
| Binance | Yes | Yes | Yes | 5–20 ms from AWS ap-northeast-1 | ~40% of global spot volume |
| Bybit | Yes | Yes | Yes | <10 ms execution; Unified V5 API | Premier for perps; consolidates spot + derivatives |
| OKX | Yes | Yes | Yes | 6–14 ms from AWS ap-southeast-1 | Strong Asia + global coverage |
| Coinbase Adv. Trade | Yes | Yes | No | 8–15 ms from AWS us-east-1 | US regulated; best for compliance-track |
| Kraken | Yes | Yes | Yes | — | EU regulatory track |
| dYdX / Hyperliquid | — | Yes (on-chain) | No | — | Decentralized perps; order-flow on-chain |

**Access**: Each exchange provides free public WebSocket endpoints for L1 and L2.
Authenticated endpoints add private order/fill streams at no additional cost for
account holders.

**Cost**: Free for market data. No licensing fees for own-capital trading usage.
Redistribution licensing applies if building a data product.

**Latency**: Real-time. WebSocket push, 5–20 ms from co-located cloud region.

**Structured / Unstructured**: Structured (tick, OHLCV, order book delta).

**LLM-processable**: No (numeric only; feeds the classical signal layer).

**Kailash mapping**:
- Ingest: Kaizen agent + Core SDK DataNode reads WebSocket stream
- Storage: DataFlow (time-series table per exchange per symbol; bitemporal schema
  for point-in-time correctness)
- Processing: ML nodes for signal extraction (VWAP, microstructure features)

**Key risk**: No unified standard across exchanges. Timestamps drift, order book
deltas are event-driven not time-based, and symbol naming varies (BTCUSD vs
BTC-USDT vs XBT/USD). Normalization is a first-class engineering concern.

---

### 1.2 CoinAPI — Unified Crypto Aggregator

**What**: Normalized, aggregated market data from 400+ exchanges, 19,000+ assets,
50+ blockchain networks. Single API call returns consistent tick data regardless
of upstream exchange. 14+ years of backfilled tick-level history.

**Access**: REST + WebSocket. Python, Go, .NET SDKs. One authenticated endpoint
for all exchanges.

**Cost (2026)**: Free tier (100 req/day). Paid plans from ~$79/month (Startup)
to enterprise. Verify at coinapi.io/pricing.

**Latency**: Near-real-time (WebSocket aggregated, minor normalization overhead vs
direct exchange feeds).

**Structured / Unstructured**: Structured.

**LLM-processable**: No.

**Why use over direct feeds**: Use CoinAPI when you need coverage across many
exchanges without building N separate adapters. Use direct exchange feeds when
latency is paramount for intraday strategies on a specific venue.

**Kailash mapping**: Same as 1.1. CoinAPI is the normalization layer; DataFlow
stores the unified canonical schema.

---

### 1.3 CoinGecko / CoinMarketCap — Reference and Rank Data

**What**: Token prices, market cap rankings, 24h volume, circulating supply,
token metadata, exchange listings. Not tick-level — aggregated market reference
data. CoinGecko API: free tier with rate limits; Pro from ~$129/month.
CoinMarketCap: similar model.

**Use case**: Instrument universe maintenance (which tokens exist, which exchanges
list them, liquidity screening). NOT for intraday signals.

**Latency**: Delayed (polling, minutes).

**Structured / Unstructured**: Structured.

**LLM-processable**: Marginally — token descriptions and project metadata are
text that LLM agents can use to build thesis context.

**Kailash mapping**: DataFlow (reference/dimension table, daily refresh).

---

## 2. FX Market Data

### 2.1 OANDA Exchange Rates API

**What**: OANDA is a Tier-1 FX broker with direct access to the interbank market.
Their API provides real-time bid/ask quotes for 70+ currency pairs, historical OHLCV,
and 32+ years of daily history. Fractional pip precision.

**Access**: REST + WebSocket streaming. Python SDK available. API key required
(free for account holders; data service plans for non-account use).

**Cost**: Free for OANDA account holders (rate limits apply). OANDA Exchange Rates
API as a standalone data service: contact for enterprise pricing.

**Latency**: Real-time (WebSocket streaming).

**Structured / Unstructured**: Structured.

**LLM-processable**: No.

**Kailash mapping**: DataFlow (FX tick table; bitemporal for backtest).

---

### 2.2 Dukascopy Historical Tick Data

**What**: Institutional-quality tick-by-tick bid/ask data sourced from Dukascopy's
ECN liquidity pool. Free access. 1,600+ instruments: 60+ FX pairs going back to
2003–2007, plus Stocks, Crypto, Commodities, Bonds, ETFs, Indices. Millisecond
timestamps. Widely considered the best free FX history source available.

**Access**: HTTP bulk download via `dukascopy-node` (Node.js library) or `duka`
(Python). Not a live streaming API — historical download only.

**Cost**: Free (no licensing for own-capital backtesting).

**Latency**: Batch (historical only; no live streaming via free tier).

**Structured / Unstructured**: Structured (tick CSV/binary).

**LLM-processable**: No.

**Use case**: FX backtesting with realistic bid/ask spreads. Not suitable for
live intraday data feed.

**Kailash mapping**: DataFlow (historical FX tick table loaded at backtest time).

---

### 2.3 TrueFX Historical Tick Data

**What**: Tick-by-tick historical rates aggregated from multiple Tier-1 bank
liquidity sources. Fractional pip spreads, millisecond timestamps. Free download.
Narrower instrument set than Dukascopy but high quality for major pairs.

**Access**: Free download from truefx.com. CSV format.

**Cost**: Free.

**Latency**: Batch (historical only).

**Structured / Unstructured**: Structured.

**LLM-processable**: No.

**Kailash mapping**: DataFlow (same as 2.2; complementary source for cross-validation).

---

### 2.4 Tiingo FX API

**What**: Real-time and historical FX data for 140+ pairs going back to 2020.
Tiingo is primarily known for equities EOD but has REST + WebSocket FX endpoints.
Institutional-grade news API included across equities, FX, and crypto.

**Access**: REST + WebSocket. JSON. Free tier with limits; paid plans (~$10–$50/month).

**Cost**: Free tier available; paid plans for higher limits and commercial use.
Verify at tiingo.com/pricing.

**Latency**: Near-real-time (WebSocket for live; REST for historical).

**Structured / Unstructured**: Structured (price data); Unstructured (news).

**LLM-processable**: News component yes.

**Kailash mapping**: DataFlow (FX price); Kaizen RAG pipeline (news text).

---

## 3. Equities and ETF Market Data

### 3.1 Polygon.io (now Massive) — US and Global Equities + Crypto + FX

**What**: Real-time and historical market data for US stocks, options, FX, and
crypto. Key offering: NBBO (National Best Bid and Offer), trades, aggregates
(bars), pre/post-market data, reference data, fundamentals.

Note: Polygon.io was acquired and rebranded under the Massive umbrella in 2025–2026
but the product and APIs continue to operate.

**Asset coverage**: US Equities (all exchanges), Options (separate tier), FX
(140+ pairs), Crypto (1,000+ tokens).

**Access**: REST + WebSocket. Python, JavaScript, Go clients. Snapshot and
streaming endpoints.

**Cost (2026)**:
- Basic (Free): 5 API calls/min, 2 years history, EOD prices, reference data
- Stocks Advanced: ~$199/month — real-time quotes, trades, NBBO, unlimited calls
- Options Advanced: separate higher-priced tier
- Crypto/FX: included or separate tiers depending on plan
Verify current pricing at massive.com/pricing.

**Latency**: Real-time (WebSocket); REST for historical.

**Structured / Unstructured**: Structured.

**LLM-processable**: No.

**Kailash mapping**: DataFlow (equities OHLCV, tick, reference tables). Core SDK
WorkflowBuilder for scheduled ingest jobs. ML layer for signal computation.

---

### 3.2 Alpaca Markets Data API

**What**: Alpaca is primarily a commission-free broker API for US equities,
options, and crypto, but the data layer is independently useful. Provides REST +
WebSocket for trades, quotes, bars, snapshots. 5+ years of historical data.

**Asset coverage**: US Equities, Options (indicative feed), Crypto, FX.

**Access**: REST + WebSocket. Python (alpaca-py), Go, NodeJS, C# SDKs.
Crypto data does not require authentication.

**Cost (2026)**:
- Basic (Free): real-time data via IEX feed for equities (best-effort, not full
  NBBO); crypto free; options indicative feed only.
- Unlimited plan: full SIP (consolidated tape) real-time data, higher rate limits.
Verify at alpaca.markets/data.

**Latency**: Real-time (WebSocket); REST for historical.

**Structured / Unstructured**: Structured.

**LLM-processable**: No.

**Why relevant**: Alpaca also provides the broker execution API. If using Alpaca
for execution, using their data API creates a consistent instrument universe and
reduces integration surface.

**Kailash mapping**: DataFlow (US equities + crypto data tables). Nexus (broker
execution integration).

---

### 3.3 Databento — Institutional Equities + Futures

**What**: Institutional-grade tick data provider focused on US equities and
futures. 6.1-microsecond normalization latency. 99.99% uptime SLA. 45+ exchanges.
15+ years of historical data. L1, L2 (market by price), L3 (market by order) data.
OHLCV, trades, BBO, corporate actions.

**Important**: Databento does NOT cover spot crypto. Covers crypto futures
contracts traded on traditional exchanges (e.g., CME).

**Access**: REST + WebSocket. Python, C++, Rust, Java clients. Proprietary binary
format (DBN) for efficiency; JSON/CSV also available.

**Cost (2026)**:
- Usage-based: pay-as-you-go for historical data; $125 free credits for new users
- Standard: subscription (~$199/month reported); includes 7 years OHLCV history,
  12 months L0/L1, 1 month L2
- Plus / Unlimited: institutional tiers, contact for pricing
Verify at databento.com/pricing.

**Latency**: Real-time (WebSocket streaming), sub-millisecond normalization.

**Structured / Unstructured**: Structured.

**LLM-processable**: No.

**Why relevant**: Best-in-class for institutional-grade US equities intraday
backtesting and live signal research. Use when Polygon's equities data depth is
insufficient (L2/L3 microstructure, full order book).

**Kailash mapping**: DataFlow (high-resolution tick table). ML layer for
microstructure signals.

---

### 3.4 Tiingo EOD and Fundamentals

**What**: End-of-day (EOD) price data for 65,000+ US stocks, ETFs, mutual funds,
ADRs, Chinese equities. Includes splits, dividends, adjusted prices. Fundamental
data (income statement, balance sheet, cash flow) at annual/quarterly frequency.
Also provides IEX-based intraday quotes.

**Access**: REST + WebSocket (firehose). JSON. Simple Python client libraries.

**Cost**: Free tier (API key required); paid plans from ~$10/month.
Verify at tiingo.com/pricing.

**Latency**: EOD (daily batch); IEX intraday is near-real-time.

**Structured / Unstructured**: Structured.

**LLM-processable**: No (price/fundamentals); Yes for news feed endpoint.

**Why relevant**: Cheapest path to clean adjusted EOD data for a large equity
universe. Good for position/thematic strategies and ETF factor research.

**Kailash mapping**: DataFlow (EOD price table, fundamentals table).

---

### 3.5 Finnhub — Fundamentals, Insider Data, Economic Calendar, Alternative Data

**What**: Covers real-time US stock quotes, global company fundamentals
(65+ countries), SEC filings, earnings calendars, insider transactions,
economic calendar, and unique alternative datasets: insider sentiment (MSPR
= money-in-smart-position-ratio), senate lobbying data, government contracts,
social media sentiment.

**Access**: REST + WebSocket. JSON. Free tier at 60 calls/minute.

**Cost (2026)**:
- Free: 60 calls/min, US real-time quotes, fundamentals, SEC filings, news
- Premium: $11.99–$99.99/month — international stocks, alternative data, higher limits
Verify at finnhub.io/pricing.

**Latency**: Real-time (WebSocket for quotes); REST for fundamentals/calendar.

**Structured / Unstructured**: Structured (price/fundamentals); Unstructured
(news, filings text).

**LLM-processable**: Filings, news, earnings summaries — yes.

**Why relevant**: One of the best free-tier options for global fundamentals and
the insider/lobbying alternative data signals are genuinely differentiated.

**Kailash mapping**: DataFlow (fundamentals, insider tables). Kaizen (LLM agent
for news and filing text).

---

## 4. Fundamentals and Filings

### 4.1 SEC EDGAR — Free Primary Source

**What**: The SEC's Electronic Data Gathering, Analysis, and Retrieval (EDGAR)
system provides programmatic free access to every filing submitted by every US
public company. No API key required; 10 req/sec rate limit; User-Agent header
mandatory. Key endpoints:
- `CompanyFacts` (XBRL): every structured financial fact a company has ever filed
  (revenues, assets, shares outstanding, hundreds more) in one JSON response
- `Submissions`: complete filing history by CIK
- `8-K` filings: earnings releases (Item 2.02) and press releases (Ex-99)
- `10-K / 10-Q`: annual and quarterly reports
- `13F`: institutional holdings (quarterly)

**Earnings transcripts specifically**: Earnings call text can be pulled from
8-K Item 2.02 filings — free, without paying Bloomberg-level rates.

**Access**: `https://data.sec.gov/` REST. No authentication; requires User-Agent
header per SEC policy. Python: `sec-api` library or raw requests.

**Cost**: Free (public government data).

**Latency**: Near-real-time for new filings (minutes after SEC acceptance);
historical is complete back decades.

**Structured / Unstructured**: Structured (XBRL/JSON); Unstructured (full filing
text, earnings transcript text from 8-K).

**LLM-processable**: Yes — earnings call transcripts, MD&A sections, risk factors,
10-K narrative. Prime LLM input for the event/swing and position/thematic horizons.

**Kailash mapping**: DataFlow (structured XBRL facts table). Kaizen RAG pipeline
(unstructured filing text indexed for retrieval; LLM agent reads filings for thesis
generation and event-driven alpha).

---

### 4.2 Quartr API — AI-Ready Earnings Data

**What**: First-party audio, live transcripts (word-by-word JSON Lines, 95%+
accuracy live; 98%+ post-event), historical transcripts, investor presentations,
slides, and AI-generated summaries. Covers 15,000+ companies across 65+ markets,
50M+ documents. Clients include Perplexity, TradingView, MarketBeat.

**Data specifically for AI**: Structured JSON Lines format per word with
timestamps. Optimized for RAG pipelines and vector embedding. AI-generated
markdown summaries included.

**Access**: REST API. Sandbox environment. Enterprise SLAs.

**Cost**: Enterprise pricing (contact Quartr). Trial access available.

**Latency**: Live (streaming transcripts during calls); near-real-time
post-processing for archives.

**Structured / Unstructured**: Both — structured metadata + unstructured transcript
text.

**LLM-processable**: Yes — purpose-built for this. The canonical source for
earnings call data when EDGAR 8-K text extraction is too brittle.

**Why relevant**: For the event-driven swing horizon, LLM agents reading earnings
calls in real-time or within minutes of release is a genuine edge. Quartr's
AI-ready format eliminates the ETL work of parsing raw 8-K HTML.

**Kailash mapping**: Kaizen (RAG + LLM agent). DataFlow (metadata/event table).

---

## 5. News Sources

### 5.1 Benzinga News API

**What**: Financial news API used by brokerages and fintech platforms. Covers
equities, crypto, macro events. Curated partner network. Real-time news feed
with sentiment tagging.

**Access**: REST + WebSocket. Commercial API.

**Cost**: Commercial; pricing on request. Used by institutional clients.

**Latency**: Near-real-time (seconds after publication).

**Structured / Unstructured**: Unstructured (article text) + structured metadata
(ticker tags, sentiment scores, categories).

**LLM-processable**: Yes — article text is prime LLM input for event-driven
swing trading. Benzinga is the news source for many broker news feeds, making
it a benchmark source.

**Kailash mapping**: Kaizen (RAG + LLM veto/confirmation agent for news-driven
signals).

---

### 5.2 GDELT — Free Global News Monitoring

**What**: The Global Database of Events, Language and Tone monitors broadcast,
print, and web news in 100+ languages across nearly every country. Updates every
15 minutes. Free. GDELT 2.0 tracks:
- Events (CAMEO-coded geopolitical events)
- Mentions (with tone scores per article)
- Global Knowledge Graph (GKG): themes, persons, locations, organizations, sentiment

Described by practitioners as "the closest thing to a free Reuters feed you can
build a pipeline on" in 2026.

**Access**: Google BigQuery (free tier covers most research uses) + direct CSV
download. REST query interface via GKG endpoint.

**Cost**: Free (BigQuery query costs apply beyond free tier).

**Latency**: Near-real-time (15-minute update cycle). Not suitable for split-
second intraday trading but excellent for swing and position horizons.

**Structured / Unstructured**: Semi-structured (event codes, sentiment scores,
entity tags are structured; underlying articles are unstructured).

**LLM-processable**: Yes — GDELT can feed LLM agents with structured geopolitical
events and named entity mentions; article URLs can be fetched for full-text
processing.

**Why relevant**: Global macro and geopolitical event detection at zero cost.
Particularly useful for FX macro positioning and commodity/energy themes where
geopolitics drives price.

**Kailash mapping**: DataFlow (GDELT event table, BigQuery integration).
Kaizen (LLM agent for narrative/regime detection from geopolitical events).

---

### 5.3 NewsAPI / Mediastack / Apify NexGenData

**What**: NewsAPI.org: 150,000+ news sources, REST API, article text, 1-month
history on free tier. Commercial ($449/month reported). Mediastack: similar, lower
cost alternative. Apify NexGenData News MCP Server: positioned as a drop-in
alternative with MCP-native access.

**Cost**: NewsAPI commercial ~$449/month. Mediastack cheaper. Apify pay-per-use.

**Latency**: Near-real-time (minutes).

**LLM-processable**: Yes.

**Note**: The Apify MCP server is directly compatible with Kailash MCP integration,
enabling LLM agents to query news as a tool call with no separate ingestion pipeline.

**Kailash mapping**: Kaizen (MCP tool for LLM agents, or Kaizen RAG pipeline).

---

### 5.4 RSS Feeds — Official and Exchange Sources

**What**: Central bank communications (Fed, ECB, BOJ, BOE), regulatory bodies
(SEC, CFTC), exchange announcements (Binance, CME), major financial media (FT,
WSJ, Bloomberg headlines via RSS). Most are free. Deterministic and authoritative
for official announcements.

**Access**: Standard RSS/Atom polling (Python `feedparser`). No cost.

**Latency**: Near-real-time (polling interval = your latency; 30s–5min typical).

**Structured / Unstructured**: Unstructured (article text) + structured metadata.

**LLM-processable**: Yes — particularly valuable for central bank statement
monitoring (Fed minutes, FOMC decisions). LLM can read and extract rate
decision + forward guidance instantly.

**Kailash mapping**: Core SDK (scheduled polling workflow node). Kaizen (LLM
agent reads and summarizes).

---

## 6. Social and Sentiment Data

### 6.1 X (Twitter) API

**What**: The primary social media signal source for financial markets. Retail
sentiment, momentum signals, breaking news amplification, "crypto Twitter"
narrative shifts. High signal-to-noise challenges.

**Cost (2026)**: Major pricing restructure. As of February 2026, pay-per-use
is the default:
- $0.005 per post read (capped at 2 million reads/month)
- $0.001 per "owned read" (own posts, bookmarks, followers)
- $0.015 per post created; $0.20 per post containing a link
- Legacy Basic: $200/month (existing subscribers only)
- Pro: $5,000/month (existing subscribers only)
- Enterprise: ~$42,000/month
- Third-party API providers (TwitterAPI.io, GetXAPI, etc.): typically 100x cheaper
  than official API for search/read workloads

**Practical recommendation**: For a personal-first desk, third-party X data
providers are the cost-effective path. For production fund usage, direct API
or enterprise contract.

**Latency**: Near-real-time (seconds via streaming endpoints; seconds-minutes via
search).

**Structured / Unstructured**: Unstructured (tweet text) + structured metadata
(engagement counts, user follower count, timestamps, ticker cashtags).

**LLM-processable**: Yes — tweet text is prime LLM input for narrative/sentiment
tracking. Cashtag filtering ($BTC, $TSLA) provides instrument-level targeting.

**Kailash mapping**: Kaizen (LLM agent for narrative tracking; sentiment aggregation
signal feeding classical layer).

---

### 6.2 Reddit

**What**: r/wallstreetbets, r/investing, r/CryptoMarkets, r/ethereum and other
subreddits provide retail sentiment, momentum signals, and meme stock/token
detection. The WallStreetBets 2021 GME episode proved the signal is real.

**Access**: Reddit API (free tier limited; Pushshift.io historical archive for
research). Third-party providers aggregate and pre-process.

**Cost**: Reddit official API: free tier with rate limits. Pushshift: free (often
unreliable uptime). Third-party sentiment aggregators: $50–$500/month.

**Latency**: Near-real-time (official API); batch (Pushshift).

**Structured / Unstructured**: Unstructured.

**LLM-processable**: Yes.

**Kailash mapping**: Kaizen (LLM agent for sentiment scoring, meme/momentum
detection).

---

### 6.3 StockTwits

**What**: Finance-specific social platform. Bullish/bearish sentiment tags are
user-declared (structural advantage vs inferring sentiment from tweets). Ticker-
centric. Used by many retail sentiment APIs as a component source.

**Access**: StockTwits API — free tier; commercial tier for higher limits.

**Cost**: Free for personal use; commercial licensing for redistribution.

**Latency**: Near-real-time.

**Structured / Unstructured**: Both — sentiment tag is structured; message text
is unstructured.

**LLM-processable**: Yes (message text). The explicit bullish/bearish tag is
also a direct structured signal for the classical layer.

**Kailash mapping**: DataFlow (sentiment score time series). Kaizen (LLM for
narrative from message text).

---

## 7. On-Chain Crypto Data

### 7.1 Glassnode — Institutional On-Chain Analytics

**What**: 1,500+ on-chain metrics across Bitcoin, Ethereum, Solana, Tron, BNB
Chain, Dogecoin, Arbitrum, TON, XRP, and other chains. Metrics span:
- Spot (HODL waves, exchange inflows/outflows)
- Derivatives (funding rates, open interest, liquidations)
- Options (put/call ratios, skew)
- On-chain (realized price, SOPR, MVRV, hash rate, miner activity)
- Macro (correlations with traditional assets)
- ETF flows

**Cost (2026)**: Tiered — individual plans up to ~$999/month (Professional);
API access is an add-on (not included in standard plans; contact sales for API
pricing). Enterprise: custom (thousands/month). This is a premium source.

**Latency**: Near-real-time for on-chain; daily for some metrics.

**Structured / Unstructured**: Structured (all metrics are time series).

**LLM-processable**: No directly (numeric). However, LLM agents can interpret
metric values contextually (e.g., "MVRV > 3.0 has historically preceded
correction phases — is that the situation now?").

**Kailash mapping**: DataFlow (on-chain metrics table). ML layer (regime detection
using on-chain indicators as features). Kaizen (LLM agent for macro/regime
interpretation of metric sets).

---

### 7.2 Dune Analytics — SQL-Powered On-Chain Queries

**What**: SQL-based on-chain data warehouse across 130+ blockchains. 1+ PB of
indexed multi-chain data. Users write SQL to query decoded contract events,
protocol-level data, DEX trades, wallet activity, token flows. Community
dashboards for protocols like Uniswap, Aave, Curve.

**API**: Dune API converts any saved query into a live REST endpoint with JSON
response. "Zero infrastructure management."

**Cost (2026)**: Free tier (limited query runs). API plans contact Dune for
pricing; likely $50–$500/month for API access depending on query volume.
Verify at dune.com/pricing.

**Latency**: Near-real-time (on-chain data indexed within minutes of block
finalization). Query latency depends on query complexity (seconds to minutes).

**Structured / Unstructured**: Structured (SQL output is tabular).

**LLM-processable**: No directly. But query outputs can be interpreted by LLM
agents (e.g., "show me the top 10 addresses by USDC inflow to Binance in the
last 24h — what does this suggest about short-term selling pressure?").

**Why relevant**: Custom protocol-level analytics unavailable anywhere else.
DEX volume, TVL changes, large wallet moves, stablecoin flows — all queryable
in SQL without managing blockchain nodes.

**Kailash mapping**: DataFlow (Dune API results → structured tables). Kaizen
(LLM agent runs Dune queries as tool calls via MCP; interprets outputs).

---

### 7.3 Nansen — Smart Money Wallet Analytics

**What**: Wallet labeling and on-chain analytics for "Smart Money" tracking.
Identifies labeled wallets (exchanges, funds, whales, protocols) and tracks
their token flows across 18+ chains. REST API + MCP server.

**Cost (2026)**: Pro plan reduced from $150/month to $49/month (annual) or
$69/month (monthly). New model: pay-per-call via USDC micropayments (x402
protocol) with no ongoing subscription. Free credits to test core endpoints.

**Latency**: Near-real-time (on-chain data with minutes lag).

**Structured / Unstructured**: Structured (wallet labels, token flows, Smart
Money signals).

**LLM-processable**: Yes — Nansen's MCP server enables LLM agents to call
wallet analytics as a tool call directly. An LLM agent can ask "which labeled
wallets have been accumulating ETH in the last 6 hours" and get structured JSON.

**Why relevant**: The Smart Money signal (what do identifiable sophisticated
wallets do?) is a distinct alpha factor for crypto, unavailable via exchange
market data alone. The new pay-per-call model is ideally suited to agentic
systems that query on-demand rather than paying a monthly subscription.

**Kailash mapping**: Kaizen (LLM agent calls Nansen MCP server as a tool).
DataFlow (wallet flow time series for persistent tracking).

---

### 7.4 Blockchain RPC Nodes

**What**: Direct access to blockchain state via JSON-RPC. Enables querying
raw transaction data, smart contract state, token balances, block events at
the lowest level. Providers: Alchemy, QuickNode, Infura, Ankr.

**Coverage**: Ethereum, Solana, BNB Chain, Polygon, Arbitrum, and many others.

**Cost**: Free tiers available; compute units-based pricing. Alchemy/QuickNode:
$50–$500/month depending on throughput for serious usage.

**Latency**: Real-time (block-level, seconds per block confirmation).

**Structured / Unstructured**: Semi-structured (JSON-RPC responses).

**LLM-processable**: No (raw bytes/hex; decode required). Decoded events become
structured and processable.

**Use case**: Custom on-chain signal extraction when Glassnode/Dune don't have
the specific metric. Also needed for execution on DEXs (reading pool state,
submitting transactions).

**Kailash mapping**: Core SDK (custom DataNode wrapping RPC calls). DataFlow
(decoded event storage).

---

## 8. Macro and Economic Data

### 8.1 FRED — Free Federal Reserve Economic Data

**What**: 800,000+ economic time series from the Federal Reserve Bank of St.
Louis. Covers US macro: GDP, inflation (CPI/PCE), employment (NFP, unemployment),
interest rates (Fed Funds, Treasury yields), money supply (M2), housing, consumer
confidence. Also international data and financial market indicators. 300+ releases
from diverse source providers.

**Access**: REST API. Free API key (no payment). Python: `fredapi` library
(pip install fredapi). No rate limit stated publicly; be respectful.

**Cost**: Free (public data).

**Latency**: Batch (releases per schedule — daily, weekly, monthly, quarterly
depending on series). FRED typically updates within minutes of official release.

**Structured / Unstructured**: Structured (time series JSON/CSV).

**LLM-processable**: Series values themselves are numeric. However, FRED release
metadata and surrounding context (what changed, vs. expectation) can be interpreted
by LLM agents for macro regime reasoning.

**Why relevant**: The authoritative free macro data source. Regime detection,
rate cycle positioning, macro factor models — all require FRED data. For the
position/thematic horizon, macro regime is a primary driver.

**Kailash mapping**: DataFlow (macro time series table). ML layer (factor model
inputs). Kaizen (LLM agent interprets macro regime using FRED data).

---

### 8.2 Central Bank Communications

**What**: Federal Reserve (Fed minutes, FOMC statements, press conferences,
speeches), ECB, Bank of England, Bank of Japan, Bank of Canada, RBA, SNB. All
publish statements and transcripts. Free. Authoritative primary sources.

**Access**: RSS feeds + direct website scraping. Python `feedparser` or `requests`.
Fed: federalreserve.gov/rss.htm (FOMC statements, speeches, minutes RSS).

**Cost**: Free.

**Latency**: Near-real-time (minutes after official publication).

**Structured / Unstructured**: Unstructured (speech/statement text).

**LLM-processable**: Yes — the highest-value LLM use case in macro. LLM agents
reading Fed statements can extract: rate decision, forward guidance tone, key
phrase changes vs. prior statement, hawkish/dovish sentiment, balance sheet
signals. This is exactly the "fuzzy/unstructured/strategic" layer LLMs are
mandated to own per the locked AI philosophy.

**Kailash mapping**: Kaizen (LLM agent with RAG over central bank documents).
DataFlow (structured signals extracted from statements as time series).

---

### 8.3 Economic Event Calendars

**What**: Scheduled macroeconomic releases (NFP, CPI, GDP, PMI, retail sales,
FOMC decisions, central bank rate decisions) with consensus estimates and
actual values. Critical for event-driven strategies that position ahead of or
around data releases.

**Sources**:
- Finnhub: economic calendar endpoint (free tier, 60 calls/min)
- Investing.com: scraped or API
- ForexFactory: retail FX calendar (HTML scraping)
- TradingEconomics API: comprehensive global calendar (paid, ~$75/month)
- Bloomberg Economic Calendar: institutional (subscription required)

**Latency**: Batch (pre-event: scheduled dates known weeks/months in advance;
post-event: actuals published within seconds of release).

**Structured / Unstructured**: Structured (event name, date/time, consensus
estimate, actual value, prior value, deviation).

**LLM-processable**: Marginally (the deviation from consensus is a numeric signal;
LLM can contextualize — "a +50 bps surprise on NFP while Fed is in hiking mode
means...").

**Kailash mapping**: DataFlow (economic calendar event table). Core SDK (scheduled
workflow triggering event-driven strategies around release times).

---

## 9. Earnings Calls and Transcripts

Covered in depth under Section 4 (SEC EDGAR 4.1, Quartr 4.2). Summary of options:

| Source | Cost | Coverage | AI-Ready | Latency |
|--------|------|----------|----------|---------|
| SEC EDGAR 8-K | Free | All US public companies | Requires parsing | Minutes after filing |
| Quartr API | Enterprise ($) | 15,000+ companies, 65 markets | Yes — purpose-built | Live streaming + archive |
| Seeking Alpha | Subscription | US equities | Human-readable | Hours after call |
| Motley Fool | Free/subscription | Select covered companies | Human-readable | Hours after call |

**LLM processing recommendation**: Use Quartr API for the swing/position desk
where speed and coverage matter. Use EDGAR 8-K extraction for breadth when
Quartr coverage gaps exist. Both feed Kaizen RAG pipelines.

---

## 10. Order Flow Data

### 10.1 Exchange-Level Order Flow

**What**: Real-time order book depth (L2/L3), trades with aggressor-side flag,
liquidation events (crypto exchanges publish liquidation feeds), funding rate
streams. Available directly from exchange WebSocket APIs (see Section 1.1).

**Why it matters**: For intraday classical strategies, order flow imbalance is
a primary predictive signal (buy-side vs sell-side pressure, large block detection,
spoofing detection).

**Kailash mapping**: ML layer (order flow imbalance features). Core SDK
(streaming DataNode).

---

### 10.2 Consolidated Tape (US Equities)

**What**: The Securities Information Processor (SIP) — consolidated tape of all
trades and quotes from all US equity exchanges. Available via Polygon.io (Stocks
Advanced tier), Alpaca (Unlimited tier), IEX Cloud (deprecated/merged), and
Databento.

**Why it matters**: For US equities, the SIP provides the true NBBO — individual
exchange feeds are incomplete. Intraday equities signals require SIP-level data.

**Kailash mapping**: DataFlow (equity trade/quote table). ML layer (TAQ-based
signal features).

---

## 11. Alternative Data

### 11.1 Satellite Imagery

**What**: Commercial satellites provide:
- Parking lot occupancy (proxy for retail foot traffic/sales)
- Ship tracking in ports (commodity trade flows)
- Agricultural land analysis (crop yield estimation)
- Industrial activity (factory/power plant heat signatures)

**Providers**: Orbital Insight, SpaceKnow, RS Metrics, Planet Labs API.

**Cost**: Enterprise ($5,000–$50,000+/month typically). Not a day-1 source.

**Latency**: Daily to weekly (satellite revisit schedules).

**Structured / Unstructured**: Structured (processed counts/indices output).

**LLM-processable**: Marginally (processed data products are structured numbers;
imagery itself is not directly LLM-consumable without vision models).

**Kailash mapping**: DataFlow (alt-data signals table). ML layer (feature
engineering).

**When to use**: Position/thematic horizon once desk is generating alpha and
budget allows premium sources.

---

### 11.2 Web Traffic and App Usage

**What**: SimilarWeb, Semrush, data.ai (formerly App Annie) provide web traffic
estimates and mobile app usage rankings. Proxy for consumer engagement, DAU/MAU
trends, and competitive positioning before earnings.

**Cost**: SimilarWeb API: $199–$999/month depending on tier. data.ai: enterprise
pricing.

**Latency**: Weekly aggregates.

**Structured / Unstructured**: Structured (traffic rank, visit counts, engagement
rates).

**LLM-processable**: LLM can interpret trends ("SimilarWeb shows 15% WoW decline
in visits to SHOP.com ahead of earnings — how does this compare to historical
pre-earnings signals?").

**Kailash mapping**: DataFlow (alt-data signals table). Kaizen (LLM contextual
interpretation).

---

### 11.3 Credit Card and Consumer Spending

**What**: Aggregated and anonymized credit/debit card transaction data, providing
2–3 week lead time over official retail earnings. Providers: Bloomberg Second
Measure, Earnest Research, Yodlee (now Envestnet).

**Cost**: Enterprise ($5,000–$50,000+/month). Not a day-1 source.

**Latency**: Weekly aggregates.

**Structured / Unstructured**: Structured.

**LLM-processable**: Marginally (numeric signals).

**When to use**: When managing institutional-scale capital in equities — the
signal quality is high but cost is prohibitive for personal capital.

---

## 12. Ingestion Architecture

### 12.1 Source Classification by Pipeline Type

| Pipeline Type | Sources | Update Frequency | Architecture |
|---------------|---------|------------------|--------------|
| Streaming (WebSocket) | Crypto exchange feeds, FX WebSocket, equities SIP, news APIs | Millisecond–second | Persistent connection, event-driven |
| Polling (REST, RSS) | EDGAR, FRED, GDELT, central bank RSS, economic calendar | 1 min – 1 day | Scheduled workflow |
| Bulk historical | Dukascopy, TrueFX, Databento historical, SEC EDGAR history | One-time + periodic | Batch download job |
| On-demand query | Dune API, Nansen API (pay-per-call), EDGAR search | Query-triggered | LLM agent tool call |

---

### 12.2 Normalization and Schema Design

All ingest pipelines MUST normalize to a canonical instrument identifier before
storage. No raw exchange-specific symbols in the persistent layer.

**Canonical instrument schema (example)**:
```
asset_class: "crypto" | "fx" | "equity" | "etf" | "futures"
base_symbol:  "BTC"
quote_symbol: "USDT"
exchange:     "BINANCE"
instrument_id: "BINANCE:BTC-USDT"  # canonical internal key
```

Cross-asset lookups use `instrument_id` as the join key in every DataFlow table.

---

### 12.3 Point-in-Time Storage (Bitemporal Schema)

**Critical**: All historical data MUST be stored in a bitemporal schema to
prevent look-ahead bias in backtesting. Two timestamp columns are required
on every table:

- `valid_time`: When the fact was true in the real world (e.g., the date a
  price was recorded, the date an earnings release occurred)
- `transaction_time` (also called `as_of_time`): When the data was ingested
  into our system (i.e., when we knew it)

Queries in backtesting simulate knowledge at a historical `as_of` timestamp:
```sql
-- Correct point-in-time query: what did we know on 2024-03-01?
SELECT * FROM fundamentals
WHERE valid_time <= '2024-03-01'
  AND transaction_time <= '2024-03-01'
ORDER BY valid_time DESC
LIMIT 1;
```

This prevents look-ahead bias from:
- Financial statement revisions (company restates Q3 earnings in Q4; backtest
  must not use restated numbers before Q4)
- Corporate action retroactive adjustments
- Data vendor corrections applied retroactively

**Kailash mapping**: DataFlow is the mandatory framework for all point-in-time
storage. DataFlow's multi-tenancy model also enables clean separation of
personal-account data from future fund-tenant data by design.

---

### 12.4 Data Flow Architecture Overview

```
TIER 1 — STREAMING INGEST (millisecond–second)
  Exchange WebSockets (crypto, FX)  ──┐
  News WebSocket feeds               ──┤──► Core SDK StreamingNode
  SIP / equities tick                ──┘         │
                                               DataFlow
                                          (tick tables, news queue)
                                               │
TIER 2 — SCHEDULED INGEST (minutes–daily)          │
  FRED / EDGAR / Quartr            ──┐          │
  GDELT (15min)                    ──┤──► Core SDK ScheduledWorkflow
  RSS / calendars (30s–5min)       ──┘         │
  EOD prices (daily)                          DataFlow
                                         (fundamentals, macro,
                                          filings, calendar tables)
                                               │
TIER 3 — ON-DEMAND (LLM agent tool calls)         │
  Nansen MCP                       ──┐          │
  Dune API                         ──┤──► Kaizen LLM Agent
  EDGAR full-text search           ──┘       │
                                          Kaizen RAG
                                     (indexed news, filings,
                                      transcripts, speeches)
                                               │
ALL TIERS FEED ──────────────────────────────────────►
  Classical ML layer (signal extraction, sizing, risk)
  LLM Agent desk (hypothesis generation, veto, research)
```

---

### 12.5 LLM-Processable vs. Classical Layer Routing

Per the locked AI philosophy: LLMs do NOT predict prices. Routing:

**To LLM agents (Kaizen)**:
- News articles, earnings transcripts, central bank statements, SEC filings
- Social media text (Twitter/X, Reddit, StockTwits message text)
- Macro event interpretation (FRED data context, calendar surprises)
- On-chain narrative (Glassnode metric interpretation, Dune query results)
- Satellite/alt-data contextual interpretation
- Wallet flow narratives (Nansen Smart Money reasoning)

**To Classical AI (ML nodes)**:
- Price time series (OHLCV, tick, L2 order book)
- Structured fundamentals (P/E, EPS, revenue)
- Quantitative sentiment scores (aggregated from social data)
- On-chain numeric metrics (MVRV, SOPR, funding rates, OI)
- Macro numeric indicators (FRED series)
- Order flow imbalance (numeric signal from book data)

**Hand-off pattern**: LLM agent outputs a structured JSON signal (e.g.,
`{"regime": "risk-off", "confidence": 0.78, "thesis": "...", "action_bias": "reduce"}`)
which the classical layer uses as a feature or veto input — not as a trade
decision itself.

---

## 13. Source Priority Matrix (Day-1 vs Later)

| Phase | Sources to integrate | Rationale |
|-------|---------------------|-----------|
| Day-1 (personal, low cost) | Binance/Bybit/Coinbase direct WebSocket, Alpaca (free), Tiingo EOD, SEC EDGAR, FRED, GDELT, Finnhub (free), Reddit/StockTwits, Dukascopy/TrueFX historical | Zero to low cost; covers all asset classes; sufficient for backtest and paper trading |
| Month 1–3 (proving edge) | Polygon.io Stocks Advanced ($199/mo), CoinAPI (paid), Quartr API trial, Nansen pay-per-call | Real-time equities + better crypto aggregation + earnings transcripts |
| Scaling (fund-path) | Databento (institutional equities), Glassnode (on-chain analytics), X enterprise or third-party, Benzinga, satellite/CC data | Premium sources warranted when AUM justifies cost; licensing becomes necessary |

---

## 14. Licensing Considerations

Every data source carries licensing terms that govern usage by account type:

- **Personal use / own capital**: Most free and low-cost tiers permit this.
  EDGAR is explicitly public domain. FRED requires attribution.
- **Backtesting and research**: Generally permitted under personal/developer
  tiers. Dukascopy, TrueFX explicitly allow.
- **Commercial redistribution / data products**: Requires commercial licensing
  on virtually every source. Do NOT redistribute exchange data without a
  redistribution license.
- **Fund / RIA usage**: When managing others' capital, data vendors require
  institutional/commercial agreements. Budget for this at the fund-path stage.
  Many vendors require disclosure of AUM.

**Action**: Before signing any data contract, confirm (a) own-capital trading
permitted, (b) backtesting permitted, (c) redistribution terms for when the
platform is multi-tenant, (d) fund/AUM-based pricing thresholds.

---

## 15. Open Questions for Architecture Phase

1. **Crypto exchange selection**: Which 2–3 exchanges carry the intraday
   strategy universe? (Binance + Bybit + Coinbase is a sensible default
   covering ~80% of volume; Kraken for EU regulatory track.)

2. **FX execution venue**: OANDA for spot FX, or an ECN broker API
   (Interactive Brokers, Saxo)? Determines which live FX data feed to
   prioritize.

3. **Equities real-time tier**: Is Polygon Stocks Advanced ($199/month)
   justified at day-1, or start with Alpaca free (IEX) and upgrade when
   intraday equities strategies are validated?

4. **On-chain depth**: Glassnode at $999/month is only viable after clear
   on-chain alpha is demonstrated. Plan: start with Dune (free SQL queries)
   + Nansen pay-per-call; add Glassnode when signal value is proven.

5. **GDELT vs. Benzinga for news**: GDELT is free and comprehensive for
   macro/geopolitical; Benzinga is faster and more US equities/crypto focused.
   Recommend both — they serve different LLM agent use cases.

---

*Research authored by the information-sources researcher. Verified specifics
sourced from live web searches June 2026. All prices should be reconfirmed
directly with vendors before procurement. Sources consulted include:
polygon.io/massive.com, databento.com, alpaca.markets, tiingo.com, finnhub.io,
coinapi.io, glassnode.com, dune.com, nansen.ai, quartr.com, sec.gov/EDGAR,
fred.stlouisfed.org, gdeltproject.org, x.com (Twitter API), benzinga.com,
coingecko.com, truefx.com, dukascopy.com, oanda.com.*
