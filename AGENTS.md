# AGENTS.md — Operating Rules for Antigravity Agents

Read `ARCHITECTURE.md` before writing code. Treat it as the authoritative specification.

## 1. Repository Boundaries
Organize work strictly within these boundaries (do not invent new top-level apps or packages without explicit approval):
- `apps/mobile` — Expo (React Native, TypeScript). UI screens, navigation, camera/push/secure-store hooks.
- `apps/web` — Next.js (TypeScript, Tailwind). SSR SEO pages, public merchant storefronts, deep links.
- `apps/admin` — Separate Next.js app for internal staff (`super_admin`, `operations`, `finance`, `support`) with 2FA.
- `apps/api` — Node.js + TypeScript modular monolith (`/api/v1`). Each domain module (`auth`, `users`, `catalogue`, `bookings`, `quotes`, `orders`, `payments`, `wallet`, `reviews`, `chat`, `notifications`, `disputes`, `admin`) owns its routes, services, validators, and models.
- `packages/shared` (if created) — Shared TypeScript types, Zod schemas, and constants only. No secrets or DB clients.

## 2. Hard Engineering Rules (Never Violate)
1. **No microservices:** Keep everything inside the modular monolith API (`apps/api`).
2. **No direct file uploads through the API:** Always generate a signed URL via `POST /api/v1/uploads/sign` and upload client-to-storage.
3. **Ledger & money invariants:**
   - Never mutate a balance directly without writing an append-only `ledgerEntries` record.
   - Wrap booking confirmation, payment hold/release, commission split, refund, and payout state changes in **MongoDB multi-document transactions**.
   - Make `POST /webhooks/paystack` and all write endpoints **strictly idempotent** (signature-verify webhooks before processing).
   - **Webhooks are the single source of truth** for payment status—never mark a booking/order paid from a client callback alone.
4. **Backward-compatible `/v1` API:** Old mobile installs persist for months. Only make **additive** changes to `/v1` (never rename or remove existing fields). Use cursor pagination on list endpoints.
5. **Security & privacy:**
   - Never put gateway secrets or server API keys in `apps/mobile` or `apps/web`.
   - Enforce RBAC + resource ownership checks on every protected route.
   - Mask direct contact details (phone/email) in responses and chat until the associated booking/quote/order is paid.
   - Validate every request body/query/param with **Zod**.
6. **Admin isolation:** Every mutating admin endpoint must write an entry to `auditLogs` (`actor`, `action`, `before`, `after`).
7. **Scope discipline:** Build **MVP** items only (auth/OTP, onboarding, catalogue, availability, search, bookings, quotes, single-merchant orders, Paystack escrow/wallet/payouts, chat, push/SMS/WhatsApp, reviews, disputes, admin queues). Do **not** scaffold P2/P3 features (multi-merchant cart, recurring bookings, urgent broadcast, team accounts, calendar sync, referrals) unless explicitly requested.

## 3. UI & Figma Integration Rules
- **Thin UI components:** Keep screen/page components focused on layout and presentation. Put API calls, caching, and mutations in hooks/services.
- **Design tokens first:** Extract Figma colors, typography, spacing, and radii into shared theme tokens before building feature screens.
- **Mobile mode separation:** Respect the two-mode tab structure in `apps/mobile` (Customer vs. Merchant) and persist the active mode on-device.
- **Network resilience:** Always implement loading, empty, and error states; compress images before upload for mobile data.

## 4. MVP Build Sequence
When executing multi-step tasks, follow this dependency order:
1. API foundations (auth/OTP, roles, `GET /app/config`, `POST /devices`, merchant onboarding & admin verification).
2. Mobile & web app shells (navigation, Customer/Merchant mode switch, shared design tokens).
3. Catalogue & availability (categories, services, products, portfolio, weekly calendar, signed uploads).
4. Search/filters + public Next.js SEO pages.
5. Bookings & quotes flow (end-to-end without live money first).
6. Payments, ledger, escrow & payouts (Paystack sandbox + webhook tests).
7. Realtime chat (Socket.IO) & notifications (Expo Push, Termii SMS, WhatsApp).
8. Reviews, disputes, and remaining admin consoles.

## 5. Verification Before Completing Any Task
Before reporting a task as done:
1. Run typecheck, lint, and tests for every touched package/app.
2. Confirm any new/changed `/api/v1` endpoint updates the OpenAPI spec and includes Zod validation.
3. For payment, booking, or ledger changes, include tests covering idempotency and failure/rollback paths.
4. For UI tasks built from Figma, verify rendered output against the referenced Figma frame/node ID and note any visual diffs.