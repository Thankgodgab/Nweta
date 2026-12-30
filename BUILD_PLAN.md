# Services Marketplace — GitHub Copilot Build Plan

> **How to use this file:** Run one phase at a time in Copilot Agent Mode. Do not start the next phase until the **Verification Gate** passes. Reference `ARCHITECTURE.md`, `AGENTS.md`, and `docs/design/` in every prompt.

---

## Global Rules for Copilot (Read First)
- Follow `ARCHITECTURE.md` (single Node/TS modular monolith API, Expo mobile app, Next.js web & admin) and `AGENTS.md` (strict MVP scope only; no microservices).
- Never mutate wallet balances directly—always write append-only `ledgerEntries` inside MongoDB transactions.
- Never trust client callbacks for payments—Paystack webhooks are the source of truth and must be signature-verified and idempotent.
- Never route file uploads through the API—use signed URLs via `POST /api/v1/uploads/sign`.
- Keep all `/api/v1` changes additive-only and validate every request with Zod.
- Mask phone numbers/emails until a booking/quote/order is paid.

---

## Phase 0 — Workspace Skeleton & Guardrails
**Goal:** Set up the monorepo, TypeScript configs, and health check without any marketplace features.

- **Targets:** `package.json`, `pnpm-workspace.yaml` (or npm workspaces), `apps/api`, `apps/web`, `apps/admin`, `apps/mobile`, `packages/shared`, `.gitignore`, `.env.example`
- **Copilot Prompt:**
  > Read `ARCHITECTURE.md` and `AGENTS.md`. Scaffold the monorepo skeleton with:
  > - `apps/api` (Node.js + TypeScript, Express/NestJS, `GET /api/v1/health`, Zod, Pino logger)
  > - `apps/web` (Next.js + TypeScript + Tailwind)
  > - `apps/admin` (Next.js + TypeScript + Tailwind)
  > - `apps/mobile` (Expo + TypeScript)
  > - `packages/shared` (shared TypeScript types, enums, constants)
  > Add root scripts for `dev`, `build`, `lint`, and `typecheck`. Do not implement auth, DB models, or UI screens yet.
- **Verification Gate:** `typecheck` and `lint` exit `0` across all workspaces; `GET /api/v1/health` returns `200 OK`.

---

## Phase 1 — Design Tokens & Mobile/Web App Shells
**Goal:** Establish the design system from `docs/design/` and wire the two-mode mobile navigation.

- **Targets:** `packages/shared/src/theme/*`, `apps/mobile/app/*` (or `src/navigation/*`), `apps/web/src/styles/*`
- **Copilot Prompt:**
  > Using `docs/design/tokens.json` (or `docs/design/tokens.md`) and `AGENTS.md`, create shared design tokens (colors, typography, spacing, radii) and base UI primitives (Button, Input, Card, Badge, EmptyState, ErrorState, LoadingSkeleton). Then build the `apps/mobile` navigation shell with persistent Customer/Merchant mode switching:
  > - Customer tabs: `Home`, `Search`, `Bookings`, `Messages`, `Profile`
  > - Merchant tabs: `Today`, `Requests`, `Calendar`, `Messages`, `Wallet`
  > Use placeholder screens only. Ensure loading, empty, and error states exist.
- **Verification Gate:** Mobile app launches cleanly in Expo; switching between Customer and Merchant modes persists across app reload.

---

## Phase 2 — API Foundations, Auth & Merchant Verification
**Goal:** Implement identity, phone OTP, device push registration, and admin verification queues.

- **Targets:** `apps/api/src/modules/{auth,users,devices,admin}`, `GET /api/v1/app/config`
- **Copilot Prompt:**
  > Implement Phase 2 in `apps/api` per `ARCHITECTURE.md`:
  > 1. MongoDB schemas: `users`, `addresses`, `devices`, `merchantProfiles`, `verifications`, `auditLogs`.
  > 2. Auth endpoints: register, login (argon2/bcrypt), phone OTP send/verify (rate-limited), JWT access + rotating refresh token (cookie for web/admin, bearer for mobile), logout, password reset.
  > 3. App/Device endpoints: `GET /api/v1/app/config`, `POST /api/v1/devices`, `DELETE /api/v1/devices/:id`.
  > 4. User endpoints: `GET|PATCH /api/v1/me`, `/me/addresses`, `POST /api/v1/me/become-merchant`.
  > 5. Admin verification endpoints (`/api/v1/admin/merchants/verification`) with RBAC and mandatory `auditLogs` writes.
  > Include Zod validation, OpenAPI updates, and ownership checks on every route.
- **Verification Gate:** Auth, OTP, and role-guard tests pass; unauthenticated or unauthorized requests return `401`/`403`.

---

## Phase 3 — Uploads, Catalogue & Availability
**Goal:** Enable merchants to build storefronts, list services/products, upload media directly to storage, and manage weekly availability.

- **Targets:** `apps/api/src/modules/{uploads,catalogue,availability}`, `apps/mobile` merchant studio screens
- **Copilot Prompt:**
  > Implement direct-to-storage signed uploads (`POST /api/v1/uploads/sign`), catalogue collections (`categories`, `services`, `products`, `portfolioItems`, `availability`), and the merchant studio CRUD endpoints from `ARCHITECTURE.md`. Add `2dsphere` geo index on `merchantProfiles` and compound `(categoryId, ratingAvg, active)` index. Then build the mobile Merchant Studio screens matching `docs/design/` screenshots.
- **Verification Gate:** Merchants can create a service (`fixed`, `call-out`, `quote`), a product with variants, and weekly availability; `GET /api/v1/merchants/:id/slots` returns open slots accurately.

---

## Phase 4 — Search, Filters & SEO Web Pages
**Goal:** Ship customer discovery in both the mobile app and crawlable Next.js pages.

- **Targets:** `apps/api/src/modules/catalogue`, `apps/web/src/app/[city]/[category]/page.tsx`, `apps/web/src/app/m/[slug]/page.tsx`, `apps/mobile` Home & Search screens
- **Copilot Prompt:**
  > Build `GET /api/v1/merchants` search with filters (category, area/radius, price range, rating, verified only, available date) and Bayesian smoothed rating ranking from `ARCHITECTURE.md`. Implement cursor pagination. Build `apps/mobile` Home and Search screens using `docs/design/` references, plus SSR Next.js SEO pages (`/lagos/tailors` pattern and merchant storefront slugs) with `LocalBusiness` and `AggregateRating` JSON-LD and deep links into the app.
- **Verification Gate:** Search returns ranked, paginated results with masked contact details; Next.js pages build and render valid SSR HTML with structured data.

---

## Phase 5 — Bookings, Quotes & Single-Merchant Orders (No Live Money Yet)
**Goal:** Prove the full transaction state machine before connecting Paystack.

- **Targets:** `apps/api/src/modules/{bookings,quotes,orders}`, mobile Customer/Merchant booking & quote screens
- **Copilot Prompt:**
  > Implement the `bookings`, `quoteRequests`, `quotes` (milestones), and single-merchant `orders` modules per `ARCHITECTURE.md`. Enforce the state machine (`Requested` -> `Confirmed` -> `In progress` -> `Completed` -> `Closed`, with `Declined`, `Cancelled`, `Disputed` exits) and compound index `(merchantId, slotStart)` to prevent double-booking. Build the matching mobile screens referencing `docs/design/` frames. Mock payment confirmation behind a dev-only flag so flows can be tested end-to-end.
- **Verification Gate:** Double-booking the same slot fails cleanly; quote milestones and order dispatch/receipt transitions pass integration tests.

---

## Phase 6 — Paystack Payments, Escrow Ledger & Payouts
**Goal:** Wire real money movement with strict idempotency and MongoDB transactions.

- **Targets:** `apps/api/src/modules/{payments,wallet}`, `apps/api/src/workers/payouts.ts`
- **Copilot Prompt:**
  > Implement `payments`, append-only `ledgerEntries` (`hold`, `release`, `commission`, `refund`, `payout`), derived `wallets`, and `payouts`. Wire Paystack initialize (`POST /api/v1/payments/initialize`) and signature-verified, strictly idempotent webhook (`POST /api/v1/webhooks/paystack`). Wrap hold/release/commission/refund/payout transitions in MongoDB multi-document transactions. Add BullMQ workers for request expiry, auto-confirm, and payouts. Include idempotency and rollback tests.
- **Verification Gate:** Replaying the same Paystack webhook twice does not duplicate ledger entries; wallet balances match the sum of `ledgerEntries`.

---

## Phase 7 — Realtime Chat & Multi-Channel Notifications
**Goal:** Ship in-app chat tied to bookings/quotes/orders and push/SMS/WhatsApp/email alerts.

- **Targets:** `apps/api/src/modules/{chat,notifications}`, `apps/api/src/workers/notifications.ts`
- **Copilot Prompt:**
  > Implement Socket.IO chat (Redis adapter) backed by `conversations` and `messages` collections. Attach every conversation to a booking, quote, or order, and mask/flag phone numbers or emails pasted prior to payment. Implement BullMQ notification dispatchers for Expo Push, Termii SMS, WhatsApp Business Cloud API, and Email driven by user preferences. Connect the `Messages` tab in `apps/mobile`.
- **Verification Gate:** Two users exchange messages live with persistence on reload; pre-payment phone numbers are masked/flagged in chat.

---

## Phase 8 — Reviews, Disputes & Admin Console
**Goal:** Complete trust loops and operational tools required for launch.

- **Targets:** `apps/api/src/modules/{reviews,disputes,reports,admin}`, `apps/admin`
- **Copilot Prompt:**
  > Implement `reviews` (restricted to completed & paid jobs; one per job; merchant reply only, no merchant delete; fake-review checks), `disputes` (freezes related funds), and `reports`. Build the separate `apps/admin` Next.js console (2FA required) with queues for verification, user management, categories, content moderation, dispute resolution (release/refund/split), and finance/payouts. Every mutating admin action must write to `auditLogs`.
- **Verification Gate:** Reviews fail for unpaid/incomplete jobs; resolving a dispute writes ledger entries and logs the admin action.

---

## Phase 9 — Hardening & Launch Readiness
- Configure Sentry, Pino structured logs, rate limits, and GitHub Actions CI.
- Verify Android builds via EAS Build on low-end devices and slow networks.
- Confirm Paystack sandbox tests, webhook retries, backup restore test, and NDPA 2023 privacy/account-deletion flows.