# Enterprise Hotel PMS — Implementation Plan
> Inspired by ASI PMS | Cloud-Native | Multi-Property | AI-Powered

## Overview

A production-ready, cloud-based Enterprise Hotel Property Management System (PMS) supporting Hotels, Resorts, Hostels, Service Apartments, and Vacation Rentals across multiple properties and countries.

**Two Key Business Rules:**
- 🇮🇳 **India Mode** — Room prices are **static** (set once per season/rate plan, not changed daily)
- 🇺🇸 **USA/Canada Mode** — Room prices are **dynamic** (change per day via yield management / demand forecasting)

---

## User Review Required

> [!IMPORTANT]
> **Static vs Dynamic Pricing Toggle** — Each property will have a `pricing_model` setting (`STATIC` or `DYNAMIC`). India-based properties use `STATIC`; USA/Canada use `DYNAMIC`. This affects Rate Plans, the Revenue Manager dashboard, and the AI pricing engine.

> [!WARNING]
> **Scope Management** — This is an extraordinarily large system. We will build it in **phases**. Phase 1 covers the core PMS. Phases 2–4 add advanced modules. Please confirm whether to proceed with all phases or a specific subset.

> [!IMPORTANT]
> **API Keys Required** — AI features (OpenAI/Gemini) and payment gateway integrations will require API keys. Placeholders will be used; you'll need to supply real keys.

---

## Open Questions

1. **Starting Phase** — Should we build all phases at once, or start with Phase 1 (Core PMS) and iterate?
2. **Currency** — Primary currency INR (India) + USD (USA)? Multi-currency support needed?
3. **GST** — India GST slabs (0%, 5%, 12%, 18%, 28%) pre-configured?
4. **Payment Gateway** — Razorpay (India) + Stripe (USA)? Or others?
5. **OTA Channels** — Which channel manager APIs to integrate first?
6. **Demo Data** — Should we seed realistic demo hotel data for testing?

---

## Project Structure

```
hotel-pms/
├── apps/
│   ├── web/                    # Next.js Frontend (Port 3000)
│   ├── api/                    # NestJS Backend (Port 4000)
│   └── booking-engine/         # Public booking site (Port 3001)
├── packages/
│   ├── shared/                 # Shared types, DTOs, constants
│   ├── ui/                     # Shared UI components
│   └── config/                 # Shared config
├── infrastructure/
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
├── .github/
│   └── workflows/              # CI/CD
└── docs/
    └── api/                    # Swagger docs
```

---

## Phase 1 — Core PMS (Week 1–4) ← **We build this first**

### Database Layer (PostgreSQL)

#### Core Tables
| Table | Description |
|-------|-------------|
| `organizations` | Hotel chains / parent companies |
| `properties` | Individual hotels/resorts (`pricing_model`: STATIC/DYNAMIC) |
| `property_settings` | Per-property config (country, currency, tax) |
| `room_types` | Room category definitions |
| `rooms` | Individual room inventory |
| `rate_plans` | Pricing plans (linked to pricing model) |
| `rate_plan_prices` | Static prices per room type |
| `dynamic_prices` | Per-date prices (only for DYNAMIC properties) |
| `reservations` | Booking records |
| `reservation_rooms` | Room assignments per reservation |
| `guests` | Guest CRM profiles |
| `guest_documents` | Passport, visa, ID docs |
| `folios` | Billing accounts per reservation |
| `folio_charges` | Line items on folios |
| `payments` | Payment records |
| `users` | Staff accounts |
| `roles` | RBAC roles |
| `permissions` | Granular permissions |
| `audit_logs` | All system actions logged |

#### Pricing Model Design
```sql
-- STATIC pricing (India)
rate_plan_prices:
  rate_plan_id, room_type_id, price, season_start, season_end

-- DYNAMIC pricing (USA/Canada)  
dynamic_prices:
  rate_plan_id, room_type_id, date, price, min_stay, restrictions
```

---

### Backend — NestJS Modules

#### Module List
| Module | Endpoints | Description |
|--------|-----------|-------------|
| `AuthModule` | `/auth/*` | JWT, refresh tokens, MFA |
| `OrganizationModule` | `/organizations/*` | Multi-property management |
| `PropertyModule` | `/properties/*` | Property CRUD + settings |
| `RoomModule` | `/rooms/*` | Room types, inventory, status |
| `ReservationModule` | `/reservations/*` | Full booking lifecycle |
| `GuestModule` | `/guests/*` | CRM, profiles, history |
| `FolioModule` | `/folios/*` | Billing, invoices |
| `PaymentModule` | `/payments/*` | Gateway integration |
| `HousekeepingModule` | `/housekeeping/*` | Tasks, inspections |
| `RatePlanModule` | `/rate-plans/*` | Pricing plans |
| `ReportsModule` | `/reports/*` | 100+ reports |
| `DashboardModule` | `/dashboard/*` | KPI aggregation |
| `ChannelModule` | `/channels/*` | OTA integrations |
| `UserModule` | `/users/*` | Staff management |
| `RoleModule` | `/roles/*` | RBAC |
| `AuditModule` | `/audit/*` | Audit logs |

#### RBAC Roles
- `SUPER_ADMIN` — Full system access
- `PROPERTY_ADMIN` — Single property full access  
- `FRONT_DESK` — Reservations, check-in/out
- `HOUSEKEEPING` — Housekeeping tasks
- `REVENUE_MANAGER` — Pricing, reports
- `FINANCE` — Billing, invoices
- `INVENTORY_MANAGER` — Stock, purchasing
- `REPORTING` — Read-only reports

---

### Frontend — Next.js Pages

#### Dashboard Pages
- `/dashboard` — General Manager overview
- `/dashboard/front-desk` — Room rack + arrivals/departures
- `/dashboard/housekeeping` — Task board
- `/dashboard/revenue` — KPI charts (ADR, RevPAR, Occupancy)
- `/dashboard/finance` — Revenue & expense summary

#### Core Pages
- `/reservations` — Reservation list + create/edit
- `/reservations/[id]` — Reservation detail + folio
- `/rooms` — Visual room rack (drag & drop)
- `/rooms/housekeeping` — Housekeeping board
- `/guests` — Guest CRM list
- `/guests/[id]` — Guest profile
- `/billing` — Folio management
- `/reports` — Report generator
- `/settings` — Property settings (pricing model toggle)
- `/rate-plans` — Rate plan management

---

## Phase 2 — Advanced Modules (Week 5–8)

### Modules
- **POS Integration** — Restaurant, Spa, Bar, Room Service
- **Channel Manager** — Booking.com, Expedia, Agoda
- **Booking Engine** — Public-facing booking website
- **HR Module** — Employees, attendance, payroll
- **Inventory Module** — Stock, PO, vendor management
- **Finance Module** — Ledger, cash book, expense tracking

---

## Phase 3 — AI & Analytics (Week 9–10)

### AI Features
1. **Occupancy Forecasting** — LSTM model + OpenAI
2. **Dynamic Price Recommender** — Demand-based pricing (USA only)
3. **Guest Sentiment Analysis** — Review NLP
4. **Upsell Engine** — Room upgrade recommendations
5. **Cancellation Risk Score** — ML classification
6. **AI Chatbot** — Front desk assistant (Gemini)

---

## Phase 4 — DevOps & Deployment (Week 11–12)

### Infrastructure
- **Docker** — Dockerfiles for each service
- **Docker Compose** — Local development stack
- **Kubernetes** — Production deployment YAMLs
- **AWS** — EC2/ECS/RDS/ElastiCache/S3/CloudFront
- **CI/CD** — GitHub Actions pipelines
- **Monitoring** — Prometheus + Grafana dashboards

---

## Proposed Changes (Phase 1 Execution)

### Infrastructure Setup

#### [NEW] `hotel-pms/` — Monorepo root
- `package.json`, `turbo.json`, `.env.example`

---

### Database

#### [NEW] `apps/api/src/database/migrations/` — All SQL migrations
#### [NEW] `apps/api/src/database/schema.sql` — Complete schema
#### [NEW] `apps/api/src/database/seed.ts` — Demo data seeder

---

### Backend (NestJS)

#### [NEW] `apps/api/` — Full NestJS application
- All modules listed above with controllers, services, DTOs, guards
- Swagger auto-documentation at `/api/docs`
- WebSocket gateway for real-time room status

---

### Frontend (Next.js)

#### [NEW] `apps/web/` — Full Next.js 14 application
- App Router with TypeScript
- ShadCN UI components
- Redux Toolkit store
- All dashboard pages with real charts (Recharts)
- Visual room rack with drag-and-drop (react-dnd)
- PDF invoice generation (react-pdf)

---

## Verification Plan

### Automated Tests
```bash
# Backend unit tests
cd apps/api && npm run test

# Frontend build check
cd apps/web && npm run build

# E2E tests
npm run test:e2e
```

### Manual Verification
1. Create a property with `pricing_model = STATIC` (India) → verify daily price editor is hidden
2. Create a property with `pricing_model = DYNAMIC` (USA) → verify per-date pricing calendar is shown
3. Make a reservation → check-in → add charges → check-out → generate invoice PDF
4. Run Night Audit report
5. Test RBAC — Front Desk user cannot access Finance module

---

## Execution Order

1. ✅ **Monorepo scaffold** — turbo + workspaces
2. ✅ **Database schema** — Complete PostgreSQL schema with all tables
3. ✅ **NestJS backend** — Auth + core modules
4. ✅ **Next.js frontend** — Layout + dashboard + core pages
5. ✅ **Integration** — Connect frontend to API
6. ✅ **Pricing module** — Static (India) + Dynamic (USA) implementation
7. ✅ **Reports** — Key reports with export
8. ✅ **Docker setup** — Local development compose file
