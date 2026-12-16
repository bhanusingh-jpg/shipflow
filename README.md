# ShipFlow

**End-to-end logistics booking portal** inspired by real PTL / multi-carrier platforms (quote → serviceability → book → orchestrate → label → track → cancel).

Public repo: https://github.com/bhanusingh-jpg/shipflow

---

## Why this is CV-worthy

Mirrors production logistics backend concerns without using employer IP:

| Capability | What ShipFlow shows |
|------------|---------------------|
| Combined portal | React admin + NestJS API for ops workflows |
| Rate / quote engine | Zone-based ₹/kg, volumetric weight, fuel, COD fee, GST, ETA |
| Pincode serviceability | Per-partner lane rules before booking |
| Partner adapters | Common interface; SwiftShip / MetroExpress / LocalHaul |
| Booking orchestration | Persisted steps: VALIDATE → CREATE → LABEL → TRACKING |
| Tracking webhooks | Public carrier callback + simulate OFD/Delivered |
| Analytics | Success rate, freight totals, partner mix |
| Ops DX | Swagger UI, retry failed orchestration, clear partner errors |
| Run anywhere | Docker Compose **or** in-memory Mongo |

---

## Architecture

```
UI (React) ──JWT──► API (NestJS)
                      ├─ /rates/quote | serviceability
                      ├─ /bookings (+ retry)
                      ├─ /partners (adapter factory)
                      ├─ /tracking/webhook (public)
                      ├─ /analytics/dashboard
                      └─ Orchestrator (step workflow)
                             └─ Partner adapters
```

---

## Quick start

### Option A — memory Mongo (no Docker)

```bash
cd backend && npm install && npm run start:memory
cd frontend && npm install && npm run dev
```

### Option B — Docker

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Web | http://localhost:5173 |
| API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |
| Health | http://localhost:3000/api/health |

**Demo login:** `demo@shipflow.dev` / `ShipFlow@123`

---

## Demo script (interview)

1. Login → Dashboard (empty or stats)  
2. **New booking → Compare rates** (see serviceable vs not, grand totals)  
3. Book cheapest or pick a partner → watch orchestration steps  
4. Open booking → **Simulate tracking webhook** (PICKED_UP → DELIVERED)  
5. Try MetroExpress + COD → fails with clear reason → **Retry** after fixing  

```bash
cd backend && node ../scripts/e2e-smoke.mjs
```

---

## API map

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/auth/login` | — | JWT |
| POST | `/api/rates/quote` | JWT | Multi-carrier quote |
| POST | `/api/rates/serviceability` | JWT | Lane check |
| POST | `/api/bookings` | JWT | Quote snapshot + orchestrate |
| POST | `/api/bookings/:id/retry` | JWT | Re-run failed flow |
| POST | `/api/tracking/webhook` | public | Partner status callback |
| GET | `/api/analytics/dashboard` | JWT | Ops metrics |

---

## CV one-liner

> **ShipFlow** — Full-stack logistics portal: multi-carrier rate quotes & serviceability, partner-adapter booking orchestration, tracking webhooks, ops dashboard; NestJS · MongoDB · React · Docker · Swagger.

MIT — personal portfolio. Not affiliated with any employer.
