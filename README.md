# 🏨 HashPI Hotel PMS — Enterprise Property Management System

> Built with React Vite + NestJS + PostgreSQL | Multi-Property | ASI PMS-inspired

[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-purple)](https://vite.dev)
[![NestJS](https://img.shields.io/badge/NestJS-10-red)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://typescriptlang.org)

---

## 🚀 Quick Start

```bash
# 1. Install frontend dependencies
cd apps/web
npm install

# 2. Start frontend dev server (port 3000)
npm run dev

# 3. Open browser
http://localhost:3000
```

**Demo Login:**
- Email: `admin@hashpipms.com`
- Password: `Demo@1234`
- Select any role from the demo role selector on login

---

## 🌟 Key Features

### 💰 Dual Pricing Models
| Market | Mode | Behavior |
|--------|------|----------|
| 🇮🇳 **India** | **STATIC** | Fixed prices per room type & season |
| 🇺🇸 **USA / Canada** | **DYNAMIC** | Per-date pricing, demand-based, AI-recommended |

Switch properties in the sidebar to see the pricing model change automatically.

### 📋 Complete PMS Modules
- **Dashboard** — GM KPIs, revenue charts, occupancy trends
- **Reservations** — Full booking lifecycle (Create → Check-In → Check-Out)
- **Room Rack** — Visual floor-by-floor grid with color-coded status
- **Guest CRM** — Profiles, VIP tagging, loyalty points, stay history
- **Housekeeping** — Kanban task board with staff assignment
- **Billing & Folio** — Charge posting, GST calculation, payment collection
- **Rate Plans** — Static pricing table (India) + Dynamic daily calendar (USA)
- **Reports** — Occupancy, Revenue, GST, Night Audit, Channel Performance
- **Channel Manager** — Booking.com, Expedia, Agoda, MakeMyTrip, Goibibo, Airbnb
- **POS Integration** — Restaurant, Spa, Bar, Room Service with folio posting
- **Inventory** — Stock management with low-stock alerts
- **HR Module** — Employee management, attendance, shift scheduling
- **Settings** — Pricing model toggle, GST config, notifications, security

---

## 🏗️ Architecture

```
hotel-pms/
├── apps/
│   ├── web/                    # React Vite Frontend (Port 3000)
│   │   ├── src/
│   │   │   ├── store/          # Redux Toolkit (slices)
│   │   │   ├── pages/          # All PMS pages
│   │   │   ├── components/     # Reusable UI components
│   │   │   └── index.css       # Design system
│   │   └── Dockerfile
│   └── api/                    # NestJS Backend (Port 4000)
│       ├── src/                # All modules
│       └── database/
│           └── schema.sql      # Complete PostgreSQL schema
├── docker-compose.yml          # Full stack with monitoring
└── .env.example                # Environment variables
```

---

## 🗄️ Database

Complete PostgreSQL schema with 20+ tables:
- `organizations`, `properties`, `property_settings`
- `rooms`, `room_types`
- `reservations`, `reservation_rooms`, `reservation_guests`
- `guests`, `guest_documents`
- `rate_plans`, `rate_plan_prices` (STATIC), `dynamic_prices` (DYNAMIC)
- `folios`, `folio_charges`, `payments`, `invoices`
- `housekeeping_tasks`, `lost_found`, `maintenance_requests`
- `pos_outlets`, `pos_orders`
- `channel_mappings`, `users`, `roles`, `audit_logs`
- + Inventory, HR, Finance tables

---

## 🐳 Docker Deployment

```bash
# Copy environment file
cp .env.example .env

# Start full stack
docker-compose up -d

# Services:
# Frontend: http://localhost:3000
# API:      http://localhost:4000
# Grafana:  http://localhost:3030
# RabbitMQ: http://localhost:15672
```

---

## 🔑 Demo Properties

| Property | Country | Pricing |
|----------|---------|---------|
| The Grand Palace Hotel | Mumbai, India | 🟢 STATIC |
| HashPI Resort & Spa | Goa, India | 🟢 STATIC |
| Manhattan Suites NYC | New York, USA | 🟣 DYNAMIC |
| Toronto Business Inn | Toronto, Canada | 🟣 DYNAMIC |

---

## 📊 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 6, TypeScript, Tailwind CSS |
| State | Redux Toolkit |
| Charts | Recharts |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Messaging | RabbitMQ |
| Auth | JWT, RBAC |
| Monitoring | Prometheus, Grafana |
| CI/CD | GitHub Actions |
| Cloud | AWS, Docker, Kubernetes |
