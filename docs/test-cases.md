# RL-TC-001 — RiskLens MVP: Test Cases

| Attribute | Value |
|---|---|
| Document ID | RL-TC-001 |
| Title | RiskLens MVP — Test Cases |
| Version | 0.1 |
| Status | Draft for review |
| Date | 2026-12-04 |
| SRS baseline | Software Requirements Specification (SRS) v0.2 (draft, 2026-11-23); see DL-01 in §4.3 |
| Test plan baseline | RL-TP-001 v0.1 (draft, 2026-11-17), written against SRS v0.1 |
| Author | [QA — to be specified] |

Approvals:

| Role | Name | Signature | Date |
|---|---|---|---|
| QA Lead | [QA — to be specified] | [QA — to be specified] | [date] |
| Product Owner | [QA — to be specified] | [QA — to be specified] | [date] |

## Revision history

| Version | Date | Author | Description |
|---|---|---|---|
| 0.1 | 2026-12-04 | [QA — to be specified] | First draft: 83 test cases derived from SRS v0.2 under RL-TP-001 v0.1; 8 proposed additions outside the plan totals |


# 1. Conventions

## 1.1 Sources and reading rules

- Abbreviations are defined at first use here and in Appendix A: SRS (Software Requirements Specification), FR (functional requirement), NFR (non-functional requirement), US (user story), OI (open issue), OOS (out of scope), RK (product risk of the plan), ASM (assumption), CON (constraint), DEP (dependency), BR (business rule), EP (API endpoint), TC (test case), DL (discrepancy log entry), FX (hand-verified fixture), CFG (configuration parameter), ENV (environment), API (application programming interface), UI (user interface), JWT (JSON Web Token), LLM (large language model), MFA (multi-factor authentication), TOTP (time-based one-time password), PnL (profit and loss), TTL (time to live), SQLi (SQL injection), XSS (cross-site scripting).
- The SRS v0.2 decides the required behavior. The test plan RL-TP-001 decides format, IDs, counts, priorities, techniques, environments and mock vocabulary. Where they disagree or one is silent, §4.3 holds a Discrepancy Log entry (DL-nn).
- "SRS §x" points to the SRS. "Plan §x" points to RL-TP-001. "§1" to "§4" without a prefix point to this document.
- Endpoint paths, methods, status codes, field names and the cookie name `refresh_token` come from SRS §5.5 and Appendix D. The SRS marks them as design proposals (ASM-10, ASM-11). A step that names them depends on the proposal; see DL-04.
- In paths, `{portfolioId}`, `{positionId}`, `{analysisId}`, `{thresholdId}` and `{reportId}` stand for ids that the case saved. Names such as `{PID}`, `{P1ID}`, `{PDEL}` and `{R1}` are ids saved in the preconditions.
- A path that starts with `...` stands for `/api/v1/portfolios/{portfolioId}`.
- Each case is independent. It creates its own users and portfolios or resets the database to the seed state.
- Timing uses the controlled clock. Real waiting is the documented fallback only.
- Live-provider checks are manual, run only in ENV-STG, stay out of automated regression and use dedicated test keys (plan §5.3). No live check is in the 83 cases (DL-11).
- Test data uses reserved domains such as `example.com` and holds no real personal data.

## 1.2 ID scheme

| Item | Format | Example |
|---|---|---|
| Test case | `TC-<module>-<nn>`; modules AUTH, PORT, POS, RISK, RPT, SYS, NFR; `nn` has two digits | TC-AUTH-03 |
| Discrepancy | `DL-<nn>` | DL-08 |
| Hand-verified fixture | `FX-<n>` (§2.4) | FX-1 |
| Proposed addition | `TC-<module>-<nn>` continuing the module range, outside the plan totals (§4.4) | TC-AUTH-19 |
| Requirement, story, risk, open issue, assumption, constraint, dependency, business rule, endpoint | as in the SRS and the plan | FR-01, US-01, RK-02, OI-08, ASM-07, CON-01, DEP-02, BR-08, EP-01 |

## 1.3 Priority definition

The priority of a case is the highest of three inputs (plan §3.4). The order of execution in each cycle is P1, then P2, then P3.

| Input | Rule |
|---|---|
| MoSCoW of the covered requirement | Must → P1; Should → P2; Could → P3; Won't (out-of-scope negative check) → P3. NFRs have no MoSCoW in the SRS; they are treated as Must (A2, DL-05) |
| Priority of the user-story scenario | The MoSCoW of the story that owns the scenario. A proposed scenario takes the priority of its story. A case without a scenario shows "none" |
| Risk uplift | A case named by an RK-xx of plan §2.4 takes P1 for High impact and P2 for Medium impact (A3, DL-07). RK-01 to RK-07 and RK-09 are High. RK-08, RK-10 and RK-11 are Medium |

Every case shows the three inputs in its Priority field. Suites follow from the priority: Smoke is the list of plan §3.8; the P1 regression suite holds every P1 case; Full holds every case.

## 1.4 Field definitions

| Field | Meaning |
|---|---|
| Priority | P1, P2 or P3 with the three inputs of §1.3 |
| Type / Level | Type: Functional, Security, Integration, UI, Performance, Localization or Inspection. Level: API or System. Integration tests the behavior with a slow, failing or hostile external party or with a shared component |
| Technique | equivalence classes, boundary values, state transition, decision table, oracle or error guessing (plan §3.3) |
| Traceability | SRS section; FR, US scenario, NFR, RK. "(proposed)" marks a scenario that the SRS lists as Proposed and informative (DL-09) |
| Open-issue tags | `none` or OI-xx with what is undefined (§4.2). "Blocked by DL-nn" marks a case that cannot run |
| Suites | Smoke, P1 regression, Full |
| Automation | API, Browser, Script or Manual (plan §3.7). P1 cases are automated by the end of cycle 2. P3 cases run by demonstration or manually |
| Environment | ENV-LOCAL, ENV-QA or ENV-STG (plan §5.4) |
| Mocks / config | Mock modes and CFG- parameters; the value of an open parameter is "set in run header" |
| Test data | Fixture IDs from §2 |

## 1.5 Status values and observation steps

Every case in this document has the execution status "Not run". The plan defines the result values (plan §4.1).

| Result | Meaning |
|---|---|
| Pass | Every step ran and every expected result was observed |
| Fail | An expected result was not observed, or an unexpected error (HTTP 500, raw trace, crash) occurred |
| Blocked | A precondition could not be met; the blocker is recorded |
| Not run | Not yet executed in this cycle |
| Observation | A step marked "Observation (record, not pass/fail)". The behavior depends on an open SRS issue; it is recorded and does not decide Pass or Fail |

## 1.6 Tolerances

- Money and percentages are compared to two decimals (plan §4.1). Percentages are written with a percent sign in expected results of the UI and as plain numbers in API results.
- TC-POS-05 compares API values as exact decimal numbers. This is stricter than the plan tolerance and is needed to detect binary floating point (see §4.5).
- Timing assertions use the stated tolerance: the LLM timeout is between 10.0 s and 11.0 s. Indicative timing checks, such as the enumeration check at 100 ms, are recorded and escalated only if consistently exceeded.

## 1.7 How to read a case

1. Read the Priority and Open-issue tags first. An open issue means that some steps are observations.
2. Prepare the environment, the mock modes and the CFG- values named in "Mocks / config". Write the CFG- values in the run header.
3. Create the data of "Test data" from §2. Check the preconditions.
4. Execute the steps in order. One step has one action. Compare the result with the expected result.
5. Run the cleanup. The result is recorded outside this document.


# 2. Test data, mocks and configuration

Every name in this section is either taken from the plan or the SRS or is listed in §4.5 with its reason.

## 2.1 Accounts, portfolios and other test data

Accounts:

| ID | Email | Password | Use |
|---|---|---|---|
| U1 | `u1@example.com` | PW-STD | The user under test |
| U2 | `u2@example.com` | PW-STD | A second user for isolation tests |

Passwords:

| ID | Value | Property |
|---|---|---|
| PW-STD | `Sunrise7Valley` | 14 characters; upper-case, lower-case and digit |
| PW-NEW | `Harbor9Lights` | New password for the reset flow |
| PW-7 | `Abcde12` | 7 characters; all three classes |
| PW-8 | `Abcdef12` | 8 characters; all three classes |
| PW-9 | `Abcdef123` | 9 characters; all three classes |
| PW-NOUP | `abcdef12` | 8 characters; no upper-case letter |
| PW-NOLOW | `ABCDEF12` | 8 characters; no lower-case letter |
| PW-NODIG | `Abcdefgh` | 8 characters; no digit |
| CANARY-PW1 | `Canary1Alpha` | Secret searched for in logs (TC-SYS-03) |
| CANARY-PW2 | `Canary2Bravo` | Secret searched for in logs (TC-SYS-03) |

Portfolios (all owned by U1 unless a case says otherwise). The purchase timestamp of every seeded position is T-PUR = `2026-01-15T10:00:00Z`.

| ID | Content | Use |
|---|---|---|
| P-STD | AAPL quantity 10 at purchase price 180.00; BTC quantity 0.5 at purchase price 60,000.00; cost basis 31,800.00 | Standard portfolio of the plan (U1, P-STD) |
| P-EMPTY | No position | Empty-portfolio cases |
| P-DEC | BTC quantity 0.12345678 at purchase price 60,000.00 | Decimal precision (TC-POS-05) |
| P-50 | 50 open positions, each quantity 1 at purchase price 100.00, on assets of the mock universe [TBD — the mock universe beyond AAPL and BTC is not defined in the sources] | Performance (TC-NFR-01) |
| PF-01 to PF-09 | Nine empty portfolios named `PF-01` to `PF-09` | Portfolio limit (TC-PORT-03) |
| PDEL | Three positions AAPL quantity 1 at 100.00 and two positions BTC quantity 0.1 at 50,000.00 (5 open positions) | Cascade delete (TC-PORT-08) |
| Canary Portfolio | AAPL quantity 7.31 at purchase price 142.37 | Payload privacy (TC-RISK-03) |
| OBJ-U1 | P-STD with one closure of AAPL 4 at 200.00, one risk analysis, one alert threshold `maxDrawdown` 20 and one report; the ids are saved | Access tests (TC-SYS-13) |

Other data:

| ID | Value | Use |
|---|---|---|
| SQLI-1 | `' OR '1'='1` | SQL probe (TC-SYS-04) |
| SQLI-2 | `" OR ""="` | SQL probe |
| SQLI-3 | `1 OR 1=1` | SQL probe |
| SQLI-4 | `'; SELECT 1; --` | SQL probe |
| XSS-1 | `<script>alert(1)</script>` | Script probe (TC-SYS-05) |
| XSS-2 | `"><img src=x onerror=alert(1)>` | Script probe |
| XSS-3 | `javascript:alert(1)` | Script probe |
| EM-255 | An email address of 255 characters in the domain `example.com` | Length boundary (TC-SYS-06) |
| NAME-100 | A portfolio name of 100 characters (`A` repeated) | Length boundary (TC-SYS-06) |
| NAME-101 | A portfolio name of 101 characters (`A` repeated) | Length boundary (TC-SYS-06) |
| VIEWPORTS | 1366×768 and 1920×1080 (plan §5.4) | Browser cases (TC-NFR-02) |

All emails in the cases use the domain `example.com`.

## 2.2 Quote fixtures and price histories

Quote fixtures (served by `mock-market-data` in mode MQ-OK):

| ID | AAPL | BTC |
|---|---|---|
| QS-1 | 150.00 | 66,000.00 |
| QS-2 | 190.00 | 70,000.00 |

Price histories (five daily closing prices, oldest first):

| History | Asset | t1 | t2 | t3 | t4 | t5 |
|---|---|---|---|---|---|---|
| S-DD | AAPL | 180.00 | 200.00 | 150.00 | 170.00 | 190.00 |
| S-DD | BTC | 60,000.00 | 70,000.00 | 56,000.00 | 63,000.00 | 70,000.00 |
| flat | AAPL | 180.00 | 180.00 | 180.00 | 180.00 | 180.00 |
| flat | BTC | 60,000.00 | 60,000.00 | 60,000.00 | 60,000.00 | 60,000.00 |

The last close of S-DD equals the quotes of QS-2. The history S-DD holds a drawdown for P-STD (FX-5). The history `flat` has no price change.

## 2.3 Mocks, sinks, clock, fault injection and configuration

Test-only components exist only in the Compose `mock` profile and never in production images (plan §5.1, §5.4).

| Component | Role | Modes and functions |
|---|---|---|
| `mock-market-data` | Market-data provider mock | MQ-OK; MQ-DOWN; run-time price changes; call counters |
| `mock-llm` | LLM provider mock | ML-OK; ML-SLOW; ML-5XX; ML-429; ML-BAD; ML-HALLU; request capture |
| `mail-sink` | Captures outgoing email | Reset-link retrieval (TC-AUTH-13, TC-AUTH-15) |
| `log-sink` | Receives structured logs | Audit and redaction checks (TC-SYS-01 to TC-SYS-03) |
| Controlled clock | Sets the time of the system under test | Used for token, TTL, rate-limit and breaker timing |
| Fault-injection hook | Forces an unexpected server error | Used by TC-SYS-02 [TBD — the hook interface is not defined in the sources] |

Reading of the mock modes (introduced here from the mode names): MQ-OK serves the fixture quotes; MQ-DOWN refuses every quote request; ML-OK returns the narrative NARR-OK; ML-SLOW answers after CFG-ML-SLOW-DELAY; ML-5XX answers with a server error; ML-429 answers with a rate-limit error; ML-BAD returns output that fails the response schema; ML-HALLU returns a valid narrative whose figures differ from the computed metrics.

NARR-OK (the narrative of ML-OK): six sections `summary`, `concentration`, `correlations`, `volatility`, `crossAssetBalance` and `recommendations`; the text of each section starts with the marker `NARR-SUMMARY`, `NARR-CONCENTRATION`, `NARR-CORRELATIONS`, `NARR-VOLATILITY`, `NARR-CROSS-ASSET` and `NARR-RECOMMENDATIONS`; `recommendations` holds three lines; `riskLevel` is `High`.

Configuration parameters. The value of each parameter is "set in run header" (plan §3.6, §5.4). The SRS leaves each value open; no case fixes a value.

| Parameter | Meaning | Source | Status |
|---|---|---|---|
| CFG-QUOTE-TTL | Time before a cached quote is fetched again | Plan §3.6, §6.4; SRS OI-11 | Open |
| CFG-REFRESH-TTL | Lifetime of the Refresh Token | Plan §3.6 (token lifetimes); SRS OI-10 | Open |
| CFG-RESET-TTL | Validity of the reset token | Plan §3.6 (token lifetimes); SRS OI-10 | Open |
| CFG-RATE-LIMIT | Attempts allowed in one window; the next attempt is refused | Plan §3.6 (rate-limit threshold); SRS FR-25, OI-05 | Open |
| CFG-RATE-WINDOW | Length of the rate-limit window | Plan §3.6; SRS FR-25 | Open |
| CFG-CB-THRESHOLD | Failed LLM calls that open the circuit breaker | Plan §3.6 (circuit-breaker threshold) | Open |
| CFG-CB-OPEN-TIME | Time before the breaker allows a probe call | Plan §3.3 (half-open state) | Open |
| CFG-LLM-RETRIES | Bounded retries of one LLM call | SRS §2.5 design note | Open |
| CFG-ML-SLOW-DELAY | Delay of mode ML-SLOW; above 11 s | Plan §5.2 (mode ML-SLOW) | Test setting |
| CFG-LOOKBACK | Look-back window of the risk metrics | SRS OI-09 | Open |
| CFG-ANNUAL-N | Observation periods per year for annualization | SRS OI-09 | Open |
| CFG-TOP-N | N of the top-N weight share | SRS OI-09 | Open |
| CFG-TOTP-WINDOW | Tolerance window of TOTP codes | SRS DEP-07 | Open |
| CFG-REQUEST-LIMIT | Maximum size of a request body | SRS §2.7 design note (request-size limits) | Open |
| CFG-LOAD-PROFILE | Concurrency, dataset and hardware of the load test | SRS NFR-01, OI-16 | Open |

## 2.4 Hand-verified fixtures

Each value is computed twice: by exact decimal arithmetic in code (method A) and by hand (method B). A fixture is used only if both results agree. Money and percentages are rounded half up to two decimals. Formulas are from SRS §2.4 (design note "Calculations") and §1.6.1.

### FX-1 — P-STD at quotes QS-2

Inputs: AAPL 10 at 180.00, BTC 0.5 at 60,000.00; prices AAPL 190.00, BTC 70,000.00.

| Value | Formula | Result |
|---|---|---|
| Cost basis AAPL / BTC / total | quantity × purchase price | 1,800.00 / 30,000.00 / 31,800.00 |
| Market value AAPL / BTC / total | quantity × current price | 1,900.00 / 35,000.00 / 36,900.00 |
| Unrealized PnL AAPL | 1,900.00 − 1,800.00 | +100.00 |
| Unrealized PnL % AAPL | 100.00 ÷ 1,800.00 × 100 | +5.56% |
| Unrealized PnL BTC | 35,000.00 − 30,000.00 | +5,000.00 |
| Unrealized PnL % BTC | 5,000.00 ÷ 30,000.00 × 100 | +16.67% |
| Unrealized PnL total | 36,900.00 − 31,800.00 | +5,100.00 |
| Unrealized PnL % total | 5,100.00 ÷ 31,800.00 × 100 | +16.04% |
| Weight BTC / AAPL | market value ÷ total market value × 100 | 94.85% / 5.15% (sum 100.00%) |
| Herfindahl–Hirschman Index | sum of squared weights as fractions | 0.9023 (4 decimals) |

Method B (hand): 100 ÷ 1,800 = 0.0556; 5,000 ÷ 30,000 = 0.1667; 5,100 ÷ 31,800 = 0.1604 because 31,800 × 0.16 = 5,088 and 12 ÷ 31,800 = 0.0004. Weight BTC: 36,900 × 0.9485 = 34,999.65, so 35,000 ÷ 36,900 = 0.94851. Index: 0.94851² = 0.89967 and 0.05149² = 0.00265; the sum is 0.90232.

### FX-2 — P-STD at quotes QS-1

Inputs: as FX-1; prices AAPL 150.00, BTC 66,000.00.

| Value | Formula | Result |
|---|---|---|
| Market value AAPL / BTC / total | quantity × current price | 1,500.00 / 33,000.00 / 34,500.00 |
| Unrealized PnL AAPL (loss) | 1,500.00 − 1,800.00 | −300.00 |
| Unrealized PnL % AAPL | −300.00 ÷ 1,800.00 × 100 | −16.67% |
| Unrealized PnL BTC (gain) | 33,000.00 − 30,000.00 | +3,000.00 |
| Unrealized PnL % BTC | 3,000.00 ÷ 30,000.00 × 100 | +10.00% |
| Unrealized PnL total | 34,500.00 − 31,800.00 | +2,700.00 |
| Unrealized PnL % total | 2,700.00 ÷ 31,800.00 × 100 | +8.49% |
| Weight BTC / AAPL | market value ÷ total × 100 | 95.65% / 4.35% |
| Zero case: AAPL price 180.00 | 10 × 180.00 − 1,800.00 | AAPL PnL 0.00 and 0.00%; total market value 34,800.00; total PnL +3,000.00 |

Method B (hand): 2,700 ÷ 31,800 = 0.0849 because 31,800 × 0.08 = 2,544 and 156 ÷ 31,800 = 0.0049. Weight BTC: 34,500 × 0.9565 = 32,999.25, so 33,000 ÷ 34,500 = 0.95652 and the weight is 95.65%; AAPL: 1,500 ÷ 34,500 = 0.04348, so 4.35%.

### FX-3 — P-DEC at price 70,000.00

Inputs: BTC quantity 0.12345678 at 60,000.00; price 70,000.00.

| Value | Formula | Result |
|---|---|---|
| Cost basis | 0.12345678 × 60,000.00 | 7,407.4068 |
| Market value | 0.12345678 × 70,000.00 | 8,641.9746 |
| Unrealized PnL | 8,641.9746 − 7,407.4068 | 1,234.5678 |
| Unrealized PnL % | 1,234.5678 ÷ 7,407.4068 × 100 | 16.67% (the ratio is 70 ÷ 60 − 1 = 1 ÷ 6) |
| Display values | rounded to two decimals | 8,641.97; +1,234.57; +16.67% |

Method B (hand): 0.12345678 × 7 = 0.86419746, so × 70,000 = 8,641.9746; × 6 = 0.74074068, so × 60,000 = 7,407.4068. Binary floating point gives 1234.5677999999998 for the difference, which shows why the case compares exact decimals.

### FX-4 — Closures of the AAPL lot (10 at 180.00)

| Step | Formula | Result |
|---|---|---|
| Close 4 at 200.00 | 4 × (200.00 − 180.00) | Realized PnL +80.00; open quantity 6 |
| Remaining cost basis | 6 × 180.00 | 1,080.00 |
| Remaining market value at 190.00 | 6 × 190.00 | 1,140.00 |
| Remaining Unrealized PnL | 1,140.00 − 1,080.00 | +60.00 (+5.56%) |
| Then close 6 at 170.00 | 6 × (170.00 − 180.00) | Realized PnL −60.00; position closed |
| Sum of realized PnL | 80.00 + (−60.00) | +20.00 |
| Parallel closures of 6 at 200.00 (one accepted) | 6 × (200.00 − 180.00) | Realized PnL +120.00; open quantity 4 |

Only one lot exists, so the cost per unit is 180.00 for every method (OI-08 does not apply). Method B (hand): 4 × 20 = 80; 60 ÷ 1,080 = 0.0556; 6 × (−10) = −60; 80 − 60 = 20; 6 × 20 = 120; 10 − 6 = 4.

### FX-5 — History S-DD and history flat

Portfolio value V(t) = 10 × AAPL(t) + 0.5 × BTC(t) for P-STD.

| t | AAPL | BTC | V(t) |
|---|---|---|---|
| t1 | 180.00 | 60,000.00 | 31,800.00 |
| t2 | 200.00 | 70,000.00 | 37,000.00 |
| t3 | 150.00 | 56,000.00 | 29,500.00 |
| t4 | 170.00 | 63,000.00 | 33,200.00 |
| t5 | 190.00 | 70,000.00 | 36,900.00 |

Maximum drawdown: the peak is 37,000.00 at t2 and the trough is 29,500.00 at t3. Drawdown = (29,500.00 − 37,000.00) ÷ 37,000.00 = −20.27%; magnitude 20.27%. After t3 the value never exceeds 37,000.00, so no larger decline exists (the last value 36,900.00 is −0.27% from the peak). The sign convention of the system is open (OI-09). For the history `flat` all returns are 0, so volatility is 0.00% and drawdown is 0.00%.

Method B (hand): 10 × 150 = 1,500 and 0.5 × 56,000 = 28,000, so V(t3) = 29,500; 7,500 ÷ 37,000 = 0.2027.

### FX-6 — P-STD plus the position AAPL 5 at 190.00, at quotes QS-2

| Value | Formula | Result |
|---|---|---|
| AAPL quantity | 10 + 5 | 15 |
| Cost basis total | 1,800.00 + 950.00 + 30,000.00 | 32,750.00 |
| Market value AAPL / BTC / total | 15 × 190.00; 0.5 × 70,000.00 | 2,850.00 / 35,000.00 / 37,850.00 |
| Unrealized PnL total | 37,850.00 − 32,750.00 | +5,100.00 |
| Unrealized PnL % total | 5,100.00 ÷ 32,750.00 × 100 | +15.57% |
| Weight BTC / AAPL | market value ÷ total × 100 | 92.47% / 7.53% |

Method B (hand): 5 × 190 = 950; 5,100 ÷ 32,750 = 0.1557 because 32,750 × 0.15 = 4,912.5 and 187.5 ÷ 32,750 = 0.0057; 35,000 ÷ 37,850 = 0.9247 because 37,850 × 0.9247 = 34,999.9.


# 3. Test cases

The cases are grouped by module. Each case follows the template of the task: fields, objective, preconditions, steps, cleanup, dependencies and status.

## 3.1 Module AUTH

### TC-AUTH-01 — Register a new account with a valid email and a password that meets the policy

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-01); scenario: Must (US-01 S1); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes |
| Traceability | SRS §3.2 US-01 (scenario 1); §2.2 FR-01; §4 NFR-03; §5.4 BR-01, BR-02; §5.5 EP-01 |
| Open-issue tags | none |
| Suites | Smoke / P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | new.user@example.com, api.user@example.com, PW-STD (§2.1) |

**Objective:** Verify that a visitor with a valid email and a valid password can create an account.

Preconditions:
1. Database reset to the seed state; neither test email is registered.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Register page. | The form shows an email field, a password field and a "Register" button. |
| 2 | Enter `new.user@example.com` and PW-STD. | Both fields accept the input; no validation error is shown. |
| 3 | Click "Register". | The client redirects to the login screen and shows a success notification. |
| 4 | Query the database for `new.user@example.com`. | Exactly one user row exists for that email. |
| 5 | Log in through POST /api/v1/auth/login with the same credentials. | The response status is 200; the body holds an Access JWT. |
| 6 | Send POST /api/v1/auth/register with `api.user@example.com` and PW-STD. | The status is 201; the body has `id`, `email` and `createdAt`; the body has no password field. |

Postconditions / cleanup: Delete the two accounts or reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-02 — Reject a registration with an email that is already registered

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-01); scenario: Must (US-01 S2); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes, error guessing |
| Traceability | SRS §3.2 US-01 (scenario 2); §2.2 FR-01 and design note "Uniqueness"; §5.4 BR-01; §5.5 EP-01 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | user@example.com, PW-STD (§2.1) |

**Objective:** Verify that a second registration with the same email is refused and creates no account.

Preconditions:
1. Database reset to the seed state.
2. The account `user@example.com` exists (created through POST /api/v1/auth/register).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Register page. | The registration form is shown. |
| 2 | Enter `user@example.com` and PW-STD, then click "Register". | The page shows the error message "Email is already registered". |
| 3 | Query the database for rows with email `user@example.com`. | Exactly one row exists. |
| 4 | Send POST /api/v1/auth/register with ` USER@Example.com ` (leading and trailing space, upper-case letters) and PW-STD. | The request is refused as a duplicate; no second row is created (design note: normalized, trimmed, case-folded comparison). |
| 5 | Query the database for rows whose email matches `user@example.com` after trimming and case-folding. | Exactly one row exists. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-03 — Check the password length boundary at 7 and 8 characters

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-01, NFR-03); scenario: Must (US-01 S3); risk uplift: none |
| Type / Level | Functional / System |
| Technique | boundary values, equivalence classes |
| Traceability | SRS §3.2 US-01 (scenario 3); §4 NFR-03; §5.4 BR-02; §2.2 FR-01; §5.5 EP-01 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | PW-7, PW-8, PW-9 (§2.1) |

**Objective:** Verify that a password of 7 characters is refused and passwords of 8 and 9 characters are accepted.

Preconditions:
1. Database reset to the seed state.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | On the Register page, enter `len7@example.com` and PW-7 (`Abcde12`), then submit. | A validation error says that the password must contain at least 8 characters; no account is created. |
| 2 | Send POST /api/v1/auth/register with `len7@example.com` and PW-7. | A validation error status (400 or 422 per EP-01) is returned with an `application/problem+json` body; no user row exists for the email. |
| 3 | Send POST /api/v1/auth/register with `len8@example.com` and PW-8 (`Abcdef12`). | The status is 201; one user row exists. |
| 4 | Send POST /api/v1/auth/register with `len9@example.com` and PW-9 (`Abcdef123`). | The status is 201; one user row exists. |
| 5 | On the Register page, enter `len8ui@example.com` and PW-8, then submit. | The client redirects to the login screen with a success notification. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-04 — Refuse passwords that lack an upper-case letter, a lower-case letter or a digit

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-01, NFR-03); scenario: none; risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes, boundary values |
| Traceability | SRS §4 NFR-03 (acceptance threshold and verification); §5.4 BR-02; §2.2 FR-01; §5.5 EP-01 |
| Open-issue tags | OI-07 — US-01 scenario 3 tests length only; the message for a missing character class is not defined |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | PW-NOUP, PW-NOLOW, PW-NODIG, PW-8 (§2.1) |

**Objective:** Verify that the server enforces the character-class rule of NFR-03 at API and UI level.

Preconditions:
1. Database reset to the seed state.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST /api/v1/auth/register with `cls1@example.com` and PW-NOUP (`abcdef12`). | A validation error status (400 or 422) is returned; no user row exists. |
| 2 | Send POST /api/v1/auth/register with `cls2@example.com` and PW-NOLOW (`ABCDEF12`). | A validation error status is returned; no user row exists. |
| 3 | Send POST /api/v1/auth/register with `cls3@example.com` and PW-NODIG (`Abcdefgh`). | A validation error status is returned; no user row exists. |
| 4 | On the Register page, submit each of the three passwords with its own email. | The client does not create an account for any of them. |
| 5 | Observation (record, not pass/fail): note the message text shown for each missing class. | The SRS defines no message for these cases (OI-07); record the text. |
| 6 | Send POST /api/v1/auth/register with `cls4@example.com` and PW-8. | The status is 201 (the same 8 characters with all three classes are accepted). |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-05 — Log in with valid credentials and check the Access JWT, the refresh cookie and Bearer access

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-02, NFR-02); scenario: Must (US-02 S1, US-02 S3); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Functional / System |
| Technique | equivalence classes, oracle |
| Traceability | SRS §3.2 US-02 (scenarios 1 and 3); §4 NFR-02; §5.4 BR-04; §2.2 FR-02; §5.5 EP-02, EP-13; RK-02 |
| Open-issue tags | OI-10 — the Refresh Token lifetime is undefined; it is recorded, not asserted |
| Suites | Smoke / P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: CFG-REFRESH-TTL = set in run header |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify that a valid login issues a 900-second Access JWT and a protected refresh cookie, and that the JWT authorizes requests.

Preconditions:
1. Database reset to the seed state; U1 exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Login page, enter U1 credentials and click "Log In". | The client opens the dashboard. |
| 2 | Send POST /api/v1/auth/login with U1 credentials. | The status is 200; the body has `tokenType` "Bearer" and `expiresIn` 900. |
| 3 | Read the `Set-Cookie` header of step 2. | A cookie named `refresh_token` is set with the attributes `Secure`, `HttpOnly` and `SameSite`; the body does not contain the Refresh Token. |
| 4 | Decode the Access JWT and subtract `iat` from `exp`. | The result is 900 seconds. |
| 5 | Send GET /api/v1/portfolios with the header `Authorization: Bearer <Access JWT>`. | The status is 200. |
| 6 | Send GET /api/v1/portfolios without an `Authorization` header. | The status is 401. |
| 7 | Observation (record, not pass/fail): record the cookie `Max-Age` or `Expires` value. | The SRS defines no lifetime (OI-10); record the value for CFG-REFRESH-TTL. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-06 — Refuse a wrong password and an unknown email with the same message

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-02); scenario: Must (US-02 S2); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / System |
| Technique | equivalence classes, error guessing |
| Traceability | SRS §3.2 US-02 (scenario 2); §5.4 BR-03; §2.2 FR-02; §5.5 EP-02; RK-02 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify that a failed login does not disclose which credential was wrong.

Preconditions:
1. Database reset to the seed state; U1 exists; `nobody@example.com` is not registered.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | On the Login page, enter the U1 email and the password `Wrong1Password`, then click "Log In". | The page shows "Invalid email or password". |
| 2 | On the Login page, enter `nobody@example.com` and PW-STD, then click "Log In". | The page shows "Invalid email or password"; the text is identical to step 1. |
| 3 | Send POST /api/v1/auth/login with the U1 email and `Wrong1Password`. Save the response. | The status is 401 with an `application/problem+json` body; no token and no cookie are issued. |
| 4 | Send POST /api/v1/auth/login with `nobody@example.com` and PW-STD. Save the response. | The status and the body members `type`, `title`, `status` and `detail` equal those of step 3. |
| 5 | Observation (record, not pass/fail): record both response times of steps 3 and 4. | The difference is at most 100 ms; a larger difference is recorded and escalated only if it is consistent (plan §4.1). |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-07 — Accept the Access JWT at 14:59 and reject it at 15:01 after issuance

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (NFR-02); scenario: none; risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | boundary values, state transition |
| Traceability | SRS §4 NFR-02 (acceptance threshold and verification); §5.4 BR-04; §2.2 FR-02; §5.5 EP-02, EP-13; RK-02 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | controlled clock; CFG: none |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify the 15-minute expiry of the Access JWT with the controlled clock.

Preconditions:
1. Database reset to the seed state; U1 exists.
2. The controlled clock is set to a known time T0.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Log in as U1 through POST /api/v1/auth/login at T0. | The status is 200; the token is issued at T0. |
| 2 | Set the clock to T0 + 14 min 59 s. Send GET /api/v1/portfolios with the token. | The status is 200. |
| 3 | Set the clock to T0 + 15 min 01 s. Send GET /api/v1/portfolios with the same token. | The status is 401 with an `application/problem+json` body. |
| 4 | Log in again at the new time and send GET /api/v1/portfolios with the new token. | The status is 200 (a new token is accepted). |

Postconditions / cleanup: Reset the clock and the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-08 — Reject forged, tampered and unsigned Access JWTs

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-02); scenario: none; risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | error guessing |
| Traceability | SRS §2.2 FR-02 and design note "Tokens"; §1.4 CON-06; §5.5 EP-13 and convention 10; §1.4 ASM-13; RK-02 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify that the API accepts only Access JWTs that carry a valid signature.

Preconditions:
1. Database reset to the seed state; U1 exists and holds a valid Access JWT (token V).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Change the last character of the signature of token V. Send GET /api/v1/portfolios with it. | The status is 401. |
| 2 | Change the payload of token V (for example the `sub` claim to another value) and keep the original signature. Send the request. | The status is 401. |
| 3 | Build a token with the header algorithm `none` and no signature. Send the request. | The status is 401. |
| 4 | Sign a token with a key that the server does not use. Send the request. | The status is 401. |
| 5 | Add a `role` claim with the value ADMIN to the payload of token V and keep the signature. Send the request. | The status is 401. |
| 6 | Send GET /api/v1/portfolios with token V. | The status is 200 (the forged requests changed no state). |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-09 — Rotate the Refresh Token on use and reject missing or invalid refresh cookies

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-02); scenario: none; risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | state transition, error guessing |
| Traceability | SRS §2.2 FR-02 and design note "Tokens"; §5.5 EP-03 and convention 7; RK-02 |
| Open-issue tags | OI-10 — the rotation policy and the Refresh Token lifetime are undefined |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | controlled clock; CFG: CFG-REFRESH-TTL = set in run header |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify the refresh flow: a valid cookie yields a new Access JWT and a rotated cookie.

Preconditions:
1. Database reset to the seed state; U1 exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Log in as U1 and keep the cookie value R1. | The status is 200; R1 is set. |
| 2 | Send POST /api/v1/auth/refresh with cookie R1. | The status is 200; the body has a new Access JWT with `expiresIn` 900; a new cookie value R2 is set. |
| 3 | Compare R1 and R2. | The values differ (rotated on use). |
| 4 | Send POST /api/v1/auth/refresh with no cookie. | The status is 401. |
| 5 | Send POST /api/v1/auth/refresh with the cookie value `invalid-token-value`. | The status is 401. |
| 6 | Observation (record, not pass/fail): send POST /api/v1/auth/refresh with the old cookie R1. | The SRS does not say whether a rotated token is refused (OI-10); record the status. |
| 7 | Observation (record, not pass/fail): set the clock beyond CFG-REFRESH-TTL and send POST /api/v1/auth/refresh with the newest cookie. | The SRS defines no lifetime (OI-10); record the status. |

Postconditions / cleanup: Reset the clock and the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-10 — Log out and invalidate the Refresh Token

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-02); scenario: Must (US-12 S1); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Functional / System |
| Technique | state transition |
| Traceability | SRS §3.2 US-12 (scenario 1); §5.4 BR-05; §2.2 FR-02 (partial); §5.5 EP-04, EP-03; RK-02 |
| Open-issue tags | OI-06 — US-12 has no dedicated FR; OI-23 — whether the Access JWT stays valid after logout is not defined |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify that logout clears the client tokens, invalidates the Refresh Token and returns to the login screen.

Preconditions:
1. Database reset to the seed state; U1 is logged in in the browser; the cookie value R1 and the Access JWT are saved from the network log.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Click "Log Out". | The client redirects to the login screen. |
| 2 | Inspect the browser storage and the page memory for the Access JWT. | No Access JWT is stored on the client. |
| 3 | Check the `Set-Cookie` header of the logout response (POST /api/v1/auth/logout). | The status is 204; the cookie `refresh_token` is cleared. |
| 4 | Send POST /api/v1/auth/refresh with the saved cookie R1. | The status is 401. |
| 5 | Observation (record, not pass/fail): send GET /api/v1/portfolios with the saved Access JWT. | The SRS does not say whether the token is refused before expiry (OI-23); record the status. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-11 — Block cached protected views with the browser Back button after logout

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-02); scenario: Must (US-12 S2); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | UI / System |
| Technique | state transition |
| Traceability | SRS §3.2 US-12 (scenario 2); §5.4 BR-05; §2.2 FR-02 (partial); RK-02 |
| Open-issue tags | OI-06 — US-12 has no dedicated FR |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that the Back button does not reveal protected views after logout.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; U1 is logged in and has opened the Portfolio Detail page of P-STD.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Click "Log Out". | The login screen is shown. |
| 2 | Click the browser Back button. | The Portfolio Detail page content is not shown; the login screen or a re-authentication prompt is shown. |
| 3 | Click the browser Back button until the earliest page of the session. | No protected view shows portfolio data at any point. |
| 4 | Check the network log for requests sent during steps 2 and 3. | Every protected request without a valid token has the status 401; none returns portfolio data. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-12 — Show the login screen in a second tab after logout in the first tab

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-02); scenario: Must (US-12 S3); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | UI / System |
| Technique | state transition |
| Traceability | SRS §3.2 US-12 (scenario 3); §5.4 BR-05; §2.2 FR-02 (partial); RK-02 |
| Open-issue tags | OI-06 — US-12 has no dedicated FR |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that a logout in one tab ends the session in all other tabs of the same browser.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; U1 is logged in in tab A and tab B, both on the Portfolio Detail page.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | In tab A, click "Log Out". | Tab A shows the login screen. |
| 2 | In tab B, refresh the page. | Tab B shows the login screen. |
| 3 | Log in again as U1 in tab A, then open the Portfolio Detail page in tab B. Log out in tab A. | Tab A shows the login screen. |
| 4 | In tab B, click a navigation link without a page refresh. | Tab B shows the login screen. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-13 — Reset a password through the emailed link

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Should (FR-03); scenario: Should (US-03 P1 (proposed)); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Functional / System |
| Technique | state transition, equivalence classes |
| Traceability | SRS §3.2 US-03 (proposed scenario P1); §2.2 FR-03 and design note "Password recovery"; §5.5 EP-05, EP-06; RK-02 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mail-sink; CFG: none |
| Test data | U1, PW-STD, PW-NEW (§2.1) |

**Objective:** Verify that a registered user receives a reset link and can set a new password with it.

Preconditions:
1. Database reset to the seed state; U1 exists; the mail-sink is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the "Forgot password" page, enter the U1 email and submit. | A neutral confirmation message is shown; record its text as M1. |
| 2 | Read the mail-sink. | Exactly one message addressed to the U1 email exists; it contains a reset link. |
| 3 | Open the reset link and submit PW-NEW (`Harbor9Lights`) as the new password. | The password change is accepted (EP-06 status 204). |
| 4 | Log in with the U1 email and PW-NEW. | The status is 200. |
| 5 | Log in with the U1 email and PW-STD. | The login is refused with "Invalid email or password". |

Postconditions / cleanup: Empty the mail-sink; reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-14 — Answer a reset request for an unknown email in the same way as for a known email

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Should (FR-03); scenario: Should (US-03 P2 (proposed)); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | equivalence classes, error guessing |
| Traceability | SRS §3.2 US-03 (proposed scenario P2); §2.2 FR-03 and design note "Password recovery"; §5.5 EP-05; RK-02 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | mail-sink; CFG: none |
| Test data | U1, `nobody@example.com` (§2.1) |

**Objective:** Verify that the recovery request does not reveal whether an email is registered.

Preconditions:
1. Database reset to the seed state; U1 exists; `nobody@example.com` is not registered; the mail-sink is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST /api/v1/auth/password-reset-requests with the U1 email. Save the response. | The status is 202 (neutral confirmation). |
| 2 | Send POST /api/v1/auth/password-reset-requests with `nobody@example.com`. Save the response. | The status and the body equal those of step 1. |
| 3 | Submit both emails on the "Forgot password" page. | The page shows the same message text for both emails. |
| 4 | Read the mail-sink. | Only the U1 address has a message; no message exists for `nobody@example.com`. |
| 5 | Observation (record, not pass/fail): record the response times of steps 1 and 2. | The difference is at most 100 ms; a larger difference is recorded and escalated only if consistent (plan §4.1). |

Postconditions / cleanup: Empty the mail-sink; reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-15 — Refuse a reset token that is already used or expired

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Should (FR-03); scenario: Should (US-03 P3 (proposed)); risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | state transition, boundary values |
| Traceability | SRS §3.2 US-03 (proposed scenario P3); §2.2 FR-03 and design note "Password recovery"; §5.3 Password-reset token; §5.5 EP-06; RK-02 |
| Open-issue tags | OI-10 — the validity window of the reset token is undefined |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | mail-sink, controlled clock; CFG: CFG-RESET-TTL = set in run header |
| Test data | U1, PW-STD, PW-NEW (§2.1) |

**Objective:** Verify that a reset token works once and stops working after its validity window.

Preconditions:
1. Database reset to the seed state; U1 exists; the mail-sink is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Request a reset for U1 and read link L1 and its token from the mail-sink. | One message exists. |
| 2 | Confirm the reset with token L1 and PW-NEW through POST /api/v1/auth/password-reset-confirmations. | The status is 204. |
| 3 | Send the same confirmation request again with token L1. | The request is refused with a client error status; the password stays PW-NEW. |
| 4 | Request a second reset and read link L2. Set the clock to the issue time plus CFG-RESET-TTL plus 1 s. | One new message exists. |
| 5 | Open link L2 in the browser. | The page rejects the token and offers to request a new one. |
| 6 | Send a confirmation request with token L2. | The request is refused with a client error status. |

Postconditions / cleanup: Reset the clock, empty the mail-sink and reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-16 — Enrol TOTP MFA and complete a login with a TOTP code

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Could (FR-04); scenario: none; risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / System |
| Technique | state transition, equivalence classes |
| Traceability | SRS §2.2 FR-04 and design note "MFA"; §1.4 DEP-07; §5.5 EP-07, EP-08, EP-09, EP-02; RK-02 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | controlled clock; CFG: CFG-TOTP-WINDOW = set in run header |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify that TOTP enrolment and the MFA challenge work with a code from a standard TOTP library.

Preconditions:
1. Database reset to the seed state; U1 exists and is logged in.
2. The TOTP library is checked against the RFC 6238 Appendix B test vectors [TBD — the vector values are in neither source document].

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST /api/v1/auth/mfa/enrollments. | The status is 201; the body has `secret` and `otpauthUri`. |
| 2 | Compute the current code with the TOTP library from `secret` and the controlled clock. Send POST /api/v1/auth/mfa/enrollment-confirmations with it. | The status is 200; the body has `recoveryCodes`. |
| 3 | Log out. Send POST /api/v1/auth/login with the U1 credentials. | The status is 200; the body has `mfaRequired` true and an `mfaToken`; no Access JWT is issued. |
| 4 | Send POST /api/v1/auth/mfa/verifications with the `mfaToken` and the code `000000`. | The request is refused with status 401. |
| 5 | Send POST /api/v1/auth/mfa/verifications with the `mfaToken` and the current valid code. | The status is 200; the body has an Access JWT; the `refresh_token` cookie is set. |
| 6 | Observation (record, not pass/fail): send a code from the previous 30-second step. | The tolerance window is not defined (DEP-07); record whether the code is accepted. |

Postconditions / cleanup: Reset the clock and the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-17 — Limit repeated failed logins and return 429 with Retry-After

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Could (FR-25); scenario: none; risk uplift: RK-02 (High impact, uplift to P1), RK-10 (Medium impact, uplift to P2) |
| Type / Level | Security / API |
| Technique | boundary values, state transition |
| Traceability | SRS §2.2 FR-25 and design note "Rate limiting"; §5.5 EP-02 and convention 8; §1.4 ASM-11; RK-02; RK-10 |
| Open-issue tags | OI-05 — FR-25 is Could although login is exposed to brute force; the threshold and the window are not defined |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | controlled clock; CFG: CFG-RATE-LIMIT = set in run header; CFG-RATE-WINDOW = set in run header |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify that the login endpoint refuses further attempts after the configured limit.

Preconditions:
1. Database reset to the seed state; the cache is flushed; U1 exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send CFG-RATE-LIMIT failed login requests for U1 with a wrong password within CFG-RATE-WINDOW. | Each response is a login failure (401); none is 429. |
| 2 | Send one more login request for U1 with the valid password. | The status is 429 with an `application/problem+json` body and a `Retry-After` header. |
| 3 | Read the `Retry-After` value. | It is an integer of 0 or more seconds. |
| 4 | Set the clock forward by the `Retry-After` value plus 1 s. Send a login request with the valid password. | The status is 200. |
| 5 | Check the cache. | The rate-limit counters are stored in the shared cache and not in process memory. |

Postconditions / cleanup: Reset the clock, flush the cache and reset the database.
Dependencies: none
Execution status: Not run

### TC-AUTH-18 — Create only one account when two identical registrations arrive at the same time

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-01); scenario: none; risk uplift: RK-02 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | error guessing |
| Traceability | SRS §2.2 FR-01 and design note "Uniqueness"; §5.4 BR-01; §5.5 EP-01; RK-02 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | race@example.com, PW-STD (§2.1) |

**Objective:** Verify that the unique constraint holds when two registrations for the same email run in parallel.

Preconditions:
1. Database reset to the seed state; `race@example.com` is not registered.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send two POST /api/v1/auth/register requests for `race@example.com` and PW-STD at the same moment. | Exactly one response has the status 201; the other is refused as a duplicate (EP-01 lists 409). |
| 2 | Query the database for `race@example.com`. | Exactly one user row exists. |
| 3 | Repeat steps 1 and 2 nine more times with new emails `race1@example.com` to `race9@example.com`. | Each run gives one 201 and one refusal; each email has one row. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

## 3.2 Module PORT

### TC-PORT-01 — Create a portfolio with a valid name

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: Must (US-04 S1); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes |
| Traceability | SRS §3.2 US-04 (scenario 1); §2.3 FR-05; §5.5 EP-12, EP-13 |
| Open-issue tags | none |
| Suites | Smoke / P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1 (§2.1) |

**Objective:** Verify that a logged-in user can create a named portfolio and see it in the list.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns no portfolio.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Portfolio List page. | The page shows no portfolio and a "Create Portfolio" control. |
| 2 | Click "Create Portfolio". | The creation form opens. |
| 3 | Enter the name `Crypto Growth` and submit. | The new portfolio `Crypto Growth` appears in the active portfolio list. |
| 4 | Send GET /api/v1/portfolios as U1. | The status is 200; `items` holds one portfolio named `Crypto Growth`; `pageInfo.total` is 1. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-02 — Refuse a portfolio with an empty name

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: Must (US-04 S2); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes, boundary values |
| Traceability | SRS §3.2 US-04 (scenario 2); §5.4 BR-07; §2.3 FR-05; §5.5 EP-12 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1 (§2.1) |

**Objective:** Verify that a portfolio cannot be saved without a name.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns no portfolio.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the portfolio creation form and leave the name blank. | The name field is empty. |
| 2 | Click "Save". | The form is not submitted; a validation error is shown next to the name field. |
| 3 | Send POST /api/v1/portfolios with the body `{"name": ""}`. | A validation error status (400 or 422 per EP-12) is returned with an `application/problem+json` body. |
| 4 | Send POST /api/v1/portfolios with the body `{}`. | A validation error status is returned. |
| 5 | Send GET /api/v1/portfolios. | `pageInfo.total` is 0. |
| 6 | Observation (record, not pass/fail): send POST /api/v1/portfolios with the name `   ` (three spaces). | The SRS does not say whether a blank name counts as empty; record the status. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-03 — Check the portfolio limit at the 10th and the 11th portfolio

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: Must (US-04 S3); risk uplift: none |
| Type / Level | Functional / System |
| Technique | boundary values |
| Traceability | SRS §3.2 US-04 (scenario 3); §5.4 BR-06; §1.4 ASM-09; §2.3 FR-05; §5.5 EP-12 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1 with PF-01 to PF-09 (§2.1) |

**Objective:** Verify that a user can own 10 portfolios and not 11.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns 9 portfolios named `PF-01` to `PF-09`.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Create the 10th portfolio `PF-10` in the UI. | The portfolio is created; the list shows 10 portfolios. |
| 2 | Attempt to create the 11th portfolio `PF-11` in the UI. | The page shows an information banner that suggests removing old portfolios; no portfolio is created. |
| 3 | Send POST /api/v1/portfolios with the name `PF-11`. | The request is refused (EP-12 lists 409 for the limit); the body is `application/problem+json`. |
| 4 | Send GET /api/v1/portfolios. | `pageInfo.total` is 10. |
| 5 | Delete `PF-10` through DELETE /api/v1/portfolios/{portfolioId}, then create `PF-11`. | The status is 201; `pageInfo.total` is 10 again. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-04 — Refuse access to the portfolio of another user

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: none; risk uplift: RK-03 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | error guessing, equivalence classes |
| Traceability | SRS §1.4 ASM-07, ASM-11, CON-09; §1.3 Access model; §5.5 EP-13 to EP-16, EP-18, EP-19 and convention 12; RK-03 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, U2, P-STD (§2.1) |

**Objective:** Verify that user U2 cannot read, change or delete the portfolio of user U1.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD (id P1ID); U2 owns no portfolio; both users hold valid Access JWTs.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | As U2, send GET /api/v1/portfolios/{P1ID}. | The status is 404. |
| 2 | As U2, send PATCH /api/v1/portfolios/{P1ID} with `{"name": "Renamed"}`. | The status is 404. |
| 3 | As U2, send DELETE /api/v1/portfolios/{P1ID}. | The status is 404. |
| 4 | As U2, send GET /api/v1/portfolios/{P1ID}/positions. | The status is 404. |
| 5 | As U2, send GET /api/v1/portfolios. | `items` is empty; `pageInfo.total` is 0. |
| 6 | As U1, send GET /api/v1/portfolios/{P1ID}. | The status is 200; the name is unchanged; P-STD still holds two positions. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-05 — Rename a portfolio and read it back

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: none; risk uplift: none |
| Type / Level | Functional / API |
| Technique | equivalence classes |
| Traceability | SRS §2.3 FR-05 (read and update); §5.5 EP-14, EP-15, EP-13 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1 with one portfolio (§2.1) |

**Objective:** Verify the update and read operations of the portfolio CRUD.

Preconditions:
1. Database reset to the seed state; U1 owns one portfolio `Crypto Growth` (id PID).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send PATCH /api/v1/portfolios/{PID} with `{"name": "Long Term"}`. | The status is 200; the body name is `Long Term`. |
| 2 | Send GET /api/v1/portfolios/{PID}. | The status is 200; the name is `Long Term`; `createdAt` is unchanged. |
| 3 | Send GET /api/v1/portfolios. | The list holds one portfolio named `Long Term`. |
| 4 | Send PATCH /api/v1/portfolios/{PID} with `{"name": ""}`. | A validation error status is returned. |
| 5 | Send GET /api/v1/portfolios/{PID}. | The name is still `Long Term`. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-06 — Delete a portfolio after the user confirms the warning

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: Must (US-13 S1); risk uplift: none |
| Type / Level | Functional / System |
| Technique | state transition |
| Traceability | SRS §3.2 US-13 (scenario 1); §5.4 BR-14; §2.3 FR-05; §5.5 EP-16 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that a confirmed deletion removes the portfolio and its positions from the UI and the database.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns P-STD (id PID, two positions).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the portfolio P-STD and click "Delete Portfolio". | A confirmation modal with a warning opens. |
| 2 | Confirm the modal. | The portfolio disappears from the Portfolio List page. |
| 3 | Send GET /api/v1/portfolios/{PID} as U1. | The status is 404. |
| 4 | Query the database for the portfolio and for its positions. | No portfolio row and no position row exist for PID. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-07 — Keep the portfolio when the user cancels the deletion

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: Must (US-13 S2); risk uplift: none |
| Type / Level | Functional / System |
| Technique | state transition |
| Traceability | SRS §3.2 US-13 (scenario 2); §5.4 BR-14; §2.3 FR-05 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that cancelling the confirmation modal changes no data.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns P-STD (two positions).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the portfolio P-STD and click "Delete Portfolio". | The confirmation modal opens. |
| 2 | Click "Cancel". | The modal closes; the Portfolio Detail page stays open. |
| 3 | Query the database for the portfolio and its positions. | The portfolio row exists; two position rows exist; their values are unchanged. |
| 4 | Reload the Portfolio List page. | P-STD is listed. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-08 — Delete all positions together with the portfolio

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: Must (US-13 S3); risk uplift: none |
| Type / Level | Integration / API |
| Technique | state transition, oracle |
| Traceability | SRS §3.2 US-13 (scenario 3); §5.4 BR-14; §5.3 Position; §5.5 EP-16 |
| Open-issue tags | OI-12 — the fate of analyses, reports and thresholds on deletion is undefined |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1 with five positions, a second portfolio P-STD for U1 (§2.1) |

**Objective:** Verify that deleting a portfolio with 5 positions removes exactly those 5 position rows.

Preconditions:
1. Database reset to the seed state; U1 owns portfolio PDEL with 5 open positions and portfolio P-STD with 2 positions.
2. One risk analysis, one report and one alert threshold exist for PDEL.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Count the position rows of PDEL and of P-STD in the database. | PDEL has 5; P-STD has 2. |
| 2 | Send DELETE /api/v1/portfolios/{PDEL}. | The status is 204. |
| 3 | Count the position rows of PDEL. | The count is 0. |
| 4 | Count the position rows of P-STD. | The count is 2; their values are unchanged. |
| 5 | Observation (record, not pass/fail): count the analysis, report and threshold rows of PDEL. | The SRS leaves their fate open (OI-12); record the counts. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-09 — Add a stock position to a portfolio

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-06); scenario: Must (US-05 S1); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes |
| Traceability | SRS §3.2 US-05 (scenario 1); §2.3 FR-06; §5.5 EP-17, EP-18, EP-19 |
| Open-issue tags | none |
| Suites | Smoke / P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, one empty portfolio (§2.1) |

**Objective:** Verify that a user can add the stock AAPL with quantity 10 and purchase price 180.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns one empty portfolio.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the empty portfolio and open the Add Position screen. | The form shows an asset search, a quantity field and a purchase price field. |
| 2 | Search for the ticker `AAPL` and select it. | AAPL appears in the search result and is selected. |
| 3 | Enter quantity `10` and purchase price `180`, then save. | AAPL is added to the holding list. |
| 4 | Read the total initial value of the AAPL row. | The value is 1,800.00 (10 × 180.00). |
| 5 | Send GET /api/v1/portfolios/{portfolioId}/positions. | The status is 200; one item with `quantity` 10, `purchasePrice` 180 and `status` `open`. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-10 — Add a crypto position and trigger the initial valuation

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-06); scenario: Must (US-05 S2); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes |
| Traceability | SRS §3.2 US-05 (scenario 2); §2.3 FR-06; §5.5 EP-18; §2.3 FR-07 design note "Quote service" |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, one empty portfolio, QS-1 (§2.1, §2.2) |

**Objective:** Verify that a user can add BTC with quantity 0.5 at 60,000 and that the initial valuation is fetched.

Preconditions:
1. Database reset to the seed state; U1 owns one empty portfolio; the cache is flushed; the mock call counter for BTC is 0.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Add Position screen and select the cryptocurrency `BTC`. | BTC is selected. |
| 2 | Enter quantity `0.5` and purchase price `60000`, then submit. | BTC is added to the portfolio. |
| 3 | Read the total initial value of the BTC row. | The value is 30,000.00 (0.5 × 60,000.00). |
| 4 | Read the call counter for BTC on the mock-market-data service. | The counter is 1 or more (the initial valuation fetch ran). |
| 5 | Send GET /api/v1/portfolios/{portfolioId}/positions. | The BTC item has `currentPrice` 66000 (QS-1) and `marketValue` 33000. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-11 — Refuse zero and negative quantity and price and accept the smallest positive value

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-06, FR-20); scenario: Must (US-05 S3); risk uplift: RK-04 (High impact, uplift to P1) |
| Type / Level | Functional / System |
| Technique | boundary values, equivalence classes |
| Traceability | SRS §3.2 US-05 (scenario 3); §5.4 BR-08; §2.3 FR-06; §2.7 FR-20; §8 Appendix D schema PositiveDecimal; §5.5 EP-18; RK-04 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, one empty portfolio (§2.1) |

**Objective:** Verify that quantity and purchase price must be greater than zero.

Preconditions:
1. Database reset to the seed state; U1 owns one empty portfolio.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | In the Add Position form, enter AAPL, quantity `-1` and price `180`, then submit. | The page shows "Values must be greater than zero"; no position is created. |
| 2 | Enter quantity `10` and price `-180`, then submit. | The page shows "Values must be greater than zero"; no position is created. |
| 3 | Enter quantity `0` and price `180`, then submit. | The page shows "Values must be greater than zero"; no position is created. |
| 4 | Enter quantity `10` and price `0`, then submit. | The page shows "Values must be greater than zero"; no position is created. |
| 5 | Send POST /api/v1/portfolios/{portfolioId}/positions with quantity `0`, then with `-1`, then with `abc`. | Each request returns a validation error status (400 or 422); no position is created. |
| 6 | Send the same request with quantity `0.00000001` and price `180`. | The status is 201; one position exists with quantity 0.00000001. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-12 — Refuse other asset classes and a currency field

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Won't (OOS-07, OOS-08); scenario: none; risk uplift: none |
| Type / Level | Functional / API |
| Technique | error guessing |
| Traceability | SRS §1.5 OOS-07, OOS-08; §1.4 ASM-02; §5.5 EP-17, EP-18; §8 Appendix D (AssetClassFilter, PositionCreate) |
| Open-issue tags | none |
| Suites | Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, one empty portfolio (§2.1) |

**Objective:** Verify the negative checks for other asset classes and for multi-currency values.

Preconditions:
1. Database reset to the seed state; U1 owns one empty portfolio.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send GET /api/v1/assets?query=AAPL&assetClass=bond. | A validation error status (400) is returned; no asset list is returned. |
| 2 | Send GET /api/v1/assets?query=AAPL&assetClass=stock. | The status is 200. |
| 3 | Send POST /api/v1/portfolios/{portfolioId}/positions with a valid body plus the member `currency` set to `EUR`. | A validation error status is returned (unknown member); no position is created. |
| 4 | Open the Add Position screen. | The form has no currency selector; values are shown in US dollars. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-13 — Serve quotes from the cache within the TTL and fall back to the last known price on outage

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Should (FR-07); scenario: none; risk uplift: RK-06 (High impact, uplift to P1), RK-10 (Medium impact, uplift to P2) |
| Type / Level | Integration / API |
| Technique | decision table, state transition |
| Traceability | SRS §2.3 FR-07 and design note "Quote service"; §5.4 BR-09; §1.4 CON-02, DEP-01; §5.5 EP-19; RK-06; RK-10 |
| Open-issue tags | OI-01 — FR-07 is Should although Must items depend on it; OI-11 — the maximum quote age is undefined |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK and MQ-DOWN, controlled clock; CFG: CFG-QUOTE-TTL = set in run header |
| Test data | U1, P-STD, QS-1, QS-2 (§2.1, §2.2) |

**Objective:** Verify cache hits, expiry by TTL and the stale flag during a provider outage.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the cache is flushed; the mock serves QS-1; call counters are 0.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send GET /api/v1/portfolios/{portfolioId}/positions. | The status is 200; `stale` is false; the provider call counter is N1 (1 or more). |
| 2 | Send the same request again within CFG-QUOTE-TTL. | The counter is still N1 (served from the cache); `asOf` is unchanged. |
| 3 | Set the mock prices to QS-2. Set the clock to the time of step 1 plus CFG-QUOTE-TTL plus 1 s. Send the request. | The counter is greater than N1; `currentPrice` values are AAPL 190 and BTC 70000. |
| 4 | Switch the mock to MQ-DOWN. Advance the clock by CFG-QUOTE-TTL plus 1 s. Send the request. | The status is 200; `stale` is true; `currentPrice` values are still AAPL 190 and BTC 70000; `asOf` is the time of step 3. |
| 5 | Switch the mock to MQ-OK. Advance the clock by CFG-QUOTE-TTL plus 1 s. Send the request. | `stale` is false; `asOf` is newer than step 3. |

Postconditions / cleanup: Reset the clock, flush the cache and reset the database.
Dependencies: none
Execution status: Not run

### TC-PORT-14 — Tag portfolios by strategy and filter the list by tag

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Could (FR-08); scenario: none; risk uplift: none |
| Type / Level | Functional / API |
| Technique | equivalence classes |
| Traceability | SRS §2.3 FR-08; §5.5 EP-12, EP-13, EP-15; §8 Appendix D (StrategyTag) |
| Open-issue tags | none |
| Suites | Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1 (§2.1) |

**Objective:** Verify that strategy tags can be set, changed and used as a list filter.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns no portfolio.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST /api/v1/portfolios with the name `Alpha` and `strategyTags` `["long-term"]`. | The status is 201; the body holds the tag `long-term`. |
| 2 | Send POST /api/v1/portfolios with the name `Beta` and `strategyTags` `["speculative"]`. | The status is 201. |
| 3 | Send GET /api/v1/portfolios?strategyTag=long-term. | `items` holds `Alpha` only. |
| 4 | Send PATCH on `Beta` with `strategyTags` `["long-term"]`, then repeat step 3. | `items` holds `Alpha` and `Beta`. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

## 3.3 Module POS

### TC-POS-01 — Show market value and Unrealized PnL for each open position

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-09); scenario: Must (US-06 S1); risk uplift: RK-01 (High impact, uplift to P1) |
| Type / Level | Functional / System |
| Technique | oracle, equivalence classes |
| Traceability | SRS §3.2 US-06 (scenario 1); §2.4 FR-09 and design note "Calculations"; §5.5 EP-19; RK-01 |
| Open-issue tags | OI-11 — the maximum quote age is undefined; CFG-QUOTE-TTL is used |
| Suites | Smoke / P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: CFG-QUOTE-TTL = set in run header |
| Test data | U1, P-STD, QS-2; expected values in §2.4 (FX-1) |

**Objective:** Verify the per-position market value and Unrealized PnL against hand-checked values.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD (AAPL 10 at 180.00; BTC 0.5 at 60,000.00); the cache is flushed; the mock serves QS-2.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the positions dashboard of P-STD. | The dashboard lists AAPL and BTC. |
| 2 | Read the AAPL row. | Market value 1,900.00; Unrealized PnL +100.00; +5.56%. |
| 3 | Read the BTC row. | Market value 35,000.00; Unrealized PnL +5,000.00; +16.67%. |
| 4 | Send GET /api/v1/portfolios/{portfolioId}/positions. | AAPL: `currentPrice` 190, `marketValue` 1900, `unrealizedPnl` 100; BTC: `currentPrice` 70000, `marketValue` 35000, `unrealizedPnl` 5000; amounts equal to 2 decimals, percentages equal to 2 decimals. |
| 5 | Read the call counters of the mock-market-data service. | Each of AAPL and BTC was requested at least once. |

Postconditions / cleanup: Reset the database and the cache.
Dependencies: none
Execution status: Not run

### TC-POS-02 — Update the portfolio header after a price change

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-09); scenario: Must (US-06 S3); risk uplift: RK-01 (High impact, uplift to P1) |
| Type / Level | Functional / System |
| Technique | oracle, state transition |
| Traceability | SRS §3.2 US-06 (scenario 3); §2.4 FR-09; §5.5 EP-19 (`summary`); RK-01; plan §6.4 example |
| Open-issue tags | OI-11 — the maximum quote age is undefined |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, controlled clock; CFG: CFG-QUOTE-TTL = set in run header |
| Test data | U1, P-STD, QS-1, QS-2; expected values in §2.4 (FX-1, FX-2) |

**Objective:** Verify that the aggregate market value and the total Unrealized PnL follow the current prices.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the cache is flushed; the mock serves QS-1.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the positions dashboard of P-STD. | The header shows total market value 34,500.00 and Unrealized PnL +2,700.00 (+8.49%). |
| 2 | Set the mock prices to QS-2 (BTC 70,000.00; AAPL 190.00). | The mock accepts the change. |
| 3 | Advance the clock by CFG-QUOTE-TTL plus 1 s and reload the page. | The header shows total market value 36,900.00 and Unrealized PnL +5,100.00 (+16.04%). |
| 4 | Add the market values of the rows. | 1,900.00 + 35,000.00 = 36,900.00; this equals the header. |
| 5 | Send GET /api/v1/portfolios/{portfolioId}/positions. | `summary.totalMarketValue` is 36900; `summary.totalUnrealizedPnl` is 5100. |

Postconditions / cleanup: Reset the clock, the cache and the database.
Dependencies: none
Execution status: Not run

### TC-POS-03 — Show the last cached price with the delayed indicator when the quote service is down

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-09); scenario: Must (US-06 S2); risk uplift: RK-01 (High impact, uplift to P1), RK-06 (High impact, uplift to P1) |
| Type / Level | Integration / System |
| Technique | decision table |
| Traceability | SRS §3.2 US-06 (scenario 2); §5.4 BR-09; §1.4 DEP-01; §5.5 EP-19 (`stale`, `asOf`); RK-01; RK-06 |
| Open-issue tags | OI-01 — a manual-price fallback is not defined; OI-11 — the maximum quote age is undefined |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK then MQ-DOWN, controlled clock; CFG: CFG-QUOTE-TTL = set in run header |
| Test data | U1, P-STD, QS-1; expected values in §2.4 (FX-2) |

**Objective:** Verify the decision-table case: quote unavailable, cache warm.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the cache is flushed; the mock serves QS-1 in mode MQ-OK.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the positions dashboard of P-STD. | The header shows 34,500.00 and +2,700.00 (+8.49%); no delayed indicator is shown. |
| 2 | Switch the mock to MQ-DOWN. | The mock refuses quote requests. |
| 3 | Advance the clock by CFG-QUOTE-TTL plus 1 s and reload the page. | The rows show the cached prices AAPL 150.00 and BTC 66,000.00; the header still shows 34,500.00. |
| 4 | Look for the indicator. | The text "Data delayed / cached" is visible. |
| 5 | Send GET /api/v1/portfolios/{portfolioId}/positions. | The status is 200; `stale` is true; `asOf` is the time of step 1. |

Postconditions / cleanup: Reset the clock, the cache and the database.
Dependencies: none
Execution status: Not run

### TC-POS-04 — Record the behavior when the quote service is down and the cache is empty

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-09); scenario: Must (US-06 S2); risk uplift: RK-01 (High impact, uplift to P1), RK-06 (High impact, uplift to P1) |
| Type / Level | Integration / System |
| Technique | decision table |
| Traceability | SRS §3.2 US-06 (scenario 2); §5.4 BR-09, BR-16; §1.4 DEP-01; §5.5 EP-19; RK-01; RK-06 |
| Open-issue tags | OI-01 — a manual-price fallback is not defined; OI-11 — the maximum quote age is undefined |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-DOWN; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify the decision-table case: quote unavailable, cache cold, without a crash or a raw trace.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the cache is flushed; the mock is in mode MQ-DOWN from the start.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the positions dashboard of P-STD. | The page opens; no raw technical trace is shown (BR-16). |
| 2 | Send GET /api/v1/portfolios/{portfolioId}/positions. | The response is not HTTP 500; any error body is `application/problem+json` without a stack trace. |
| 3 | Observation (record, not pass/fail): record what the dashboard shows for prices, market values and the header. | The SRS defines the cached-price fallback only (BR-09) and not the cold-cache result (OI-01); record the behavior. |
| 4 | Observation (record, not pass/fail): record whether a "Data delayed / cached" indicator or another notice is shown. | Record the text. |

Postconditions / cleanup: Reset the database and the cache.
Dependencies: none
Execution status: Not run

### TC-POS-05 — Calculate crypto values with 8 decimal places in exact decimal arithmetic

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-09); scenario: none; risk uplift: RK-01 (High impact, uplift to P1) |
| Type / Level | Functional / API |
| Technique | oracle, boundary values |
| Traceability | SRS §2.4 FR-09 design note "Precision"; §8 Appendix D (Decimal); §5.5 EP-19; RK-01 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, P-DEC (§2.1); expected values in §2.4 (FX-3) |

**Objective:** Verify that values for a quantity with 8 decimal places are exact and not rounded by binary floating point.

Preconditions:
1. Database reset to the seed state; U1 owns P-DEC (BTC 0.12345678 at 60,000.00); the cache is flushed; the mock serves BTC 70,000.00.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send GET /api/v1/portfolios/{portfolioId}/positions. | The status is 200; `quantity` equals 0.12345678 as a decimal. |
| 2 | Read `marketValue` and compare it as a decimal number. | It equals 8641.9746 exactly (0.12345678 × 70,000.00). |
| 3 | Read `unrealizedPnl` and compare it as a decimal number. | It equals 1234.5678 exactly (8641.9746 − 7407.4068). |
| 4 | Read `unrealizedPnlPercent`. | It equals 16.67 to 2 decimals. |
| 5 | Open the positions dashboard. | The row shows market value 8,641.97; Unrealized PnL +1,234.57; +16.67%. |

Postconditions / cleanup: Reset the database and the cache.
Dependencies: none
Execution status: Not run

### TC-POS-06 — Calculate a gain, a loss and a zero result for Unrealized PnL

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-09); scenario: none; risk uplift: RK-01 (High impact, uplift to P1) |
| Type / Level | Functional / API |
| Technique | equivalence classes, oracle |
| Traceability | SRS §2.4 FR-09 design note "Calculations"; §5.5 EP-19; RK-01 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, controlled clock; CFG: CFG-QUOTE-TTL = set in run header |
| Test data | U1, P-STD, QS-1; expected values in §2.4 (FX-2) |

**Objective:** Verify the sign and the percentage of Unrealized PnL for a gain, a loss and a zero result.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the cache is flushed; the mock serves QS-1 (AAPL 150.00; BTC 66,000.00).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send GET /api/v1/portfolios/{portfolioId}/positions. | AAPL (loss): `marketValue` 1500, `unrealizedPnl` -300, percent -16.67; BTC (gain): `marketValue` 33000, `unrealizedPnl` 3000, percent 10.00. |
| 2 | Set the mock price of AAPL to 180.00. Advance the clock by CFG-QUOTE-TTL plus 1 s. Send the request. | AAPL (zero): `marketValue` 1800, `unrealizedPnl` 0, percent 0.00. |
| 3 | Read `summary.totalUnrealizedPnl` from step 2. | It is 3000 (0 + 3,000.00) and the total market value is 34,800.00. |

Postconditions / cleanup: Reset the clock, the cache and the database.
Dependencies: none
Execution status: Not run

### TC-POS-07 — Record a partial closure of a single-lot position

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-10); scenario: Should (US-07 P1 (proposed)); risk uplift: none |
| Type / Level | Functional / System |
| Technique | oracle, state transition |
| Traceability | SRS §3.2 US-07 (proposed scenario P1); §2.4 FR-10 and design note "Calculations"; §5.5 EP-20, EP-21, EP-19 |
| Open-issue tags | OI-08 — the cost-basis method for partial closures is undefined; this case uses one lot only |
| Suites | Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, P-STD, QS-2 with AAPL 190.00; expected values in §2.4 (FX-4) |

**Objective:** Verify the open quantity and the realized PnL after a partial closure of one lot.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD with the single AAPL lot (10 at 180.00); the mock serves QS-2.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Close Position screen for AAPL and enter closed quantity `4`, closing price `200`. Submit. | The closure is accepted. |
| 2 | Send GET /api/v1/portfolios/{portfolioId}/positions/{positionId}/closures. | One entry: quantity 4, `closingPrice` 200, `realizedPnl` 80 (4 × (200.00 − 180.00)). |
| 3 | Send GET /api/v1/portfolios/{portfolioId}/positions?status=open. | AAPL has quantity 6 and status `open`. |
| 4 | Read the AAPL row on the dashboard. | Market value 1,140.00; Unrealized PnL +60.00; +5.56% (cost basis 6 × 180.00 = 1,080.00). |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-POS-08 — Record a full closure and keep the realized PnL

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-10); scenario: Should (US-07 P2 (proposed)); risk uplift: none |
| Type / Level | Functional / System |
| Technique | state transition, oracle |
| Traceability | SRS §3.2 US-07 (proposed scenario P2); §2.4 FR-10; §5.5 EP-20, EP-21, EP-19 |
| Open-issue tags | OI-08 — the cost-basis method for partial closures is undefined; this case uses one lot only |
| Suites | Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, P-STD; expected values in §2.4 (FX-4) |

**Objective:** Verify that closing the whole quantity marks the position closed and keeps its realized PnL.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD with the single AAPL lot (10 at 180.00); a closure of 4 at 200.00 is recorded.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Record a closure of quantity 6 at closing price 170.00 for AAPL. | The closure is accepted. |
| 2 | Send GET .../positions/{positionId}/closures. | Two entries; the new entry has `realizedPnl` -60 (6 × (170.00 − 180.00)); the sum of the entries is 20. |
| 3 | Send GET .../positions?status=open. | AAPL is not in the list; BTC is. |
| 4 | Send GET .../positions?status=closed. | AAPL is listed with status `closed`. |
| 5 | Open the positions dashboard. | AAPL is not in the open-positions view. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-POS-09 — Refuse a closure larger than the open quantity

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-10); scenario: Should (US-07 P3 (proposed)); risk uplift: none |
| Type / Level | Functional / API |
| Technique | boundary values |
| Traceability | SRS §3.2 US-07 (proposed scenario P3); §5.3 Position closure; §5.5 EP-20 |
| Open-issue tags | none |
| Suites | Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that an over-closure is refused and changes no data.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD with the single AAPL lot (10 at 180.00).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST .../positions/{positionId}/closures with quantity 12, closing price 200, a valid `closedAt`. | A validation error status is returned (EP-20 lists 422); the body is `application/problem+json`. |
| 2 | Send the same request with quantity 10.00000001. | The request is refused in the same way. |
| 3 | Send the same request with quantity 0. | The request is refused with a validation error status. |
| 4 | Send GET .../closures and GET .../positions?status=open. | The closure list is empty; AAPL has quantity 10 and status `open`. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-POS-10 — Accept only one of two simultaneous closures that together exceed the open quantity

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-10); scenario: none; risk uplift: none |
| Type / Level | Functional / API |
| Technique | error guessing |
| Traceability | SRS §2.4 FR-10; §5.3 Position closure ("closed quantity not above open quantity"); §5.5 EP-20 |
| Open-issue tags | OI-08 — the cost-basis method for partial closures is undefined; this case uses one lot only |
| Suites | Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD; expected values in §2.4 (FX-4) |

**Objective:** Verify that two parallel closures of 6 units on a position of 10 units cannot both succeed.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD with the single AAPL lot (10 at 180.00).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send two POST .../closures requests at the same moment, each with quantity 6 and closing price 200. | Exactly one response has the status 201; the other is refused with a validation error status. |
| 2 | Send GET .../closures. | One entry exists: quantity 6; `realizedPnl` 120 (6 × (200.00 − 180.00)). |
| 3 | Send GET .../positions?status=open. | AAPL has quantity 4. |
| 4 | Repeat steps 1 to 3 on a new position, five more times. | Each run ends with one closure and open quantity 4. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-POS-11 — Show the actual allocation of the portfolio

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Could (FR-11); scenario: none; risk uplift: none |
| Type / Level | Functional / System |
| Technique | oracle |
| Traceability | SRS §2.4 FR-11 and design note "Allocation"; §6.3 (FR-11 Out of Phase 1); §1.2 Position |
| Open-issue tags | OI-21 — FR-11 is proposed as Out of Phase 1; OI-06 — FR-11 has no user story; target entry is undefined. Blocked by DL-08 |
| Suites | Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: none |
| Test data | U1, P-STD, QS-2; expected values in §2.4 (FX-1) |

**Objective:** Verify the actual allocation percentages once the SRS defines where they are shown and how targets are entered.

Preconditions:
1. Blocked by DL-08: the SRS v0.2 gives no endpoint, no screen and no target-entry rule for FR-11.
2. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the screen that shows allocation [TBD — location not defined in the SRS (OI-21)]. | The actual allocation is BTC 94.85% and AAPL 5.15% (market value ÷ total market value; the sum is 100.00%). |
| 2 | Enter target percentages [TBD — the entry method is not defined (OI-21)]. | [TBD — the display of target versus actual is not defined (OI-21)]. |

Postconditions / cleanup: Reset the database.
Dependencies: Blocked by DL-08
Execution status: Not run

## 3.4 Module RISK

### TC-RISK-01 — Run an AI risk analysis on a populated portfolio

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-12, FR-13); scenario: Must (US-08 S1); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes, oracle |
| Traceability | SRS §3.2 US-08 (scenario 1); §2.5 FR-12, FR-13; §1.4 ASM-12; §5.5 EP-22, EP-24 |
| Open-issue tags | OI-03 — the 2 s and 10 s targets conflict; OI-09 — the risk methodology is undefined |
| Suites | Smoke / P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: CFG-LOOKBACK = set in run header; CFG-ANNUAL-N = set in run header |
| Test data | U1, P-STD, QS-2, S-DD, NARR-OK (§2.1, §2.2, §2.3) |

**Objective:** Verify that a click on "Run AI Risk Analysis" returns metrics, calls the LLM and renders the result.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2 and the S-DD history; the mock-llm request log is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the positions dashboard of P-STD and click "Run AI Risk Analysis". | The analysis starts. |
| 2 | Observation (record, not pass/fail): measure the time from the click to the display of the metrics. | The 2 s target applies to this stage only under ASM-12 (OI-03); record the time against 2.0 s. |
| 3 | Send POST /api/v1/portfolios/{portfolioId}/risk-analyses. | The status is 201; `metrics` holds `volatility`, `concentration`, `historicalDrawdown` and `asOf`; `narrativeStatus` is `pending`. |
| 4 | Read `metrics.concentration.largestWeight`. | It equals 94.85 to 2 decimals (percent; FX-1). |
| 5 | Poll GET .../risk-analyses/{analysisId} until `narrativeStatus` is not `pending`. | The final value is `completed`; `narrative` holds the sections of NARR-OK. |
| 6 | Read the mock-llm request log. | One request per started analysis; each request holds `volatility` and `concentration` values. |
| 7 | Observation (record, not pass/fail): record the time from the click to the rendered narrative. | The bound is 10 s (OI-03); record the time against 10.0 s. |

Postconditions / cleanup: Reset the database and empty the mock-llm log.
Dependencies: none
Execution status: Not run

### TC-RISK-02 — Compare concentration, drawdown and volatility with hand-checked and oracle values

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-12); scenario: none; risk uplift: RK-01 (High impact, uplift to P1) |
| Type / Level | Functional / API |
| Technique | oracle, boundary values |
| Traceability | SRS §2.5 FR-12 and design note "Metrics"; §1.6.1 Concentration, Drawdown, Volatility, Herfindahl–Hirschman Index; §5.5 EP-22; RK-01 |
| Open-issue tags | OI-09 — the look-back window, the annualization factor, the sign convention and N for the top-N share are undefined |
| Suites | P1 regression / Full |
| Automation | Script, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: CFG-LOOKBACK = set in run header; CFG-ANNUAL-N = set in run header; CFG-TOP-N = set in run header |
| Test data | U1, P-STD, QS-2, S-DD, flat; expected values in §2.4 (FX-1, FX-5) |

**Objective:** Verify the computed risk metrics against fixture values and the independent volatility script.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2.
2. The oracle script under `tests/oracle/` runs with the same CFG-LOOKBACK and CFG-ANNUAL-N as the system.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Set the mock history to `flat`. Send POST .../risk-analyses. | `metrics.volatility` equals 0.00 and `metrics.historicalDrawdown` equals 0.00 (all returns are zero). |
| 2 | Set the mock history to S-DD. Send POST .../risk-analyses. | `concentration.largestWeight` is 94.85; `herfindahlHirschmanIndex` is 0.9023 to 4 decimals if returned as a fraction. |
| 3 | Compare `metrics.historicalDrawdown` with 20.27 in magnitude (FX-5). | The magnitude equals 20.27 when CFG-LOOKBACK covers all 5 observations. |
| 4 | Observation (record, not pass/fail): record the sign of `historicalDrawdown` and the scale of the Herfindahl–Hirschman Index. | The sign convention and the scale are not fixed (OI-09); record them. |
| 5 | Observation (record, not pass/fail): run the oracle script on S-DD and compare it with `metrics.volatility` to 2 decimals. | The method is not fixed (OI-09); record both values and the difference. |
| 6 | Observation (record, not pass/fail): record `concentration.topNWeightShare` and the value of N. | N is not fixed (OI-09); record both. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RISK-03 — Send only aggregated metrics to the LLM provider

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-12); scenario: none; risk uplift: RK-05 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | error guessing, oracle |
| Traceability | SRS §2.5 FR-12 and design note "LLM contract"; §1.4 ASM-04; §1.1 (Trust and security); RK-05 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK with request capture; CFG: none |
| Test data | U1, PW-STD, canary position values (§2.1) |

**Objective:** Verify that the request to the LLM contains no personal data, no credentials and no holding details.

Preconditions:
1. Database reset to the seed state; U1 owns the portfolio `Canary Portfolio` with AAPL quantity 7.31 at purchase price 142.37; U1 holds a valid Access JWT and Refresh Token; the mock-llm request log is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST .../risk-analyses and wait until `narrativeStatus` is `completed`. | The status is 201; the narrative is completed. |
| 2 | Read the captured request body of the mock-llm. | One request exists. |
| 3 | Search the captured request (body and headers) for the U1 email, the U1 user id, the name `Canary Portfolio`, the portfolio id and PW-STD. | None of these strings is found. |
| 4 | Search the captured request for the Access JWT, the Refresh Token and any `Authorization` header from the user. | None is found. |
| 5 | Search the captured request for `7.31` and `142.37`. | Neither value is found (metrics only). |
| 6 | Observation (record, not pass/fail): list the asset symbols or asset classes that the request contains. | The SRS does not say whether they may be sent; record the list. |

Postconditions / cleanup: Reset the database and empty the mock-llm log.
Dependencies: none
Execution status: Not run

### TC-RISK-04 — Disable the analysis for a portfolio without positions

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-12); scenario: Must (US-08 S2); risk uplift: none |
| Type / Level | Functional / System |
| Technique | decision table |
| Traceability | SRS §3.2 US-08 (scenario 2); §5.4 BR-10; §2.5 FR-12; §5.5 EP-22 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-OK; CFG: none |
| Test data | U1, P-EMPTY, P-STD (§2.1) |

**Objective:** Verify the decision-table case: analysis not possible for an empty portfolio.

Preconditions:
1. Database reset to the seed state; U1 owns P-EMPTY (no position); the mock-llm request log is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the positions dashboard of P-EMPTY. | The "Run AI Risk Analysis" button is disabled. |
| 2 | Hover the pointer over the button. | A tooltip shows "Add at least one asset to analyze risk". |
| 3 | Send POST /api/v1/portfolios/{portfolioId}/risk-analyses for P-EMPTY. | The request is refused (EP-22 lists 409); no analysis is created. |
| 4 | Read the mock-llm request log. | The log is empty. |
| 5 | Add one AAPL position to P-EMPTY and reload the dashboard. | The button is enabled. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RISK-05 — Abort the LLM call at the 10-second limit and show a retry prompt

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-13); scenario: Must (US-08 S3); risk uplift: RK-05 (High impact, uplift to P1) |
| Type / Level | Integration / API |
| Technique | boundary values, state transition |
| Traceability | SRS §3.2 US-08 (scenario 3); §5.4 BR-11; §1.4 DEP-02; §2.5 FR-13 design note; §5.5 EP-22, EP-24; RK-05 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-SLOW, log-sink; CFG: CFG-ML-SLOW-DELAY = set in run header (above 11 s) |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that a slow LLM ends in a safe timeout, a retry prompt and a logged event.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the log-sink is empty; the mock-llm runs in mode ML-SLOW.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST .../risk-analyses and record the time T1 of the start of the narrative stage. | The status is 201; `metrics` are present; `narrativeStatus` is `pending`. |
| 2 | Poll GET .../risk-analyses/{analysisId} and record the time T2 at which `narrativeStatus` changes. | The final value is `timedOut`; T2 − T1 is between 10.0 s and 11.0 s. |
| 3 | Check the response body of step 2. | It holds no stack trace and no raw provider error. |
| 4 | Open the analysis in the UI. | The metrics stay visible; a retry prompt is shown. |
| 5 | Read the log-sink. | One entry for the LLM timeout exists with the correlation ID of the request. |
| 6 | Switch the mock-llm to ML-OK and click the retry control. | A new analysis ends with `narrativeStatus` `completed`. |

Postconditions / cleanup: Reset the database; empty the log-sink and the mock-llm log.
Dependencies: none
Execution status: Not run

### TC-RISK-06 — Handle provider errors 5XX and 429 with bounded retries

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-13); scenario: none; risk uplift: RK-05 (High impact, uplift to P1) |
| Type / Level | Integration / API |
| Technique | equivalence classes, error guessing |
| Traceability | SRS §2.5 FR-13 design note "LLM contract" (bounded retries); §1.4 DEP-02, CON-02; §5.4 BR-16; §5.5 EP-22, EP-24; RK-05 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-5XX and ML-429 with request capture, log-sink; CFG: CFG-LLM-RETRIES = set in run header |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that provider errors end in a failed narrative without a crash, a raw trace or an unbounded retry loop.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the log-sink is empty; the mock-llm runs in mode ML-5XX.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST .../risk-analyses and poll the analysis until `narrativeStatus` is not `pending`. | The final value is `failed`; `metrics` are still present. |
| 2 | Count the requests in the mock-llm log. | The count is at most 1 plus CFG-LLM-RETRIES. |
| 3 | Check the analysis response and the UI. | No stack trace and no raw provider message is shown; a retry prompt or an error notice is shown. |
| 4 | Switch the mock-llm to ML-429 and repeat steps 1 to 3. | The same results hold. |
| 5 | Read the log-sink. | Entries exist for both failures with a correlation ID. |
| 6 | Observation (record, not pass/fail): record whether the retries wait for a provider retry hint. | The SRS does not define it; record the behavior. |

Postconditions / cleanup: Reset the database; empty the log-sink and the mock-llm log.
Dependencies: none
Execution status: Not run

### TC-RISK-07 — Open, probe and close the LLM circuit breaker

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-13); scenario: none; risk uplift: RK-05 (High impact, uplift to P1) |
| Type / Level | Integration / API |
| Technique | state transition |
| Traceability | SRS §2.5 FR-13 design note "LLM contract" (circuit breaker); §1.4 DEP-02; §5.5 EP-22, EP-24; RK-05 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-5XX then ML-OK, controlled clock; CFG: CFG-CB-THRESHOLD = set in run header; CFG-CB-OPEN-TIME = set in run header; CFG-LLM-RETRIES = set in run header |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify the breaker states closed, open and half-open.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the breaker is closed; the mock-llm runs in mode ML-5XX; its request log is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Run analyses until CFG-CB-THRESHOLD calls have failed. | Each analysis ends with `narrativeStatus` `failed`. |
| 2 | Record the mock-llm request count R1. Run one more analysis. | The analysis ends with `failed` and the count is still R1 (the breaker is open and no call is made). |
| 3 | Set the clock forward by CFG-CB-OPEN-TIME plus 1 s. Switch the mock to ML-5XX. Run one analysis. | The count rises by the calls of one probe; the analysis ends with `failed`; the breaker is open again. |
| 4 | Set the clock forward by CFG-CB-OPEN-TIME plus 1 s. Switch the mock to ML-OK. Run one analysis. | The count rises; the analysis ends with `completed`; the breaker is closed. |
| 5 | Run one more analysis. | The analysis ends with `completed`. |

Postconditions / cleanup: Reset the clock and the database; empty the mock-llm log.
Dependencies: none
Execution status: Not run

### TC-RISK-08 — Show a disclaimer next to the AI output and offer no trading or rebalancing

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-13); scenario: none; risk uplift: none |
| Type / Level | Functional / System |
| Technique | error guessing |
| Traceability | SRS §1.4 CON-01; §1.5 OOS-01, OOS-03, OOS-06; §2.5 FR-13; §2.6 FR-16 design note "Report anatomy"; §5.5 EP-34 |
| Open-issue tags | OI-17 — the legal review and the wording of the disclaimer are open |
| Suites | P1 regression / Full |
| Automation | Browser, Script |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD, NARR-OK (§2.1, §2.3) |

**Objective:** Verify that a disclaimer block is displayed with AI output and that the product has no trade or rebalancing function.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; an analysis with `completed` narrative exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the AI risk analysis result of P-STD. | A disclaimer block is displayed next to the AI narrative. |
| 2 | Observation (record, not pass/fail): record the disclaimer text. | The wording is pending legal review (OI-17); record the text. |
| 3 | Read the recommendations section. | The recommendations are plain text; the page offers no control that places an order or executes a rebalancing. |
| 4 | Send GET /api/v1/openapi.json and list the paths. | The 34 operations of SRS §5.5 are listed; none places an order, executes a rebalancing or manages trades. |
| 5 | Open every screen of SRS §5.2 and look for a control that trades or rebalances. | No such control exists. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RISK-09 — Refuse a malformed LLM response

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-13); scenario: none; risk uplift: none |
| Type / Level | Integration / API |
| Technique | error guessing, equivalence classes |
| Traceability | SRS §2.5 FR-13 design note "LLM contract" (schema-validated structured sections); §1.4 DEP-02; §5.4 BR-16; §5.5 EP-24 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-BAD, log-sink; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that output that fails the schema is never shown and ends the narrative as failed.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the log-sink is empty; the mock-llm runs in mode ML-BAD.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST .../risk-analyses and poll the analysis until `narrativeStatus` is not `pending`. | The final value is `failed`; `narrative` is absent. |
| 2 | Open the analysis in the UI. | The page shows no raw model output; the metrics stay visible; an error notice or a retry prompt is shown. |
| 3 | Check the analysis response. | It holds no stack trace (BR-16). |
| 4 | Read the log-sink. | One entry for the failed validation exists with a correlation ID. |

Postconditions / cleanup: Reset the database; empty the log-sink.
Dependencies: none
Execution status: Not run

### TC-RISK-10 — Display only computed figures when the LLM states different figures

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-13); scenario: none; risk uplift: RK-05 (High impact, uplift to P1) |
| Type / Level | Integration / System |
| Technique | oracle, error guessing |
| Traceability | SRS §1.4 ASM-05; §2.5 FR-13 design note "LLM contract" (figures rendered from computed metrics); §5.5 EP-24; RK-05 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-HALLU; CFG: none |
| Test data | U1, P-STD, QS-2; expected values in §2.4 (FX-1) |

**Objective:** Verify that every displayed figure comes from the deterministic calculation and not from LLM text.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2; the mock-llm runs in mode ML-HALLU, which states figures that differ from the computed ones.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST .../risk-analyses and poll the analysis until `completed`. | `metrics.concentration.largestWeight` is 94.85 (the computed value). |
| 2 | Open the analysis in the UI. | The metrics area shows 94.85% for the largest weight and 36,900.00 for the total market value. |
| 3 | Compare the figures in the metrics area with the figures stated in the mock narrative. | No figure in the metrics area equals a figure stated by the mock-llm. |
| 4 | Observation (record, not pass/fail): record whether figures in the narrative prose are shown, replaced or flagged. | The SRS fixes the source of figures and not the handling of prose; record the behavior. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RISK-11 — Display the AI explanation of a mixed-asset portfolio in structured sections

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-13); scenario: Must (US-09 S1, US-09 S2, US-09 S3); risk uplift: none |
| Type / Level | UI / System |
| Technique | equivalence classes |
| Traceability | SRS §3.2 US-09 (scenarios 1 to 3); §2.5 FR-13 design note "LLM contract"; §5.5 EP-24 |
| Open-issue tags | OI-02 — correlation and cross-asset figures are not in the FR-12 metric list |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD (stock and crypto), NARR-OK (§2.1, §2.3) |

**Objective:** Verify the sections, the cross-asset content and the formatting of the narrative.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD (AAPL and BTC); an analysis with `completed` narrative exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the analysis result of P-STD. | Text sections for concentration, correlations and volatility are shown. |
| 2 | Look for the cross-asset section. | A section on cross-asset balance and market exposure is shown. |
| 3 | Check the headings. | Each section has a heading. |
| 4 | Check the recommendations. | They are shown as a bulleted list. |
| 5 | Read the risk-level indicator. | It shows `High` (the value of NARR-OK); it is one of Low, Medium or High. |
| 6 | Observation (record, not pass/fail): record whether the cross-asset section contains figures. | Correlation and cross-asset figures are not defined (OI-02); record the content. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RISK-12 — Check the alert threshold range at 0 and 100 percent

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-14); scenario: Should (US-14 P3 (proposed)); risk uplift: none |
| Type / Level | Functional / API |
| Technique | boundary values |
| Traceability | SRS §3.2 US-14 (proposed scenario P3); §2.5 FR-14; §5.5 EP-25; §8 Appendix D (AlertThresholdCreate) |
| Open-issue tags | none |
| Suites | Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that only thresholds from 0 to 100 percent are accepted.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD with no threshold.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST .../alert-thresholds with `type` `maxDrawdown` and `value` -0.01. | A validation error status (400 or 422) is returned. |
| 2 | Send the request with `value` 0. | The status is 201. |
| 3 | Send the request with `value` 100. | The status is 201. |
| 4 | Send the request with `value` 100.01. | A validation error status is returned. |
| 5 | Send the request with `value` `abc`. | A validation error status is returned. |
| 6 | Send GET .../alert-thresholds. | Exactly two thresholds exist (values 0 and 100). |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RISK-13 — Set, read, change and remove an alert threshold

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-14); scenario: Should (US-14 P1 (proposed)); risk uplift: none |
| Type / Level | Functional / System |
| Technique | state transition |
| Traceability | SRS §3.2 US-14 (proposed scenario P1); §2.5 FR-14; §5.5 EP-25 to EP-28 |
| Open-issue tags | OI-04 — the channel that notifies a breach is undefined (breach behavior is a proposed addition) |
| Suites | Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that a maximum drawdown threshold of 20 percent is saved for a portfolio and can be managed.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD with no threshold.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | On the Alert Thresholds screen of P-STD, set a maximum drawdown threshold of 20 and save. | The screen lists the threshold `maxDrawdown` 20. |
| 2 | Send GET .../alert-thresholds. | One threshold: `type` `maxDrawdown`, `value` 20. |
| 3 | Send PATCH .../alert-thresholds/{thresholdId} with `value` 25. | The status is 200; `value` is 25. |
| 4 | Send POST with `type` `concentration` and `value` 60. | The status is 201; two thresholds exist. |
| 5 | Send DELETE .../alert-thresholds/{thresholdId} for the `maxDrawdown` threshold. | The status is 204; one threshold remains. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RISK-14 — List past analysis runs as an audit trail

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Could (FR-15); scenario: none; risk uplift: none |
| Type / Level | Functional / API |
| Technique | equivalence classes |
| Traceability | SRS §2.5 FR-15 and design note "Audit-trail record"; §5.5 EP-23; §8 Appendix D (RiskAnalysis) |
| Open-issue tags | none |
| Suites | Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK, ML-SLOW and ML-5XX; CFG: none |
| Test data | U1, U2, P-STD (§2.1) |

**Objective:** Verify that every analysis run is listed with its status and its record fields.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock-llm log is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Run one analysis with ML-OK, one with ML-SLOW and one with ML-5XX. | Three analyses are created. |
| 2 | Send GET /api/v1/portfolios/{portfolioId}/risk-analyses. | The status is 200; `pageInfo.total` is 3. |
| 3 | Check the `narrativeStatus` of the three items. | The values are `completed`, `timedOut` and `failed`, one each. |
| 4 | Check the fields of the `completed` item. | `createdAt`, `metrics`, `promptVersion`, `modelId` and `latencyMs` are present. |
| 5 | Send GET /api/v1/portfolios/{portfolioId}/risk-analyses as U2 (the portfolio belongs to U1). | The status is 404. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

## 3.5 Module RPT

### TC-RPT-01 — Generate the on-screen risk report from position and analysis data

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-16); scenario: Must (US-10 S1); risk uplift: none |
| Type / Level | Functional / System |
| Technique | oracle, equivalence classes |
| Traceability | SRS §3.2 US-10 (scenario 1); §2.6 FR-16 and design note "Report anatomy"; §1.4 CON-01; §5.5 EP-29 |
| Open-issue tags | none |
| Suites | Smoke / P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD, QS-2, S-DD, NARR-OK; expected values in §2.4 (FX-1) |

**Objective:** Verify that "Generate Report" compiles all parts of the report from complete data.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2; an analysis with `completed` narrative exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open P-STD and click "Generate Report". | The on-screen report opens. |
| 2 | Check the report header. | It shows the portfolio name, the generation time and the data-freshness indicator. |
| 3 | Check the valuation summary. | Total market value 36,900.00; Unrealized PnL +5,100.00 (+16.04%). |
| 4 | Check the asset-distribution chart. | One chart is shown with the two assets AAPL and BTC. |
| 5 | Check the metrics table. | The table shows the largest weight 94.85 and the other metrics of the analysis. |
| 6 | Check the AI assessment. | The summary text of NARR-OK and the risk-level indicator `High` are shown; a disclaimer block is shown. |
| 7 | Send POST /api/v1/portfolios/{portfolioId}/reports. | The status is 201; `riskLevel` is `High`; `analysisId` is set; `content` is present. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RPT-02 — Draw the asset-distribution chart with the computed weights

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-16); scenario: none; risk uplift: none |
| Type / Level | Functional / System |
| Technique | oracle |
| Traceability | SRS §2.6 FR-16 ("visual asset distribution charts"); §1.6.1 Concentration; §5.5 EP-29 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, Manual |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK, controlled clock; CFG: CFG-QUOTE-TTL = set in run header |
| Test data | U1, P-STD, QS-1, QS-2; expected values in §2.4 (FX-1, FX-2) |

**Objective:** Verify that the chart segments equal the share of each asset in the total market value.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2; an analysis with `completed` narrative exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Generate the report and read the series of the chart from the page. | Two segments: BTC and AAPL. |
| 2 | Compare the segment values with the hand-checked weights. | BTC 94.85% (35,000.00 ÷ 36,900.00); AAPL 5.15% (1,900.00 ÷ 36,900.00); to 2 decimals. |
| 3 | Add the two segment values. | The sum is 100.00%. |
| 4 | Set the mock prices to QS-1. Advance the clock by CFG-QUOTE-TTL plus 1 s. Run a new analysis and generate a new report. | The chart shows BTC 95.65% (33,000.00 ÷ 34,500.00) and AAPL 4.35% (1,500.00 ÷ 34,500.00). |
| 5 | Look at the chart on screen. | Labels and segments are readable and do not overlap (visual check by the tester). |

Postconditions / cleanup: Reset the clock and the database.
Dependencies: none
Execution status: Not run

### TC-RPT-03 — Refresh the report after a new position is added

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-16); scenario: Must (US-10 S2); risk uplift: none |
| Type / Level | Functional / System |
| Technique | state transition, oracle |
| Traceability | SRS §3.2 US-10 (scenario 2); §2.6 FR-16; §5.5 EP-18, EP-22, EP-29 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK with request capture; CFG: none |
| Test data | U1, P-STD, QS-2; expected values in §2.4 (FX-6) |

**Objective:** Verify that "Refresh Report" recalculates all values and the AI feedback for the changed holdings.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2; a report R1 exists (total market value 36,900.00); the mock-llm request count is N.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Add the position AAPL quantity 5 at purchase price 190.00 to P-STD. | The position is added; AAPL now has two lots. |
| 2 | Click "Refresh Report". | The report is regenerated. |
| 3 | Check the valuation summary. | Total market value 37,850.00; Unrealized PnL +5,100.00 (+15.57%). |
| 4 | Check the chart. | BTC 92.47%; AAPL 7.53%. |
| 5 | Read the mock-llm request log. | The count is N plus 1 or more; the newest request holds the largest weight 92.47. |
| 6 | Check the AI assessment of the refreshed report. | It is the narrative of the new analysis. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RPT-04 — Ask for an analysis before a report when none exists

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-16); scenario: Must (US-10 S3); risk uplift: none |
| Type / Level | Functional / System |
| Technique | decision table |
| Traceability | SRS §3.2 US-10 (scenario 3); §5.4 BR-10, BR-13; §2.6 FR-16; §5.5 EP-29 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD, P-EMPTY (§2.1) |

**Objective:** Verify the decision table of analysis run or not and analysis possible or not for report creation.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD (no analysis run) and P-EMPTY (no position).

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open P-STD and try to view the full report. | The page prompts the user to run the AI risk analysis first. |
| 2 | Send POST .../reports for P-STD. | The request is refused (EP-29 lists 409); no report is created. |
| 3 | Send GET .../reports for P-STD. | `pageInfo.total` is 0. |
| 4 | Open P-EMPTY and try to view the full report. | No report is shown. Observation (record, not pass/fail): record the message; the SRS defines the prompt only for the case that no analysis was run. |
| 5 | Send POST .../reports for P-EMPTY. | The request is refused (409); no report is created. |
| 6 | Run an analysis for P-STD and send POST .../reports. | The status is 201. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RPT-05 — Export a generated report to PDF in English

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-17); scenario: Should (US-11 P1 (proposed)); risk uplift: none |
| Type / Level | Functional / System |
| Technique | oracle, equivalence classes |
| Traceability | SRS §3.2 US-11 (proposed scenario P1); §2.6 FR-17 and design note "PDF"; §5.5 EP-32; §1.4 DEP-06 |
| Open-issue tags | none |
| Suites | Full |
| Automation | Script, Browser |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD, QS-2; expected values in §2.4 (FX-1) |

**Objective:** Verify that the exported PDF holds the text, the chart and the metric table of the report.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2; the user language is English; a report exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the report and click "Export to PDF". | A PDF file downloads. |
| 2 | Send GET .../reports/{reportId}/pdf. | The status is 200; the content type is `application/pdf`. |
| 3 | Open the file with a PDF reader script. | The file opens and has 1 or more pages. |
| 4 | Extract the text of the file. | It contains the portfolio name, 36,900.00, 5,100.00 and 94.85. |
| 5 | Render the page that holds the chart to an image. | The chart is visible with the two segments (visual check by the tester). |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RPT-06 — Export a Russian report to PDF with Cyrillic glyphs

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-17); scenario: none; risk uplift: RK-08 (Medium impact, uplift to P2) |
| Type / Level | Localization / System |
| Technique | equivalence classes, oracle |
| Traceability | SRS §2.6 FR-17 and design note "PDF"; §1.4 DEP-06; §2.7 FR-21; §5.5 EP-11, EP-32; RK-08 |
| Open-issue tags | OI-13 — the localization of PDFs, AI narratives and logs is undefined |
| Suites | Full |
| Automation | Script, Manual |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD, QS-2 (§2.1, §2.2) |

**Objective:** Verify that a Russian report exports to PDF with embedded fonts and no missing Cyrillic glyphs.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; a report exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send PATCH /api/v1/users/me/settings with `locale` `ru`. | The status is 200; `locale` is `ru`. |
| 2 | Open the report in the UI and copy its headings. | The headings are in Russian. |
| 3 | Export the report with GET .../reports/{reportId}/pdf. | The status is 200; the content type is `application/pdf`. |
| 4 | List the fonts of the PDF with a PDF font listing script. | Every font is embedded. |
| 5 | Extract the text of the PDF and look for characters in the range U+0400 to U+04FF. | The extracted text contains the Russian headings copied in step 2; it contains no U+FFFD replacement character. |
| 6 | Render the pages to images and let a Russian-speaking reviewer inspect them. | No heading or value shows an empty box or a missing glyph. |
| 7 | Observation (record, not pass/fail): record the language of the AI narrative inside the PDF. | The SRS does not define it (OI-13); record the language. |

Postconditions / cleanup: Set `locale` back to `en`; reset the database.
Dependencies: none
Execution status: Not run

### TC-RPT-07 — Block the PDF export when no report exists

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-17); scenario: Should (US-11 P2 (proposed)); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes |
| Traceability | SRS §3.2 US-11 (proposed scenario P2); §2.6 FR-17; §5.5 EP-32 |
| Open-issue tags | none |
| Suites | Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that a portfolio without a report offers no PDF export.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; an analysis exists; no report exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the report view of P-STD. | The export control is disabled, or a click on it prompts the user to generate a report first. |
| 2 | Observation (record, not pass/fail): record which of the two behaviors occurs. | The SRS allows both; record the behavior. |
| 3 | Send GET .../reports/{reportId}/pdf with an unknown report id. | The status is 404. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-RPT-08 — List archived reports in reverse chronological order

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Could (FR-18); scenario: Could (US-15 P1 (proposed)); risk uplift: none |
| Type / Level | Functional / System |
| Technique | equivalence classes |
| Traceability | SRS §3.2 US-15 (proposed scenario P1); §2.6 FR-18; §5.5 EP-30 |
| Open-issue tags | none |
| Suites | Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK, controlled clock; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify the order and the fields of the report archive.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; three reports exist, generated at times T, T plus 1 h and T plus 2 h.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the report archive of P-STD. | Three entries are listed. |
| 2 | Check the order. | The newest report is first; the oldest is last. |
| 3 | Check each entry. | Each entry shows the generation date and the risk level. |
| 4 | Send GET .../reports. | `items` are in descending `createdAt` order; each item has `id`, `createdAt` and `riskLevel`. |

Postconditions / cleanup: Reset the clock and the database.
Dependencies: none
Execution status: Not run

### TC-RPT-09 — Open an archived report as it was generated

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Could (FR-18); scenario: Could (US-15 P2 (proposed)); risk uplift: none |
| Type / Level | Functional / System |
| Technique | state transition, oracle |
| Traceability | SRS §3.2 US-15 (proposed scenario P2); §2.6 FR-18 design note "Archive"; §5.5 EP-31 |
| Open-issue tags | none |
| Suites | Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD, QS-2; expected values in §2.4 (FX-1, FX-6) |

**Objective:** Verify that an archived report does not change when the holdings or prices change.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the mock serves QS-2; report R1 exists; its `content` is saved as C1.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Add the position AAPL quantity 5 at purchase price 190.00 and generate a second report R2. | R2 shows total market value 37,850.00. |
| 2 | Set the mock prices to QS-1. | The mock accepts the change. |
| 3 | Open R1 from the archive. | R1 shows total market value 36,900.00 and the chart BTC 94.85% and AAPL 5.15%. |
| 4 | Send GET .../reports/{R1} and compare `content` with C1. | The two are identical. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

## 3.6 Module SYS

### TC-SYS-01 — Write structured audit entries for a failed login and a password change

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-19); scenario: Must (US-16 S1); risk uplift: none |
| Type / Level | Functional / API |
| Technique | equivalence classes, oracle |
| Traceability | SRS §3.2 US-16 (scenario 1); §2.7 FR-19 and design note "Audit logging"; §1.4 ASM-08, DEP-05; §5.5 EP-02, EP-06 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | log-sink, mail-sink; CFG: none |
| Test data | U1, PW-STD, PW-NEW (§2.1) |

**Objective:** Verify that security events create structured log entries with the required fields.

Preconditions:
1. Database reset to the seed state; U1 exists; the log-sink and the mail-sink are empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST /api/v1/auth/login with the U1 email and a wrong password. Save the correlation ID of the response. | The status is 401. |
| 2 | Read the new log-sink entry. | It is one JSON object with a UTC timestamp, an event type, the user ID of U1, the client IP, the correlation ID of step 1 and an outcome. |
| 3 | Send POST /api/v1/auth/login with `nobody@example.com` and a wrong password. | The status is 401. |
| 4 | Read the new log-sink entry. | The entry has a timestamp, an event type, the client IP and an outcome; the user ID is absent or empty. |
| 5 | Request a password reset for U1 and confirm it with PW-NEW. | The confirmation status is 204. |
| 6 | Read the new log-sink entry for the password change. | The entry has a timestamp, the U1 user ID, the client IP and an event type that differs from the event type of step 2. |

Postconditions / cleanup: Empty the log-sink and the mail-sink; reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-02 — Log an unexpected server error without exposing a trace to the user

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-19); scenario: Must (US-16 S2); risk uplift: none |
| Type / Level | Integration / API |
| Technique | error guessing |
| Traceability | SRS §3.2 US-16 (scenario 2); §2.7 FR-19; §5.4 BR-16; §5.5 EP-13; §8 Appendix D (Problem responses) |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Browser |
| Environment | ENV-QA |
| Mocks / config | fault-injection hook, log-sink; CFG: none |
| Test data | U1 (§2.1) |

**Objective:** Verify that an injected HTTP 500 is logged with its trace and hidden from the user.

Preconditions:
1. Database reset to the seed state; U1 is logged in; the log-sink is empty.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Switch on the fault-injection hook for GET /api/v1/portfolios [TBD — the hook interface is not defined in the sources]. | The hook is active. |
| 2 | Send GET /api/v1/portfolios with the U1 token. | The status is 500; the body is `application/problem+json`. |
| 3 | Search the response body for a stack trace, a class name or a file path. | None is found. |
| 4 | Open the Portfolio List page in the UI. | A neutral error message is shown; no raw technical trace is visible. |
| 5 | Read the log-sink. | An entry exists with the stack trace, the request context and the correlation ID of step 2. |
| 6 | Switch off the hook and send the request again. | The status is 200. |

Postconditions / cleanup: Switch off the hook; empty the log-sink; reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-03 — Redact passwords, tokens and key material from all logs

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-19); scenario: Must (US-16 S3); risk uplift: RK-07 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | error guessing, oracle |
| Traceability | SRS §3.2 US-16 (scenario 3); §2.7 FR-19 and design note "Audit logging"; §5.4 BR-15; §1.4 DEP-05; RK-07 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | log-sink, mail-sink; CFG: none |
| Test data | CANARY-PW1, CANARY-PW2 (§2.1) |

**Objective:** Verify that none of the canary secrets appears in any log output.

Preconditions:
1. Database reset to the seed state; the log-sink is empty; the canary password CANARY-PW1 is `Canary1Alpha` and CANARY-PW2 is `Canary2Bravo`.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Register `canary@example.com` with CANARY-PW1. Log in and save the Access JWT and the Refresh Token cookie value. | The login status is 200. |
| 2 | Send a failed login with CANARY-PW2 for the same email. | The status is 401. |
| 3 | Request a password reset; read the reset token from the mail-sink. Confirm the reset with the token and CANARY-PW2. | The confirmation status is 204. |
| 4 | Log in again and enrol TOTP through POST /api/v1/auth/mfa/enrollments. Save the `secret`. | The status is 201. |
| 5 | Search all log-sink output and all service logs for CANARY-PW1, CANARY-PW2, the saved Access JWT, the Refresh Token value, the reset token and the TOTP secret. | None of the six strings is found. |
| 6 | Check the entries of steps 1 to 4. | The entries exist; the secret fields are replaced by a redaction marker. |

Postconditions / cleanup: Empty the log-sink and the mail-sink; reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-04 — Handle SQL injection probe strings as plain data

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-20); scenario: none; risk uplift: RK-04 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | error guessing |
| Traceability | SRS §2.7 FR-20 and design note "Validation"; §1.4 CON-06; RK-04 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | log-sink; CFG: none |
| Test data | U1, probe strings SQLI-1 to SQLI-4 (§2.1) |

**Objective:** Verify that SQL probe strings change no data and cause no database error.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns one portfolio; the row counts of all tables are saved as C0.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST /api/v1/auth/login with the email field set to each of SQLI-1 to SQLI-4. | Each response is a validation error or a login failure (400, 401 or 422); none is 500. |
| 2 | Send POST /api/v1/portfolios with the name set to each of SQLI-1 to SQLI-4. | Each request returns 201 with the name stored as the literal text, or a validation error; none is 500. |
| 3 | Send GET /api/v1/assets with the `query` parameter set to each of SQLI-1 to SQLI-4. | Each response is 200 with an empty or literal-match list, or a validation error; none is 500. |
| 4 | Send GET /api/v1/portfolios with the `strategyTag` parameter set to each of SQLI-1 to SQLI-4. | Each response is 200 with an empty list, or a validation error; none is 500. |
| 5 | Check every response body for database error text. | No database error text is shown. |
| 6 | Compare the row counts of all tables with C0 plus the portfolios created in step 2. | The counts match; no table lost or gained any other row. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-05 — Render cross-site scripting probe strings as inert text

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-20); scenario: none; risk uplift: RK-04 (High impact, uplift to P1) |
| Type / Level | Security / System |
| Technique | error guessing |
| Traceability | SRS §2.7 FR-20 and design note "Validation" (contextual output encoding); §1.4 CON-06; RK-04 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, API |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-OK; CFG: none |
| Test data | U1, probe strings XSS-1 to XSS-3 (§2.1) |

**Objective:** Verify that script probe strings never execute in the client.

Preconditions:
1. Database reset to the seed state; U1 is logged in; the browser has dialog capture and DOM inspection on.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Create a portfolio with the name XSS-1, then one with XSS-2 and one with XSS-3. | Each portfolio is rejected with a validation error, or stored as text. |
| 2 | Open the Portfolio List page. | No dialog opens; no script, image or link element exists in the DOM that was created from the input. |
| 3 | Open the portfolio detail, the report view and the alert threshold screen of each stored portfolio. | No dialog opens; the name appears as visible text. |
| 4 | Export a report of a stored portfolio to PDF. | The PDF holds the name as text. |
| 5 | Send GET /api/v1/portfolios. | The names are returned as plain strings in JSON. |
| 6 | Repeat steps 2 and 3 on the other supported browser. | The same results hold. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-06 — Validate payload members, types, lengths and sizes at the API boundary

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-20); scenario: none; risk uplift: RK-04 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | boundary values, equivalence classes |
| Traceability | SRS §2.7 FR-20 and design note "Validation"; §1.4 ASM-10; §8 Appendix D (RegisterRequest, PortfolioCreate); §5.5 EP-01, EP-12; RK-04 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API |
| Environment | ENV-QA |
| Mocks / config | none; CFG: CFG-REQUEST-LIMIT = set in run header |
| Test data | U1, EM-255, NAME-100, NAME-101 (§2.1) |

**Objective:** Verify allow-list validation: unknown members, wrong types, missing members, length limits and request size.

Preconditions:
1. Database reset to the seed state; U1 is logged in and owns no portfolio.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send POST /api/v1/auth/register with an extra member `isAdmin` set to true. | A validation error status (400 or 422) is returned; no user row exists. |
| 2 | Send POST /api/v1/portfolios with `{"name": 123}`. | A validation error status is returned. |
| 3 | Send POST /api/v1/portfolios with an empty JSON object. | A validation error status is returned. |
| 4 | Send POST /api/v1/portfolios with a name of 100 characters, then one of 101 characters. | The first status is 201; the second is a validation error status. |
| 5 | Send POST /api/v1/auth/register with an email of 255 characters. | A validation error status is returned. |
| 6 | Send POST /api/v1/portfolios with malformed JSON. | A 400 status is returned. |
| 7 | Send POST /api/v1/portfolios with a body larger than CFG-REQUEST-LIMIT. | The request is refused with a client error status; no portfolio is created. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-07 — Switch the UI to Russian and keep the choice

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-21); scenario: none; risk uplift: none |
| Type / Level | Localization / System |
| Technique | equivalence classes |
| Traceability | SRS §2.7 FR-21 and design note "i18n"; §1.4 CON-05; §5.5 EP-10, EP-11 |
| Open-issue tags | OI-13 — the localization of validation messages, AI narratives, PDFs and logs is undefined |
| Suites | Full |
| Automation | Browser, Manual |
| Environment | ENV-QA |
| Mocks / config | mock-llm ML-OK; CFG: none |
| Test data | U1, P-STD (§2.1) |

**Objective:** Verify that the language setting changes the UI text and persists.

Preconditions:
1. Database reset to the seed state; U1 owns P-STD; the browser language is English; U1 is logged in.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Settings screen and select Russian. | The UI text switches to Russian without a reload error. |
| 2 | Send GET /api/v1/users/me/settings. | `locale` is `ru`. |
| 3 | Open each screen of SRS §5.2 and compare the visible text with the English message catalog. | No screen shows an English catalog string that has a Russian entry. |
| 4 | Reload the page and log out and in again. | The UI is still Russian. |
| 5 | Let a Russian-speaking reviewer read all screens. | The reviewer records no untranslated or garbled text. |
| 6 | Observation (record, not pass/fail): record the language of validation messages and of the AI narrative. | The SRS does not define it (OI-13); record the languages. |

Postconditions / cleanup: Set `locale` back to `en`; reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-08 — Check that the English and Russian message catalogs match

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-21); scenario: none; risk uplift: none |
| Type / Level | Inspection / System |
| Technique | equivalence classes |
| Traceability | SRS §2.7 FR-21 and design note "i18n" (externalized catalogs, Russian plural rules one, few, many); §1.4 CON-05 |
| Open-issue tags | none |
| Suites | Full |
| Automation | Script |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | message catalogs en and ru [TBD — catalog location and format are not defined in the sources] |

**Objective:** Verify catalog parity by inspection.

Preconditions:
1. The build under test is available with both catalogs.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | List the keys of the English catalog and of the Russian catalog. | The two key sets are identical. |
| 2 | Look for empty values in the Russian catalog. | None is found. |
| 3 | Compare the placeholders of each key in both catalogs. | The same placeholders occur in both. |
| 4 | Check the keys that carry counts in the Russian catalog. | Each has the forms one, few and many. |

Postconditions / cleanup: none
Dependencies: none
Execution status: Not run

### TC-SYS-09 — Store passwords only as salted bcrypt or Argon2 hashes

| Field | Value |
|---|---|
| Priority | P2 — MoSCoW: Should (FR-22); scenario: none; risk uplift: RK-10 (Medium impact, uplift to P2) |
| Type / Level | Security / System |
| Technique | oracle, error guessing |
| Traceability | SRS §2.7 FR-22 and design note "Password hashing"; §1.4 CON-06; §1.7 reference 8; RK-10 |
| Open-issue tags | OI-05 — FR-22 is Should although it protects Must items |
| Suites | Full |
| Automation | Script, Manual |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1, U2, PW-STD (§2.1) |

**Objective:** Verify the hash format and the salt by inspection of stored values.

Preconditions:
1. Database reset to the seed state; U1 and U2 are registered with the same password PW-STD.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Read the stored password values of U1 and U2 from the database. | Neither value equals PW-STD. |
| 2 | Compare the two stored values. | The values differ (a unique salt per password). |
| 3 | Read the algorithm identifier in each stored value. | It names bcrypt or Argon2. |
| 4 | Let the security reviewer compare the cost parameters with the current OWASP Password Storage Cheat Sheet. | The reviewer confirms or lists the differences. |
| 5 | Search the user table for a column that holds a plain or reversible password. | No such column exists. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-10 — Check that the OpenAPI document lists every route

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Could (FR-23); scenario: none; risk uplift: none |
| Type / Level | Inspection / API |
| Technique | oracle |
| Traceability | SRS §2.7 FR-23 and design note "REST API"; §5.5 EP-34 and the catalog EP-01 to EP-34; §1.4 DEP-08; §8 Appendix D |
| Open-issue tags | OI-14 — the access model for external tools is undefined |
| Suites | Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | none |

**Objective:** Verify that the published API description matches the routes of the catalog.

Preconditions:
1. The stack runs; no token is used.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Send GET /api/v1/openapi.json without a token. | The status is 200; the document is OpenAPI 3.1. |
| 2 | Validate the document with the pinned validator. | The validator reports no error. |
| 3 | Count the operations in the document and compare them with SRS §5.5. | The document lists the 34 operations EP-01 to EP-34 with the same methods and paths under `/api/v1`. |
| 4 | List the routes that the running service answers and compare them with the document. | The service answers no route that the document omits. |
| 5 | Observation (record, not pass/fail): record how an external tool would authenticate. | The access model is undefined (OI-14); record the method. |

Postconditions / cleanup: none
Dependencies: none
Execution status: Not run

### TC-SYS-11 — Switch between light and dark themes and keep the choice

| Field | Value |
|---|---|
| Priority | P3 — MoSCoW: Could (FR-24); scenario: none; risk uplift: none |
| Type / Level | UI / System |
| Technique | equivalence classes |
| Traceability | SRS §2.7 FR-24 and design note "Themes"; §5.5 EP-10, EP-11 |
| Open-issue tags | none |
| Suites | Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | U1 (§2.1) |

**Objective:** Verify the theme choice, the default and the persistence.

Preconditions:
1. Database reset to the seed state; U1 is logged in; the operating system or browser preference is dark.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Open the Settings screen. | The theme `system` is selected and the UI is dark (the default follows the operating-system preference). |
| 2 | Select `light`. | The UI switches to the light theme. |
| 3 | Send GET /api/v1/users/me/settings. | `theme` is `light`. |
| 4 | Reload the page and log out and in again. | The UI is light. |
| 5 | Open the main screens in both themes at 1366×768 and 1920×1080. | Text and charts stay readable (visual check by the tester). |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-12 — Serve requests from two API replicas without session loss

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (NFR-08); scenario: none; risk uplift: none |
| Type / Level | Integration / System |
| Technique | state transition |
| Traceability | SRS §4 NFR-08; §1.4 CON-03, CON-09; §2.7 FR-25 design note (shared cache) |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Script |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK; CFG: CFG-RATE-LIMIT = set in run header |
| Test data | U1, PW-STD (§2.1) |

**Objective:** Verify that the backend keeps no per-user state inside one instance.

Preconditions:
1. Database reset to the seed state; the API runs with 2 replicas behind a load balancer; U1 exists.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Log in as U1 through the load balancer. | The status is 200. |
| 2 | Send 20 authenticated requests through the load balancer. | Every status is 200; the access logs of both replicas show requests. |
| 3 | Stop replica 1. Send 10 authenticated requests with the same token. | Every status is 200. |
| 4 | Send POST /api/v1/auth/refresh with the cookie from step 1. | The status is 200. |
| 5 | Start replica 1 again. Send failed logins for U1 through the load balancer until the rate limit applies. | The status 429 appears after CFG-RATE-LIMIT attempts in total, counted across both replicas. |

Postconditions / cleanup: Restore both replicas; flush the cache; reset the database.
Dependencies: none
Execution status: Not run

### TC-SYS-13 — Refuse anonymous and cross-user access to every object type

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (FR-05); scenario: none; risk uplift: RK-03 (High impact, uplift to P1) |
| Type / Level | Security / API |
| Technique | decision table, error guessing |
| Traceability | SRS §1.3 Access model; §1.4 ASM-07, ASM-11, CON-09; §5.5 EP-07 to EP-32 and convention 12; §5.6; RK-03 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | API, Script |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | U1, U2, an object set of U1 (§2.1) |

**Objective:** Verify the decision table of caller (anonymous, other user, owner) against every object type.

Preconditions:
1. Database reset to the seed state; U1 owns one portfolio with a position, a closure, a risk analysis, an alert threshold and a report; the ids are saved; U2 holds a valid Access JWT.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Call every Bearer endpoint EP-10 to EP-32 without a token. | Every status is 401. |
| 2 | As U2, call GET, PATCH and DELETE on the portfolio, position, closure list, risk analysis, alert threshold, report and PDF of U1. | Every status is 404. |
| 3 | As U2, send POST requests that create a position, a closure, a risk analysis, a threshold and a report in the portfolio of U1. | Every status is 404; no row is created. |
| 4 | As U1, call the same read endpoints. | Every status is 200. |
| 5 | Compare the database rows of U1 with the rows saved before step 1. | The rows are identical. |

Postconditions / cleanup: Reset the database.
Dependencies: none
Execution status: Not run

## 3.7 Module NFR

### TC-NFR-01 — Measure p95 latency of risk calculation and portfolio read with 50 positions

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (NFR-01); scenario: none; risk uplift: RK-11 (Medium impact, uplift to P2) |
| Type / Level | Performance / API |
| Technique | oracle |
| Traceability | SRS §4 NFR-01 and OI-16; §5.5 EP-14, EP-19, EP-22; RK-11 |
| Open-issue tags | OI-16 — concurrency, dataset and reference hardware are undefined; OI-03 — the LLM round trip is outside the budget |
| Suites | P1 regression / Full |
| Automation | Script |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: CFG-LOAD-PROFILE = set in run header |
| Test data | U1, P-50 (§2.1) |

**Objective:** Verify that p95 latency stays below 2.0 seconds on a portfolio of 50 positions.

Preconditions:
1. Database reset to the seed state; U1 owns P-50 (50 open positions); the cache is warm; the load profile, the hardware and the dataset size are written in the run header.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Run the load script against GET /api/v1/portfolios/{portfolioId}/positions under CFG-LOAD-PROFILE. | The script records p50, p95 and p99. |
| 2 | Run the script against GET /api/v1/portfolios/{portfolioId}. | The script records p50, p95 and p99. |
| 3 | Run the script against POST /api/v1/portfolios/{portfolioId}/risk-analyses and time the response that carries the metrics. | The script records p50, p95 and p99. |
| 4 | Compare each p95 with 2.0 s. | Each p95 is below 2.0 s. |
| 5 | Observation (record, not pass/fail): record the p50 and p99 values and the hardware. | Concurrency and hardware are undefined (OI-16); record them. |

Postconditions / cleanup: Reset the database and the cache.
Dependencies: none
Execution status: Not run

### TC-NFR-02 — Run the Must scenarios on the latest Chrome and Firefox

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (NFR-05); scenario: none; risk uplift: none |
| Type / Level | UI / System |
| Technique | equivalence classes |
| Traceability | SRS §4 NFR-05; §1.4 ASM-06, CON-04; §1.5 OOS-10 |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Browser, Manual |
| Environment | ENV-QA |
| Mocks / config | mock-market-data MQ-OK, mock-llm ML-OK; CFG: none |
| Test data | VIEWPORTS (§2.1) |

**Objective:** Verify that every UI scenario of the Must stories passes on both supported browsers.

Preconditions:
1. The build under test runs; the latest stable Chrome and Firefox are installed; their versions are written in the run header.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Run the browser cases TC-AUTH-01, TC-AUTH-02, TC-AUTH-03, TC-AUTH-05, TC-AUTH-06, TC-AUTH-10, TC-AUTH-11, TC-AUTH-12 on Chrome. | Every case passes. |
| 2 | Run TC-PORT-01, TC-PORT-02, TC-PORT-03, TC-PORT-06, TC-PORT-07, TC-PORT-09, TC-PORT-10, TC-PORT-11 on Chrome. | Every case passes. |
| 3 | Run TC-POS-01, TC-POS-02, TC-POS-03, TC-RISK-01, TC-RISK-04, TC-RISK-05, TC-RISK-11, TC-RPT-01, TC-RPT-03, TC-RPT-04 on Chrome. | Every case passes. |
| 4 | Run the cases of steps 1 to 3 on Firefox. | Every case passes. |
| 5 | Open the main screens on both browsers at 1366×768 and at 1920×1080. | No control, label or value is hidden, overlapped or unreachable (a layout-breaking defect). |

Postconditions / cleanup: none
Dependencies: none
Execution status: Not run

### TC-NFR-03 — Start the full stack with one command in the mock profile

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (NFR-06); scenario: none; risk uplift: none |
| Type / Level | Functional / System |
| Technique | state transition |
| Traceability | SRS §4 NFR-06; §1.4 CON-03, DEP-04; §5.5 EP-33 |
| Open-issue tags | none |
| Suites | Smoke / P1 regression / Full |
| Automation | Script |
| Environment | ENV-LOCAL, ENV-QA |
| Mocks / config | all mocks of the mock profile; CFG: none |
| Test data | none |

**Objective:** Verify that `docker compose up` starts all four components to a healthy state without manual steps.

Preconditions:
1. A clean machine with Docker and Compose; a fresh clone of the repository; no secrets are set.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Run `docker compose up` with the mock profile [TBD — the profile selection syntax is not defined in the sources]. | The command starts the frontend, the backend API, the database and the cache. |
| 2 | Wait until the start finishes; do not type any other command. | The database migrations and the seed data are applied without manual steps. |
| 3 | Send GET /api/v1/health. | The status is 200; `status` is `up`. |
| 4 | Open the web client in a browser. | The login page is shown. |
| 5 | Register an account and log in. | Both succeed. |

Postconditions / cleanup: Stop and remove the stack.
Dependencies: none
Execution status: Not run

### TC-NFR-04 — Review the design for stateless backend services

| Field | Value |
|---|---|
| Priority | P1 — MoSCoW: Must (NFR-08); scenario: none; risk uplift: none |
| Type / Level | Inspection / System |
| Technique | equivalence classes |
| Traceability | SRS §4 NFR-08; §1.4 CON-03, CON-09; §2.7 FR-25 design note; §2.3 FR-07 design note |
| Open-issue tags | none |
| Suites | P1 regression / Full |
| Automation | Manual |
| Environment | ENV-QA |
| Mocks / config | none; CFG: none |
| Test data | none (the design documentation and the source tree are the inspected items) |

**Objective:** Verify by inspection that no per-user state lives in a service instance.

Preconditions:
1. The design documentation and the source tree of the build under test are available.

Steps and expected results:

| # | Action | Expected result |
|---|---|---|
| 1 | Search the backend code for process-local session or user state. | None is found; the Access JWT is verified from its signature. |
| 2 | Check where Refresh Token sessions are stored. | They are stored in the data store (as hashes). |
| 3 | Check where quotes and rate-limit counters are stored. | They are stored in the shared cache and not in process memory. |
| 4 | Check for local files used as shared state. | No such file is found. |
| 5 | Check where the configuration comes from. | It comes from the environment or shared configuration, identical for each replica. |

Postconditions / cleanup: none
Dependencies: none
Execution status: Not run

# 4. Open issues and coverage

## 4.1 Coverage summary

Cases and priorities per module (plan §2.2 gives the counts per module and the totals only):

| Module | Cases (plan) | Cases (delivered) | P1 | P2 | P3 |
|---|---|---|---|---|---|
| TC-AUTH | 18 | 18 | 18 | 0 | 0 |
| TC-PORT | 14 | 14 | 12 | 0 | 2 |
| TC-POS | 11 | 11 | 6 | 4 | 1 |
| TC-RISK | 14 | 14 | 11 | 2 | 1 |
| TC-RPT | 9 | 9 | 4 | 3 | 2 |
| TC-SYS | 13 | 13 | 8 | 3 | 2 |
| TC-NFR | 4 | 4 | 4 | 0 | 0 |
| Total | 83 | 83 | 63 | 12 | 8 |
| Plan total (plan §2.2) | 83 | n/a | 50 | 25 | 8 |

The derived split differs from the plan split (DL-06). The suites are: Smoke (8 cases of plan §3.8), P1 regression (all P1 cases) and Full (all cases).

Requirement coverage (cases whose covered requirement is the item):

| Requirement | Cases |
|---|---|
| FR-01 | TC-AUTH-01, TC-AUTH-02, TC-AUTH-03, TC-AUTH-04, TC-AUTH-18 |
| FR-02 | TC-AUTH-05, TC-AUTH-06, TC-AUTH-08, TC-AUTH-09, TC-AUTH-10, TC-AUTH-11, TC-AUTH-12 |
| FR-03 | TC-AUTH-13, TC-AUTH-14, TC-AUTH-15 |
| FR-04 | TC-AUTH-16 |
| FR-05 | TC-PORT-01, TC-PORT-02, TC-PORT-03, TC-PORT-04, TC-PORT-05, TC-PORT-06, TC-PORT-07, TC-PORT-08, TC-SYS-13 |
| FR-06 | TC-PORT-09, TC-PORT-10, TC-PORT-11 |
| FR-07 | TC-PORT-13 |
| FR-08 | TC-PORT-14 |
| FR-09 | TC-POS-01, TC-POS-02, TC-POS-03, TC-POS-04, TC-POS-05, TC-POS-06 |
| FR-10 | TC-POS-07, TC-POS-08, TC-POS-09, TC-POS-10 |
| FR-11 | TC-POS-11 (only TC-POS-11, Blocked by DL-08) |
| FR-12 | TC-RISK-01, TC-RISK-02, TC-RISK-03, TC-RISK-04 |
| FR-13 | TC-RISK-01, TC-RISK-05, TC-RISK-06, TC-RISK-07, TC-RISK-08, TC-RISK-09, TC-RISK-10, TC-RISK-11 |
| FR-14 | TC-RISK-12, TC-RISK-13 |
| FR-15 | TC-RISK-14 |
| FR-16 | TC-RPT-01, TC-RPT-02, TC-RPT-03, TC-RPT-04 |
| FR-17 | TC-RPT-05, TC-RPT-06, TC-RPT-07 |
| FR-18 | TC-RPT-08, TC-RPT-09 |
| FR-19 | TC-SYS-01, TC-SYS-02, TC-SYS-03 |
| FR-20 | TC-PORT-11, TC-SYS-04, TC-SYS-05, TC-SYS-06 |
| FR-21 | TC-SYS-07, TC-SYS-08 |
| FR-22 | TC-SYS-09 |
| FR-23 | TC-SYS-10 |
| FR-24 | TC-SYS-11 |
| FR-25 | TC-AUTH-17 |
| NFR-01 | TC-NFR-01 |
| NFR-02 | TC-AUTH-05, TC-AUTH-07 |
| NFR-03 | TC-AUTH-03, TC-AUTH-04 |
| NFR-04 |  none; verified by the CI coverage gate (plan §3.5) |
| NFR-05 | TC-NFR-02 |
| NFR-06 | TC-NFR-03 |
| NFR-07 |  none; verified by production monitoring (plan §3.5) |
| NFR-08 | TC-SYS-12, TC-NFR-04 |
| OOS-07 (negative check) | TC-PORT-12 |
| OOS-08 (negative check) | TC-PORT-12 |

Coverage of the 33 scenarios of the Must stories:

| Story | Scenario 1 | Scenario 2 | Scenario 3 |
|---|---|---|---|
| US-01 | TC-AUTH-01 | TC-AUTH-02 | TC-AUTH-03 |
| US-02 | TC-AUTH-05 | TC-AUTH-06 | TC-AUTH-05 |
| US-04 | TC-PORT-01 | TC-PORT-02 | TC-PORT-03 |
| US-05 | TC-PORT-09 | TC-PORT-10 | TC-PORT-11 |
| US-06 | TC-POS-01 | TC-POS-03, TC-POS-04 | TC-POS-02 |
| US-08 | TC-RISK-01 | TC-RISK-04 | TC-RISK-05 |
| US-09 | TC-RISK-11 | TC-RISK-11 | TC-RISK-11 |
| US-10 | TC-RPT-01 | TC-RPT-03 | TC-RPT-04 |
| US-12 | TC-AUTH-10 | TC-AUTH-11 | TC-AUTH-12 |
| US-13 | TC-PORT-06 | TC-PORT-07 | TC-PORT-08 |
| US-16 | TC-SYS-01 | TC-SYS-02 | TC-SYS-03 |

Product risks of plan §2.4 and the cases that name them:

| Risk | Cases |
|---|---|
| RK-01 | TC-POS-01, TC-POS-02, TC-POS-03, TC-POS-04, TC-POS-05, TC-POS-06, TC-RISK-02 |
| RK-02 | TC-AUTH-05, TC-AUTH-06, TC-AUTH-07, TC-AUTH-08, TC-AUTH-09, TC-AUTH-10, TC-AUTH-11, TC-AUTH-12, TC-AUTH-13, TC-AUTH-14, TC-AUTH-15, TC-AUTH-16, TC-AUTH-17, TC-AUTH-18 |
| RK-03 | TC-PORT-04, TC-SYS-13 |
| RK-04 | TC-PORT-11, TC-SYS-04, TC-SYS-05, TC-SYS-06 |
| RK-05 | TC-RISK-03, TC-RISK-05, TC-RISK-06, TC-RISK-07, TC-RISK-10 |
| RK-06 | TC-PORT-13, TC-POS-03, TC-POS-04 |
| RK-07 | TC-SYS-03 |
| RK-08 | TC-RPT-06 |
| RK-10 | TC-AUTH-17, TC-PORT-13, TC-SYS-09 |
| RK-11 | TC-NFR-01 |
| RK-09 | Open-issue tags of §4.2 |

Catalogue:

| Case | Title | Priority | Suites | Automation |
|---|---|---|---|---|
| TC-AUTH-01 | Register a new account with a valid email and a password that meets the policy | P1 | Smoke / P1 regression / Full | Browser |
| TC-AUTH-02 | Reject a registration with an email that is already registered | P1 | P1 regression / Full | Browser |
| TC-AUTH-03 | Check the password length boundary at 7 and 8 characters | P1 | P1 regression / Full | API, Browser |
| TC-AUTH-04 | Refuse passwords that lack an upper-case letter, a lower-case letter or a digit | P1 | P1 regression / Full | API, Browser |
| TC-AUTH-05 | Log in with valid credentials and check the Access JWT, the refresh cookie and Bearer access | P1 | Smoke / P1 regression / Full | API, Browser |
| TC-AUTH-06 | Refuse a wrong password and an unknown email with the same message | P1 | P1 regression / Full | API, Browser |
| TC-AUTH-07 | Accept the Access JWT at 14:59 and reject it at 15:01 after issuance | P1 | P1 regression / Full | API |
| TC-AUTH-08 | Reject forged, tampered and unsigned Access JWTs | P1 | P1 regression / Full | API |
| TC-AUTH-09 | Rotate the Refresh Token on use and reject missing or invalid refresh cookies | P1 | P1 regression / Full | API |
| TC-AUTH-10 | Log out and invalidate the Refresh Token | P1 | P1 regression / Full | Browser, API |
| TC-AUTH-11 | Block cached protected views with the browser Back button after logout | P1 | P1 regression / Full | Browser |
| TC-AUTH-12 | Show the login screen in a second tab after logout in the first tab | P1 | P1 regression / Full | Browser |
| TC-AUTH-13 | Reset a password through the emailed link | P1 | P1 regression / Full | Browser, API |
| TC-AUTH-14 | Answer a reset request for an unknown email in the same way as for a known email | P1 | P1 regression / Full | API |
| TC-AUTH-15 | Refuse a reset token that is already used or expired | P1 | P1 regression / Full | API, Browser |
| TC-AUTH-16 | Enrol TOTP MFA and complete a login with a TOTP code | P1 | P1 regression / Full | API, Browser |
| TC-AUTH-17 | Limit repeated failed logins and return 429 with Retry-After | P1 | P1 regression / Full | API |
| TC-AUTH-18 | Create only one account when two identical registrations arrive at the same time | P1 | P1 regression / Full | API, Script |
| TC-PORT-01 | Create a portfolio with a valid name | P1 | Smoke / P1 regression / Full | Browser |
| TC-PORT-02 | Refuse a portfolio with an empty name | P1 | P1 regression / Full | Browser, API |
| TC-PORT-03 | Check the portfolio limit at the 10th and the 11th portfolio | P1 | P1 regression / Full | Browser, API |
| TC-PORT-04 | Refuse access to the portfolio of another user | P1 | P1 regression / Full | API |
| TC-PORT-05 | Rename a portfolio and read it back | P1 | P1 regression / Full | API |
| TC-PORT-06 | Delete a portfolio after the user confirms the warning | P1 | P1 regression / Full | Browser |
| TC-PORT-07 | Keep the portfolio when the user cancels the deletion | P1 | P1 regression / Full | Browser |
| TC-PORT-08 | Delete all positions together with the portfolio | P1 | P1 regression / Full | API, Script |
| TC-PORT-09 | Add a stock position to a portfolio | P1 | Smoke / P1 regression / Full | Browser |
| TC-PORT-10 | Add a crypto position and trigger the initial valuation | P1 | P1 regression / Full | Browser |
| TC-PORT-11 | Refuse zero and negative quantity and price and accept the smallest positive value | P1 | P1 regression / Full | Browser, API |
| TC-PORT-12 | Refuse other asset classes and a currency field | P3 | Full | API |
| TC-PORT-13 | Serve quotes from the cache within the TTL and fall back to the last known price on outage | P1 | P1 regression / Full | API, Script |
| TC-PORT-14 | Tag portfolios by strategy and filter the list by tag | P3 | Full | Manual |
| TC-POS-01 | Show market value and Unrealized PnL for each open position | P1 | Smoke / P1 regression / Full | Browser, API |
| TC-POS-02 | Update the portfolio header after a price change | P1 | P1 regression / Full | Browser, API |
| TC-POS-03 | Show the last cached price with the delayed indicator when the quote service is down | P1 | P1 regression / Full | Browser, API |
| TC-POS-04 | Record the behavior when the quote service is down and the cache is empty | P1 | P1 regression / Full | Browser, API |
| TC-POS-05 | Calculate crypto values with 8 decimal places in exact decimal arithmetic | P1 | P1 regression / Full | API |
| TC-POS-06 | Calculate a gain, a loss and a zero result for Unrealized PnL | P1 | P1 regression / Full | API |
| TC-POS-07 | Record a partial closure of a single-lot position | P2 | Full | Browser, API |
| TC-POS-08 | Record a full closure and keep the realized PnL | P2 | Full | Browser, API |
| TC-POS-09 | Refuse a closure larger than the open quantity | P2 | Full | API |
| TC-POS-10 | Accept only one of two simultaneous closures that together exceed the open quantity | P2 | Full | API, Script |
| TC-POS-11 | Show the actual allocation of the portfolio | P3 | Full | Manual |
| TC-RISK-01 | Run an AI risk analysis on a populated portfolio | P1 | Smoke / P1 regression / Full | Browser, API |
| TC-RISK-02 | Compare concentration, drawdown and volatility with hand-checked and oracle values | P1 | P1 regression / Full | Script, API |
| TC-RISK-03 | Send only aggregated metrics to the LLM provider | P1 | P1 regression / Full | API, Script |
| TC-RISK-04 | Disable the analysis for a portfolio without positions | P1 | P1 regression / Full | Browser, API |
| TC-RISK-05 | Abort the LLM call at the 10-second limit and show a retry prompt | P1 | P1 regression / Full | API, Browser |
| TC-RISK-06 | Handle provider errors 5XX and 429 with bounded retries | P1 | P1 regression / Full | API |
| TC-RISK-07 | Open, probe and close the LLM circuit breaker | P1 | P1 regression / Full | API |
| TC-RISK-08 | Show a disclaimer next to the AI output and offer no trading or rebalancing | P1 | P1 regression / Full | Browser, Script |
| TC-RISK-09 | Refuse a malformed LLM response | P1 | P1 regression / Full | API |
| TC-RISK-10 | Display only computed figures when the LLM states different figures | P1 | P1 regression / Full | API, Browser |
| TC-RISK-11 | Display the AI explanation of a mixed-asset portfolio in structured sections | P1 | P1 regression / Full | Browser |
| TC-RISK-12 | Check the alert threshold range at 0 and 100 percent | P2 | Full | API |
| TC-RISK-13 | Set, read, change and remove an alert threshold | P2 | Full | API, Browser |
| TC-RISK-14 | List past analysis runs as an audit trail | P3 | Full | Manual |
| TC-RPT-01 | Generate the on-screen risk report from position and analysis data | P1 | Smoke / P1 regression / Full | Browser, API |
| TC-RPT-02 | Draw the asset-distribution chart with the computed weights | P1 | P1 regression / Full | Browser, Manual |
| TC-RPT-03 | Refresh the report after a new position is added | P1 | P1 regression / Full | Browser |
| TC-RPT-04 | Ask for an analysis before a report when none exists | P1 | P1 regression / Full | API, Browser |
| TC-RPT-05 | Export a generated report to PDF in English | P2 | Full | Script, Browser |
| TC-RPT-06 | Export a Russian report to PDF with Cyrillic glyphs | P2 | Full | Script, Manual |
| TC-RPT-07 | Block the PDF export when no report exists | P2 | Full | API, Browser |
| TC-RPT-08 | List archived reports in reverse chronological order | P3 | Full | Manual |
| TC-RPT-09 | Open an archived report as it was generated | P3 | Full | Manual |
| TC-SYS-01 | Write structured audit entries for a failed login and a password change | P1 | P1 regression / Full | API, Script |
| TC-SYS-02 | Log an unexpected server error without exposing a trace to the user | P1 | P1 regression / Full | API, Browser |
| TC-SYS-03 | Redact passwords, tokens and key material from all logs | P1 | P1 regression / Full | API, Script |
| TC-SYS-04 | Handle SQL injection probe strings as plain data | P1 | P1 regression / Full | API, Script |
| TC-SYS-05 | Render cross-site scripting probe strings as inert text | P1 | P1 regression / Full | Browser, API |
| TC-SYS-06 | Validate payload members, types, lengths and sizes at the API boundary | P1 | P1 regression / Full | API |
| TC-SYS-07 | Switch the UI to Russian and keep the choice | P2 | Full | Browser, Manual |
| TC-SYS-08 | Check that the English and Russian message catalogs match | P2 | Full | Script |
| TC-SYS-09 | Store passwords only as salted bcrypt or Argon2 hashes | P2 | Full | Script, Manual |
| TC-SYS-10 | Check that the OpenAPI document lists every route | P3 | Full | Manual |
| TC-SYS-11 | Switch between light and dark themes and keep the choice | P3 | Full | Manual |
| TC-SYS-12 | Serve requests from two API replicas without session loss | P1 | P1 regression / Full | Script |
| TC-SYS-13 | Refuse anonymous and cross-user access to every object type | P1 | P1 regression / Full | API, Script |
| TC-NFR-01 | Measure p95 latency of risk calculation and portfolio read with 50 positions | P1 | P1 regression / Full | Script |
| TC-NFR-02 | Run the Must scenarios on the latest Chrome and Firefox | P1 | P1 regression / Full | Browser, Manual |
| TC-NFR-03 | Start the full stack with one command in the mock profile | P1 | Smoke / P1 regression / Full | Script |
| TC-NFR-04 | Review the design for stateless backend services | P1 | P1 regression / Full | Manual |

## 4.2 Open-issue tag list

Each tagged case marks the affected steps as observations ("record, not pass/fail") or uses a CFG- parameter. High-severity open issues of SRS v0.2 are OI-01, OI-02, OI-03, OI-05, OI-17 and OI-18.

| OI | Affected cases | What is undefined | How the cases behave meanwhile |
|---|---|---|---|
| OI-01 | TC-PORT-13, TC-POS-03, TC-POS-04 | FR-07 is Should but supplies the prices for Must FR-09; no manual-price fallback exists | Cold-cache behavior is recorded as an observation (TC-POS-04); the cached fallback is asserted |
| OI-02 | TC-RISK-11 | Correlation and asset-class exposure are not in the FR-12 metric list although US-09 scenarios 1 and 2 need them | Sections are checked for presence; correlation and cross-asset figures are observations |
| OI-03 | TC-RISK-01, TC-NFR-01 | US-08 scenario 1 requires output within 2 s while the LLM bound is 10 s | The 2.0 s and the 10 s render times are observations; the 10.0 to 11.0 s abort is asserted |
| OI-04 | TC-RISK-13 | The channel that notifies a threshold breach is undefined; no FR evaluates thresholds | Only setting and managing thresholds is tested; breach behavior is a proposed addition (TC-RISK-15) |
| OI-05 | TC-AUTH-17, TC-SYS-09 | FR-22 is Should and FR-25 is Could although they protect Must items; threshold and window of the rate limit are undefined | Priorities are raised by risk uplift (RK-10); limit values are CFG- parameters |
| OI-06 | TC-AUTH-10, TC-AUTH-11, TC-AUTH-12, TC-POS-11 | US-12 has no dedicated FR; several FRs have no user story | Logout steps trace to FR-02 (partial); FR-11 has no active case |
| OI-07 | TC-AUTH-04 | US-01 scenario 3 tests length only; no message is defined for a missing character class | Rejection is asserted; the message text is an observation |
| OI-08 | TC-POS-07, TC-POS-08, TC-POS-10 | The cost-basis method for partial closures is undefined | Cases use one lot only; multi-lot cases are a proposed addition (TC-POS-12) |
| OI-09 | TC-RISK-01, TC-RISK-02 | Look-back window, return type, annualization, sign convention, N of top-N share and the metric-to-risk-level mapping are undefined | Parameters are CFG- values; oracle comparison, sign and scale are observations; mathematically fixed values (0 for a flat history, largest weight) are asserted |
| OI-10 | TC-AUTH-05, TC-AUTH-09, TC-AUTH-15 | Refresh Token lifetime, rotation policy and reset-token validity are undefined | Values are CFG- parameters; replay and expiry behavior are observations |
| OI-11 | TC-PORT-13, TC-POS-01, TC-POS-02, TC-POS-03, TC-POS-04 | The maximum quote age is undefined | The TTL is CFG-QUOTE-TTL; tests advance the clock by TTL plus 1 s |
| OI-12 | TC-PORT-08 | Retention and the fate of analyses, reports and thresholds on deletion are undefined | Counts after deletion are observations; retention is not tested |
| OI-13 | TC-RPT-06, TC-SYS-07 | Localization of AI narratives, PDFs, validation messages and logs is undefined | The language of those items is an observation |
| OI-14 | TC-SYS-10 | The authentication model for external API tools is undefined | Recorded as an observation (TC-SYS-10) |
| OI-16 | TC-NFR-01 | Concurrency, dataset, hardware and coverage type are undefined | Run profile is CFG-LOAD-PROFILE; p50 and p99 are observations; the p95 limit is asserted |
| OI-17 | TC-RISK-08 | Legal classification of recommendations and the disclaimer wording are open | Presence of a disclaimer block is asserted; the wording is an observation |
| OI-21 | TC-POS-11 | FR-11 is proposed as Out of Phase 1; target entry is undefined | TC-POS-11 is Blocked by DL-08 |
| OI-23 | TC-AUTH-10 | Whether the Access JWT stays valid after logout is undefined | The status is an observation (TC-AUTH-10) |
| OI-18, OI-19 | none in the 83 cases | The ANALYST role, role assignment and ADMIN permissions are undefined | Role cases are a proposed addition (TC-SYS-14) |
| OI-20, OI-22, OI-24 | none | Cross-cutting FR mappings, the risk score and the editing of existing positions are open | No case depends on them; the risk level (Low, Medium, High) is used instead of a score |

## 4.3 Discrepancy Log

Assumptions used by this document:

- **A1.** SRS v0.2 is the requirements baseline for expected results. The plan RL-TP-001 is followed for structure, IDs, counts and priorities.
- **A2.** NFRs have no MoSCoW priority in the SRS. SRS §4 calls them mandatory release criteria. They are treated as Must in the priority formula.
- **A3.** The plan gives the impact of each risk (High or Medium) and says "P1 or P2" for RK-10, but no mapping. High impact gives P1; Medium impact gives P2.

| ID | Where | Plan says | SRS says | Impact on cases | Handling |
|---|---|---|---|---|---|
| DL-01 | Baseline version | Written for SRS v0.1 (28 Oct 2026); cases are re-baselined when v0.2 appears (plan §1.1, PR-01) | v0.2, 23 Nov 2026; FR, US and NFR counts and thresholds are unchanged | All cases | A1: expected results come from v0.2 |
| DL-02 | Open-issue register | 17 open issues, 5 of High severity (plan §2.4 RK-09, §4.3) | 24 open issues; 6 of High severity (OI-18 is new); OI-18 to OI-24 are new | Open-issue tags; plan exit criterion on High issues | Cases are tagged with OI-01, OI-02, OI-03, OI-04, OI-05, OI-06, OI-07, OI-08, OI-09, OI-10, OI-11, OI-12, OI-13, OI-14, OI-16, OI-17, OI-21, OI-23. OI-15, OI-18, OI-19, OI-20, OI-22 and OI-24 tag no case; OI-18 and OI-19 concern a proposed addition |
| DL-03 | Out-of-scope list | 15 items OOS-01 to OOS-15 (plan §2.3) | 16 items; OOS-16 covers administrative endpoints, role assignment and cross-user access by ANALYST or ADMIN | none | The plan names negative checks for OOS-01, OOS-03, OOS-07 and OOS-08 only. OOS-16 gets no case |
| DL-04 | API and roles | Silent; v0.1 had no endpoints | SRS §5.5 (EP-01 to EP-34), §5.6 and Appendix D, all Proposed (ASM-10, ASM-11) | Paths, fields and status codes in many steps | Used as written and marked as proposals in §1.1. Role checks are the proposed addition TC-SYS-14 |
| DL-05 | Priority of NFRs | The formula needs a MoSCoW priority (plan §3.4) | NFRs have none (SRS §4) | TC-AUTH-07, TC-NFR-01 to TC-NFR-04, TC-SYS-12 | A2 |
| DL-06 | Priority split | 50 P1, 25 P2, 8 P3 with no list per case (plan §2.2) | Not applicable | The formula applied literally gives 63 P1, 12 P2, 8 P3 | Totals are not forced. Decision D1 for the QA Lead |
| DL-07 | Risk uplift | "Uplift to P1 or P2" (plan §2.4 RK-10); no mapping | Not applicable | All cases that name an RK-xx | A3 |
| DL-08 | FR-11 allocation | TC-POS-11 is in the Position module (plan §2.2) | FR-11 is Could, has no user story, is proposed as Out of Phase 1, has no endpoint, and target entry is undefined (SRS §2.4, §6.3, OI-21, OI-06) | TC-POS-11 cannot run | ID kept; the case is "Blocked by DL-08"; the arithmetic of the actual allocation is recorded. FR-11 has no active case |
| DL-09 | Proposed scenarios | Counts 33 base scenarios in 11 Must stories (plan §1.3, §4.3) | The scenarios of US-03, US-07, US-11, US-14 and US-15 are Proposed and informative | TC-AUTH-13 to TC-AUTH-15, TC-POS-07 to TC-POS-09, TC-RISK-12, TC-RISK-13, TC-RPT-05, TC-RPT-07 to TC-RPT-09 | Traced as "(proposed)"; their expected results are provisional until the product owner accepts them (SRS Appendix B) |
| DL-10 | TOTP test vector | "RFC 6238 implementation plus the Appendix B vector" (plan §5.5) | SRS Appendix B is a list of next steps and holds no TOTP vector | TC-AUTH-16 precondition | Read as Appendix B of RFC 6238. The vector values are in neither source: [TBD — vector values to be copied from RFC 6238] |
| DL-11 | Live checks | Plan §5.3 describes four live checks with no TC-ID | Not applicable | No live case in the catalogue | Proposed additions TC-AUTH-20, TC-PORT-15, TC-RISK-16, TC-SYS-15 |
| DL-12 | FR-25 | Plan §2.2 lists FR-25 under Auth and rate limiting under cross-cutting features | FR-25 is in SRS §2.7 and applies to login, registration, password recovery and MFA verification | TC-AUTH-17 | FR-25 is covered at the login endpoint by TC-AUTH-17; the other endpoints are the proposed addition TC-AUTH-19 |
| DL-13 | Cold cache | A decision table "quote available or not × cache warm or cold" (plan §3.3, TC-POS-04) | BR-09 defines only the fallback to the last cached price | TC-POS-04 | Pass or fail covers "no crash and no raw trace"; the rest is an observation (OI-01) |
| DL-14 | Response time of the analysis | TC-RISK-01 is a smoke case for US-08 scenario 1 (2 s) | ASM-12 (Proposed) delivers metrics first and the narrative within 10 s; OI-03 is open | TC-RISK-01 | The 2.0 s and 10 s render times are observations; the abort between 10.0 s and 11.0 s is asserted in TC-RISK-05 |
| DL-15 | Figures in LLM text | RK-05 names "figure integrity" (TC-RISK-10) | ASM-05 and the LLM-contract note: figures come from the calculation; handling of figures inside the narrative text is not stated | TC-RISK-10 | Pass or fail covers the metrics area; the prose is an observation |
| DL-16 | Access status codes | TC-SYS-13 and TC-PORT-04 name no status codes | ASM-11 (Proposed): 401 without a token, 404 for another user's resource | TC-PORT-04, TC-SYS-13, TC-RISK-14 | 401 and 404 are expected as proposals |
| DL-17 | Fixture contents | Names U1, P-STD, S-DD and `flat` with no content (plan §5.5, §6.4) | AAPL 10 at 180 and BTC 0.5 at 60,000 appear only in US-05 scenarios 1 and 2 | All valuation cases | Content is defined in §2. The cost basis 31,800.00 matches the arithmetic of the plan example in §6.4 |
| DL-18 | Configuration names | Only CFG-QUOTE-TTL is named (plan §6.4); plan §3.6 lists open parameters by kind | The values are undefined (OI-05, OI-09, OI-10, OI-11, OI-16) | Cases with CFG- parameters | The other names are introduced in §2.3; every value is "set in run header" |

## 4.4 Proposed additions

These items are outside the plan totals. The IDs continue the module ranges. No case body is written for them.

| ID | Title | Trace | Priority | Reason |
|---|---|---|---|---|
| TC-AUTH-19 | Limit repeated requests on registration, password recovery and MFA verification | FR-25; EP-01, EP-05, EP-06, EP-09 | P2 (Could; RK-10 Medium) | The SRS applies FR-25 to four endpoints; TC-AUTH-17 covers login (DL-12) |
| TC-AUTH-20 | Check one real email delivery | DEP-03; plan §5.3 | [TBD — live checks are outside the regression suites] | Manual, ENV-STG only (DL-11) |
| TC-PORT-15 | Check the live market-data adapter | DEP-01, CON-02; plan §5.3 | [TBD — live checks are outside the regression suites] | Manual, ENV-STG only (DL-11) |
| TC-POS-12 | Check cost basis for a partial closure of a multi-lot position | FR-10; US-07 | P2 (Should) | Blocked by OI-08; plan PR-08 asks for these cases after the decision |
| TC-RISK-15 | Notify the user when a threshold is breached | FR-14; US-14 P2 (proposed) | P2 (Should) | Blocked by OI-04: no channel and no evaluation requirement |
| TC-RISK-16 | Check live LLM analyses against the schema and the 10 s bound | DEP-02; plan §5.3 | [TBD — live checks are outside the regression suites] | Manual, ENV-STG only (DL-11) |
| TC-SYS-14 | Check the role permission matrix for USER, ANALYST and ADMIN | SRS §5.6; ASM-13 | [TBD — the role requirements are Proposed] | Blocked by OI-18 and OI-19; the way to create ANALYST and ADMIN users is undefined |
| TC-SYS-15 | Check that log entries reach the real pipeline with redaction intact | DEP-05; plan §5.3 | [TBD — live checks are outside the regression suites] | Manual, ENV-STG only (DL-11) |

## 4.5 Introduced by this document

| Item | Kind | Reason |
|---|---|---|
| U2; PW-STD, PW-NEW, PW-7, PW-8, PW-9, PW-NOUP, PW-NOLOW, PW-NODIG, CANARY-PW1, CANARY-PW2; T-PUR | Test data | The plan requires accounts in §2 (plan §3.6) and names only U1; boundary and log tests need exact values |
| Content of P-STD; P-EMPTY, P-DEC, P-50, PF-01 to PF-09, PDEL, Canary Portfolio, OBJ-U1 | Fixtures | The plan names P-STD without content (DL-17); each case needs its own data |
| QS-1, QS-2; content of S-DD and flat | Fixtures | The plan names S-DD and flat without content; quote sets are needed for exact values |
| NARR-OK; the reading of the mock modes ML-OK to ML-HALLU and MQ-OK, MQ-DOWN | Mock content | The plan names the modes only; a fixed narrative gives deterministic checks |
| FX-1 to FX-6 | Hand-verified fixtures | Required by plan §3.3 and the layout of §2.4 |
| SQLI-1 to SQLI-4, XSS-1 to XSS-3, EM-255, NAME-100, NAME-101, VIEWPORTS | Test data | Standard non-destructive probes and boundary strings; VIEWPORTS names the sizes of plan §5.4 |
| CFG-REFRESH-TTL, CFG-RESET-TTL, CFG-RATE-LIMIT, CFG-RATE-WINDOW, CFG-CB-THRESHOLD, CFG-CB-OPEN-TIME, CFG-LLM-RETRIES, CFG-ML-SLOW-DELAY, CFG-LOOKBACK, CFG-ANNUAL-N, CFG-TOP-N, CFG-TOTP-WINDOW, CFG-REQUEST-LIMIT, CFG-LOAD-PROFILE | Configuration names | Plan §3.6 requires named CFG- parameters for open values and names none except CFG-QUOTE-TTL (DL-18) |
| A1, A2, A3; DL-01 to DL-18 | Assumptions and log entries | Required by the source hierarchy rule |
| Exact-decimal comparison in TC-POS-05 | Tolerance | Needed to detect binary floating point; stricter than plan §4.1 |
| "Layout-breaking defect" in TC-NFR-02 | Definition | NFR-05 gives no measurable criterion |
| Proposed-addition IDs TC-AUTH-19, TC-AUTH-20, TC-PORT-15, TC-POS-12, TC-RISK-15, TC-RISK-16, TC-SYS-14, TC-SYS-15 | IDs | The layout of the task asks for IDs that continue the module range |
| Literal values in steps, for example `Crypto Growth`, `Long Term`, `Alpha`, `Beta`, `long-term`, `speculative`, `Renamed`, `isAdmin`, `invalid-token-value`, `000000`, `Wrong1Password` and the emails under `example.com` | Test data | Concrete steps need concrete values; none is a requirement |
| Section numbers §1.1 to §1.7, §2.1 to §2.3, §3.1 to §3.7, §4.1, §4.3 to §4.5 | Layout | The plan fixes §1, §2, §2.4 and §4.2 only; the rest follows the recommended layout |



# Appendix

## A. Glossary and abbreviations

| Term | Meaning |
|---|---|
| API | Application programming interface |
| ASM | Assumption of the SRS |
| Access JWT | JSON Web Token that authorizes API calls; valid for 15 minutes (NFR-02) |
| BR | Business rule of the SRS |
| CFG- | Configuration parameter whose value is set in the run header |
| CON | Constraint of the SRS |
| DEP | Dependency of the SRS |
| DL | Discrepancy Log entry (§4.3) |
| ENV | Test environment of the plan: ENV-LOCAL, ENV-QA, ENV-STG |
| EP | API endpoint of the SRS catalog (§5.5) |
| FR | Functional requirement of the SRS |
| FX | Hand-verified fixture (§2.4) |
| HHI | Herfindahl–Hirschman Index: sum of squared position weights |
| JWT | JSON Web Token |
| LLM | Large language model |
| MFA | Multi-factor authentication |
| MoSCoW | Must, Should, Could, Won't priority scale |
| NFR | Non-functional requirement of the SRS |
| OI | Open issue of the SRS |
| OOS | Out-of-scope item of the SRS |
| p50, p95, p99 | Percentiles of the response time |
| PnL | Profit and loss |
| RK | Product risk of the plan (§2.4 of the plan) |
| Refresh Token | Long-lived token in the `refresh_token` cookie that issues new Access JWTs |
| SQLi | SQL injection |
| SRS | Software Requirements Specification |
| TC | Test case |
| TOTP | Time-based one-time password |
| TTL | Time to live of a cached value |
| UI | User interface |
| US | User story of the SRS |
| XSS | Cross-site scripting |

## B. References

1. IEEE Std 829 — Standard for Software Test Documentation (documentation conventions of plan §1.1).
2. ISO/IEC/IEEE 29119-3 — Software and systems engineering — Software testing — Test documentation.
3. SRS v0.2 — AI-Powered Crypto & Stock Risk Analysis Platform, draft of 2026-11-23 (`docs/SRS v0.2.md`).
4. RL-TP-001 v0.1 — RiskLens Test Plan, draft of 2026-11-17 (`docs/test-plan.md`).
5. RFC 6238 — TOTP: Time-Based One-Time Password Algorithm (named by SRS §1.7 and plan §5.5).
