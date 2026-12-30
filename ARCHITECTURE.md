# Services Marketplace — Architecture

> **Status:** Source of truth for Google Antigravity agents and contributors.
> **Scope:** Nigeria-first (NGN) two-sided marketplace for services and ready-made products. One account can act as both Customer and Merchant.

---

## 1. Core Design Principles
1. **Trust before volume:** Verified merchants, real portfolios, and reviews restricted to completed, paid jobs.
2. **Three ways to transact:** Instant fixed-price booking, custom quote (with milestones), and ready-made product checkout.
3. **Phone first:** Native mobile app (Android priority, iOS from the same codebase) built for mobile data, weak networks, and push/SMS/WhatsApp alerts.
4. **Money stays on-platform:** Payments, escrow holds, chat, and reviews live inside the app. Commission is charged per completed job/order.

---

## 2. System Topology
- **3 Clients → 1 Stateless Modular Monolith API** (HTTPS + WebSocket), fronted by **Cloudflare** (CDN + firewall).
- **Mobile App (`apps/mobile`):** React Native + Expo (TypeScript). Single login with two modes:
  - *Customer tabs:* Home, Search, Bookings, Messages, Profile
  - *Merchant tabs:* Today, Requests, Calendar, Messages, Wallet
- **Website (`apps/web`):** Next.js (React, TypeScript, Tailwind). SSR landing, category/city SEO pages (e.g., `/lagos/tailors`), and public merchant profiles with deep links into the app.
- **Admin Panel (`apps/admin`):** Separate web app on the same API with its own login and mandatory 2FA. Roles: `super_admin`, `operations`, `finance`, `support`.
- **API (`apps/api`):** Node.js + TypeScript (Express or NestJS), REST under `/api/v1` with OpenAPI docs. Modular monolith—each domain module owns its data and boundaries.
- **Background Workers (`BullMQ` on Redis):** Reminders, request expiry, auto-confirm, payouts, notifications.
- **Direct-to-Storage Uploads:** Clients request signed URLs via `POST /api/v1/uploads/sign` and upload straight to Cloudinary or S3 + CDN. Large files never transit the API.

---

## 3. Tech Stack
| Layer | Technology | Notes |
| --- | --- | --- |
| Mobile | Expo (React Native) + TypeScript | EAS Build (dev/staging/prod), EAS Update, Expo Push, secure keychain |
| Web & Admin | Next.js + TypeScript + Tailwind | Deployed on Vercel; SEO structured data (`LocalBusiness`, `AggregateRating`) |
| API | Node.js + TypeScript (Express/NestJS) | Stateless; OpenAPI contract; Zod server-side validation |
| Database | MongoDB Atlas (replica set) | Multi-document transactions for bookings/ledger; `2dsphere` geo index |
| Search | Atlas Search | Synonyms (e.g., tailor/seamstress/fashion designer); Meilisearch/Typesense later |
| Cache / Queues | Redis + BullMQ | Sessions, rate limits, scheduled/background jobs |
| Realtime Chat | Socket.IO + Redis adapter | Persisted in MongoDB; tied to booking/quote/order |
| Files / CDN | Cloudinary or S3 + CDN | Resize/compress to WebP/AVIF (< ~200 KB portfolio images) |
| Payments | Paystack (primary), Flutterwave (backup) | Hosted checkout / in-app WebView; webhooks are the source of truth |
| Auth | JWT access + rotating refresh token | Secure keychain (mobile), `httpOnly` cookies (web/admin), phone OTP |
| Messaging | Resend/Postmark/SES, Termii (SMS), WhatsApp Business Cloud API, Expo Push | Preference-driven |
| Maps | Google Maps Places or Mapbox | Autocomplete + draggable pin |
| Observability | Sentry, Pino structured logs, GitHub Actions CI | Uptime monitoring |

---

## 4. API Modules (`/api/v1`)
All write endpoints must accept an **idempotency key**. All list endpoints use **cursor pagination** and optional field selection. Changes inside `/v1` must be **additive-only** (never rename or remove fields; put breaking changes in `/v2`).

- **Auth:** `POST /auth/register`, `/auth/login`, `/auth/otp/send`, `/auth/otp/verify`, `/auth/refresh`, `/auth/logout`, `/auth/password/reset`
- **App & Devices:** `GET /app/config`, `POST /devices`, `DELETE /devices/:id`
- **Users:** `GET|PATCH /me`, `/me/addresses`, `POST /me/become-merchant`
- **Catalogue:** `GET /categories`, `GET /merchants` (search, filters, sort, geo), `GET /merchants/:slug`, `GET /services/:id`, `GET /products/:id`
- **Merchant Studio:** `POST|PATCH /merchant/profile`, `/merchant/services`, `/merchant/products`, `/merchant/portfolio`, `/merchant/availability`, `/merchant/verification`
- **Availability:** `GET /merchants/:id/slots?serviceId=&date=`
- **Bookings:** `POST /bookings`, `GET /bookings`, `POST /bookings/:id/{accept,decline,reschedule,cancel,start,complete,confirm,extras}`
- **Quotes:** `POST /quote-requests`, `POST /quote-requests/:id/quotes`, `POST /quotes/:id/{accept,reject}`
- **Orders:** `POST /orders`, `GET /orders`, `POST /orders/:id/{dispatch,confirm-receipt}`
- **Payments:** `POST /payments/initialize`, `POST /webhooks/paystack` (signature-verified), `GET /payments/:id`
- **Wallet:** `GET /wallet`, `GET /wallet/ledger`, `POST /payouts`, `POST|DELETE /wallet/bank-accounts`
- **Reviews:** `POST /reviews`, `POST /reviews/:id/reply`, `GET /merchants/:id/reviews`
- **Chat:** `GET /conversations`, `GET|POST /conversations/:id/messages` + Socket.IO events
- **Notifications:** `GET /notifications`, `PATCH /notifications/:id/read`, `PUT /me/notification-preferences`
- **Uploads:** `POST /uploads/sign`
- **Disputes & Reports:** `POST /disputes`, `POST /reports`
- **Admin:** `/admin/merchants/verification`, `/admin/users`, `/admin/categories`, `/admin/disputes/:id/resolve`, `/admin/payouts`, `/admin/reports`, `/admin/settings/commission`

---

## 5. Data Model (Core Collections)
Money-related records (`ledgerEntries`, `payments`, `payouts`) are **append-only**. Wallet balances are always derived from the ledger.

- **Identity:** `users`, `addresses`, `devices`, `merchantProfiles`, `verifications`
- **Catalogue:** `categories` (self-referencing tree with `attributeSchema`), `services` (`pricingType`: `fixed` | `call-out` | `quote`), `products` (variants: size, colour, price, stock), `portfolioItems`, `availability`
- **Transactions:** `bookings`, `quoteRequests`, `quotes` (milestones), `orders`
- **Money:** `payments`, `ledgerEntries` (`hold`, `release`, `commission`, `refund`, `payout`), `wallets`, `payouts`
- **Trust & Comms:** `reviews`, `conversations`, `messages`, `notifications`, `disputes`, `reports`, `auditLogs`

**Critical launch indexes:**
- `merchantProfiles`: `2dsphere` index on location; compound `(categoryId, ratingAvg, active)`
- `bookings`: `(merchantId, slotStart)` to prevent double-booking

---

## 6. Lifecycle & Business Rules
- **Booking state machine:** `Requested` (funds held) → `Confirmed` (slot blocked) → `In progress` (on the way / started / progress photos) → `Completed` → `Closed` (customer confirms or auto-confirms; funds released, reviews open).
  - **Exits:** `Declined` (full refund), `Cancelled` (refund by policy), `Disputed` (funds frozen; admin decides release, refund, or split).
- **Orders:** Same flow using `dispatched` and `delivered`.
- **Quotes:** Enter at `Confirmed` when customer accepts and pays first milestone; subsequent milestones repeat hold/release.
- **Anti-circumvention:** Mask phone numbers and emails until a booking/order is paid; flag contact info pasted in pre-payment chat.
- **Ranking:** Use Bayesian smoothed rating $\text{rating}_{adj} = \frac{v \cdot R + m \cdot C}{v + m}$ ($m = 5$ to start) combined with distance, completion/on-time rate, response time, recent activity, verification tier, and capped "Featured" boost.

---

## 7. Security & Performance Targets
- **Auth & Secrets:** `argon2`/`bcrypt` password hashes, short-lived JWTs + rotating refresh tokens, OTP rate limiting, RBAC + ownership checks on every route. Never ship gateway secrets or API keys in client apps.
- **Uploads & Inputs:** Zod validation on every route; sanitize rich text; validate/re-encode uploaded images; encrypt ID/business documents at rest.
- **Payments:** Never touch card data; use gateway hosted checkout/WebView; verify webhook signatures; make handlers strictly idempotent.
- **Targets:** Web LCP < 2.5s (4G, mid-range phone); Mobile Home usable ~3s; API reads p95 < 300ms; portfolio images < ~200 KB (WebP/AVIF).