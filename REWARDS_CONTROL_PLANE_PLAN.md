# Founder Note — Rewards Control Plane: Implementation Plan

Goal: the Founder Note dashboard becomes the **single place** where Cikka Mall and Cikka Pay reward/fee logic is configured. The backend stores it, enforces it, and serves it; the Cikka app only displays what the backend says. No reward number is hard-coded anywhere after this ships.

---

## 0. Where things stand today (audit)

| Area | Current state | Problem |
|---|---|---|
| Mall rewards | Hard-coded `if/else` slabs + 8.5% / 25% reward rate in `cikka-backend/src/services/rewardsCalc.service.ts` | Changing anything needs a deploy |
| Pay rewards | Hard-coded slabs in `calculateBillPaymentRewards` (same file) | Same |
| App previews | Duplicate copies in `cikka-app/src/data/mallCatalog.ts` (`getCashbackForPrice`, `getCIPointsForPrice`) and `cikka-app/src/constants/cikkaPayRewards.ts` | App and backend can disagree |
| Seller payout / fees | Only in the HTML simulator (`index.html`): commission on net base, shipping, 2% success fee, ₹15 platform fee, TDS 0.1%, TCS 0.5%, buyer fee ₹9.99 | I found no backend implementation of this payout formula in `settlements.controller.ts` |
| Dashboard | `Founder note/src/api/rewardsAdmin.ts` calls `/api/admin/rewards/*` | **Those routes don't exist in the backend**; calls also send **no auth** |
| Bugs found | `effectiveSavings = cashback + ciPoints * 0.25` | Violates the AGENTS.md invariant (must be `ciPoints / 6`) |
| Invariant | 6 CI Points = ₹1 | HTML lets you edit "Points per ₹1" — dashboard must show it **locked** |

---

## 1. Architecture

```
Founder Note (React)  ──JWT(admin)──▶  /api/admin/rewards/*  ──▶  RewardConfig (Postgres, versioned)
                                                                       │
                                                       RewardsConfigService (cache + invalidation)
                                                                       │
             ┌─────────────────────────────────────────────────────────┼──────────────────────┐
   payment.controller (mall)                         billpayRewards.service (pay)     settlements (payout)
             │  stamps configVersionId on Order / LoyaltyLedger / BbpsTransaction
             ▼
   Cikka app  ──▶ GET /api/rewards/config (public subset, ETag)  +  POST /api/rewards/quote (authoritative)
```

Principles:
1. **Server is authoritative.** The app only previews; credits are always computed on the backend.
2. **Versioned, immutable configs.** Draft → Review → Published. Publishing creates a new version; old versions are never edited. Rollback = re-publish an old version.
3. **Snapshot at transaction time.** Every order / bill payment stores the `configVersionId` used, so later edits never change past rewards and disputes are reproducible.
4. **Guardrails before publish.** A config that makes Cikka lose money on any slab cannot be published without an explicit override.

---

## 2. Data model (Prisma)

```prisma
model RewardConfigVersion {
  id           String   @id @default(uuid())
  version      Int      @unique            // 1, 2, 3 …
  status       String                       // DRAFT | PENDING_APPROVAL | PUBLISHED | ARCHIVED | SCHEDULED
  config       Json                         // full RewardConfig document (schema below)
  checksum     String                       // sha256 of config, for cache/ETag
  effectiveFrom DateTime?                   // scheduled publishing
  createdById  String
  approvedById String?
  publishedAt  DateTime?
  changeNote   String
  createdAt    DateTime @default(now())
  @@map("reward_config_versions")
}

model RewardConfigAudit {
  id        String   @id @default(uuid())
  versionId String
  adminId   String
  action    String   // CREATE_DRAFT | EDIT | SUBMIT | APPROVE | PUBLISH | ROLLBACK | KILL_SWITCH
  diff      Json     // JSON-patch of what changed
  ip        String?
  createdAt DateTime @default(now())
  @@map("reward_config_audit")
}
```

Add `rewardConfigVersionId String?` to `Order`, `BbpsTransaction`, and `LoyaltyLedger`.
Per-seller overrides stay in the existing `SellerCommissionConfig` (add `rewardRatePercent Decimal?`), and `Seller.isSpecialSeller` stays the switch for the special-seller multiplier.

---

## 3. Config document (validated with zod, shared package)

Put the schema in a shared package (`packages/reward-config`) used by backend, dashboard, **and** app so all three agree on types and the calculation functions.

```ts
RewardConfig = {
  global: {
    ciPointsPerRupee: 6,            // LOCKED — validator rejects any other value (AGENTS.md)
    productGstPercent: 18,
    servicesGstPercent: 18,
    killSwitch: { mall: false, pay: false },   // instantly stop issuing rewards
  },
  mall: {
    buyerPlatformFee: 9.99,
    sellerPlatformFeePerItem: 15,
    successChargePercentOfGsv: 2,
    shippingPerItemDefault: 55,
    tdsPercentOfGross: 0.1,
    tcsPercentOfNetBase: 0.5,
    defaultCommissionPercentOfNetBase: 22,
    rewardRatePercent: { normal: 8.5, special: 25 },   // CI points = floor(GSV × rate × 6)
    specialSellerCashbackMultiplier: 2,
    cashbackSlabs: [ { min, max|null, cashbackMin, cashbackMax, default } … ],  // today's 5 slabs
    rewardHoldDays: 7,               // credit after delivery/return window
    perUserMonthlyCapRupees: null,
    redemptionMallCommissionPercent: 22,
  },
  pay: {
    creditCard: { slabs: [...], ciPointsPerRupeePaid: 0.1, minAmount: 1 },
    utility:    { slabs: [...], ciPointsPerRupeePaid: 0.1, minAmount: 1 },
    perUserMonthlyCapRupees: null,
    tierThresholds: { premium: 20000, vip: 50000 },
  },
  budget: { monthlyRewardBudgetRupees, alertAtPercent: 80, hardStopAtPercent: 100 },
}
```

Validator rules (block save):
- slabs sorted, contiguous, no gaps/overlaps, last slab `max = null`
- `cashbackMin ≤ default ≤ cashbackMax`, all ≥ 0
- percentages within sane bounds (e.g. commission 0–80, reward 0–40)
- `ciPointsPerRupee === 6`

---

## 4. Backend work (`cikka-backend`)

### 4.1 Calculation engine
- Refactor `RewardsCalcService` into **pure functions** that take `(input, config)`:
  - `calcMallRewards(gsv, qty, isSpecial, sellerOverride, cfg)`
  - `calcSellerPayout(gsv, qty, commissionPct, shippingPerItem, cfg)` — port the HTML exactly (net base = GSV/1.18, commission + GST, shipping + GST, 2% success + GST, platform fee + GST, TDS, TCS)
  - `calcCikkaMargin(...)` — retained cash and margin after points (HTML section 6)
  - `calcPayRewards(amount, category, cfg)`
- Keep thin wrappers with today's signatures so existing callers (`payment.controller.ts`, `billpayRewards.service.ts`) keep working, now reading the live config.
- Fix the `* 0.25` bug → `/ 6`.

### 4.2 RewardsConfigService
- `getLive()` — in-memory cache keyed by checksum; refresh on publish via Redis pub/sub (or 30 s poll if Redis isn't present), so all instances switch within seconds.
- Scheduled versions: a job flips `SCHEDULED → PUBLISHED` at `effectiveFrom`.
- On boot, if the table is empty, seed version 1 from today's hard-coded values (so behaviour is identical on day one).

### 4.3 Admin API (`/api/admin/rewards`, admin JWT + role check)
| Method | Path | Role |
|---|---|---|
| GET | `/config/live`, `/config/versions`, `/config/versions/:id` | VIEWER+ |
| POST | `/config/drafts` (clone live) | EDITOR+ |
| PUT | `/config/drafts/:id` (validate) | EDITOR+ |
| POST | `/config/drafts/:id/simulate` (impact report) | EDITOR+ |
| POST | `/config/drafts/:id/submit` | EDITOR+ |
| POST | `/config/versions/:id/approve-publish` (optional `effectiveFrom`) | SUPER_ADMIN, **not the author** |
| POST | `/config/versions/:id/rollback` | SUPER_ADMIN |
| POST | `/config/kill-switch` | SUPER_ADMIN |
| GET | `/sellers?special=true`, PUT `/sellers/:id/reward-override` | EDITOR+ |
| GET | `/analytics?range=`, `/mall-orders`, `/pay-transactions`, `/audit` | VIEWER+ |

Use the existing `AdminUser` model; add roles `REWARDS_VIEWER`, `REWARDS_EDITOR` alongside `SUPER_ADMIN`. Rate-limit and log every write to `RewardConfigAudit`.

### 4.4 Public API (app)
- `GET /api/rewards/config` → public subset only (slabs, rates, fees shown to buyers; **no** commission/margin data). Sends `ETag`; app sends `If-None-Match`.
- `POST /api/rewards/quote` → `{ channel, amount, items[] }` returns exact cashback/points the server will credit. Checkout and bill-pay confirm screens use this.

### 4.5 Crediting
- `payment.controller` and `billpayRewards.service` compute with the live config **once**, store the result + `configVersionId` on the order/transaction, and the `reward.credit` job credits exactly that stored amount (never recomputes).
- Budget check: before credit, if monthly budget hard-stop or kill switch is on → mark reward `HELD` instead of crediting, and alert.

---

## 5. Cikka app (`cikka-app`)

1. New `src/services/rewardsConfig.ts`: fetch `/rewards/config`, cache in AsyncStorage with ETag, refresh on app foreground; bundled default as offline fallback.
2. `RewardsConfigContext` exposes the config; replace `getCashbackForPrice` / `getCIPointsForPrice` in `mallCatalog.ts` and slabs in `constants/cikkaPayRewards.ts` with functions that read it (using the shared calc package).
3. Product / cart / category screens: preview from config. Checkout & bill-pay confirm: show `/rewards/quote` result. Order Placed screen: show what the server stored.
4. Keep `src/constants/rewards.ts` (`CI_POINTS_PER_RUPEE = 6`) as-is.

No app release is needed for future reward changes after this ships.

---

## 6. Founder Note dashboard

Add: login screen (admin JWT, stored in memory + httpOnly refresh), React Router, TanStack Query for data, zod forms, toasts, role-aware UI. Wire `rewardsAdmin.ts` to send `Authorization` and to the new endpoints; remove `initialRewardsRules.ts` as the data source (keep only as seed reference).

### Screens
1. **Overview** — KPIs (rewards issued ₹, CI points issued, mall vs pay split, budget used %, Cikka margin after points), trend chart, live config version + who published it, kill-switch status.
2. **Cikka Mall settings** — sections mirroring the HTML:
   - Fees: buyer fee, seller platform fee, success charge %, shipping default, TDS %, TCS %, GST % (GST/TDS/TCS behind "advanced" with a warning)
   - Commission default (% of net base)
   - Reward rates: normal %, special %, special cashback multiplier
   - Cashback slab editor (table with add/split/merge slab, live validation)
   - Hold days, per-user monthly cap
   - **Right panel = the HTML payout card**, live against the draft: GSV → net base → each deduction with its sub-calculation → net seller payout, plus buyer checkout, points credited, Cikka retained cash and margin after points, and the 4-phase lifecycle. Quick-scenario pills (Normal ₹4,000 / Special ₹6,000 / 2 items / Luxury ₹10,000) as in the HTML.
3. **Cikka Pay settings** — separate Credit Card and Utility tabs: slab editor, CI points rate, min amount, tier thresholds, monthly cap; live calculator (enter bill amount → cashback + points + tier).
4. **Special sellers** — list/search sellers, toggle special, per-seller commission & reward-rate override, effective date.
5. **Simulator & impact** — "what if": runs the draft against the last 30/90 days of real orders and bill payments and shows Δ rewards cost, Δ margin, number of users affected, slabs where margin goes negative.
6. **Versions & approvals** — list of versions, side-by-side diff (live vs draft), submit / approve / schedule / rollback, change note required.
7. **Audit log** — every action with admin, time, IP, diff; CSV export.
8. **Orders & transactions** — mall orders and pay transactions with the reward computed, config version used, credit status (PENDING / HELD / CREDITED / REVERSED).
9. **Budget & alerts** — monthly budget, alert threshold, hard stop; email/Slack webhook on breach.

### Publishing flow (what the founder experiences)
Edit draft → validation passes → "Run impact" → submit with note → second admin approves (or founder self-approves if solo, configurable) → publish now or schedule → app picks it up within ~30 s → rollback is one click.

### Guardrails in UI
- Ratio field "6 CI Points = ₹1" shown read-only with a lock icon.
- Red banner and publish blocked if any scenario gives **negative Cikka margin after points**; SUPER_ADMIN can override with a typed reason (logged).
- Confirmation modal summarising the money impact before publish.

---

## 7. Testing

- **Golden tests**: the shared calc package must reproduce the HTML simulator to the paisa for the 4 quick scenarios and a randomised table of inputs (generate expected values by running the HTML's `runAllCalculations` logic).
- **Parity tests**: today's hard-coded slab outputs == seeded version 1 outputs for every amount ₹1–₹2,00,000 (step ₹1 in CI, sample in unit tests) — guarantees no behaviour change at cutover.
- Validator unit tests (gaps, overlaps, ratio ≠ 6).
- API tests: role enforcement, author-can't-approve, ETag 304, rollback.
- Job tests: credit uses stored snapshot even after a new publish; kill switch → HELD.
- App: config fallback offline, ETag refresh.

---

## 8. Rollout phases

| Phase | Scope | Est. |
|---|---|---|
| 1 | Shared calc package + golden/parity tests; fix `0.25` bug | 3–4 days |
| 2 | Prisma models, seed v1, `RewardsConfigService`, refactor calc callers to read config; snapshot `configVersionId` | 4–5 days |
| 3 | Admin auth + admin API + audit + validation | 4–5 days |
| 4 | Dashboard: login, Mall settings (+ payout card), Pay settings, versions/diff/publish | 6–8 days |
| 5 | Public config + quote API; app migration off hard-coded tables | 3–4 days |
| 6 | Simulator/impact, budget & alerts, special sellers, orders view | 4–6 days |
| 7 | Staging soak (shadow mode: compute with config, log diff vs old code, don't use) → production cutover → remove old hard-coded code | 1 week |

Total ≈ 5–6 weeks for one full-stack developer.

---

## 9. Decisions needed from you

1. **Approval**: should publishing require a second admin, or can the founder publish alone?
2. **Seller payout**: should the backend also start *settling* sellers with the HTML formula (affects real money to sellers), or should the dashboard only show it as a simulator for now?
3. **Cashback randomness**: slabs have a min–max range — should users get the default value, or a random amount within the range?
4. **Hosting**: will Founder Note be on an internal URL behind VPN/IP allow-list (recommended) in addition to admin login?
