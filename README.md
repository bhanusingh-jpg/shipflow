# ShipFlow

**End-to-end logistics booking portal** — create shipments, hand off to courier partners, generate labels, track status, and cancel — with a clear partner-adapter layer and step-based booking orchestration.

Built as a portfolio project mirroring real logistics backend patterns (multi-partner APIs + resilient multi-step booking).

---

## What it demonstrates

| Area | Implementation |
|------|----------------|
| Combined portal | React admin UI + NestJS API for book → label → track → cancel |
| Partner integrations | Common adapter interface; **3 mock couriers** (SwiftShip, MetroExpress, LocalHaul) |
| Orchestration | Multi-step booking workflow with persisted step status (validate → partner create → label → tracking) |
| Auth | JWT register / login |
| Data | MongoDB (bookings, users, tracking events) |
| Ops-friendly errors | Partner failures return clear messages — no silent drops |
| Run anywhere | Docker Compose (API + Web + Mongo) |

---

## Architecture

```
┌─────────────────┐     JWT      ┌──────────────────┐
│  ShipFlow Web   │ ───────────► │  ShipFlow API    │
│  (React / Vite) │              │  (NestJS)        │
└─────────────────┘              └────────┬─────────┘
                                          │
                    ┌─────────────────────┼─────────────────────┐
                    ▼                     ▼                     ▼
              Orchestrator         Partner Factory         MongoDB
           (step workflow)      SwiftShip / MetroExpress
                                / LocalHaul (mock APIs)
```

**Booking flow (orchestration steps)**

1. `VALIDATE` — address, weight, service type  
2. `CREATE_WITH_PARTNER` — map payload → partner API → AWB / tracking ID  
3. `GENERATE_LABEL` — PDF-ready label payload  
4. `REGISTER_TRACKING` — initial tracking event (`BOOKED`)  
5. Done → status `CONFIRMED` (or `FAILED` with reason)

---

## Quick start (Docker)

```bash
cd shipflow
docker compose up --build
```

| Service | URL |
|---------|-----|
| Web portal | http://localhost:5173 |
| API | http://localhost:3000/api |
| API health | http://localhost:3000/api/health |
| MongoDB | localhost:27017 |

**Demo login** (seeded on first API start):

- Email: `demo@shipflow.dev`
- Password: `ShipFlow@123`

---

## Local development (without Docker for app)

```bash
# Terminal 1 — Mongo
docker compose up mongo -d

# Terminal 2 — API
cd backend
cp .env.example .env
npm install
npm run start:dev

# Terminal 3 — Web
cd frontend
npm install
npm run dev
```

### No Docker / no Mongo installed?

```bash
cd backend
npm install
npm run start:memory   # in-memory MongoDB
```

---

## API overview

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT |
| GET | `/api/partners` | List available couriers |
| POST | `/api/bookings` | Create booking (runs orchestration) |
| GET | `/api/bookings` | List my bookings |
| GET | `/api/bookings/:id` | Booking detail + tracking |
| POST | `/api/bookings/:id/cancel` | Cancel with partner |
| GET | `/api/bookings/:id/label` | Shipping label JSON |

All booking routes require `Authorization: Bearer <token>`.

---

## Project layout

```
shipflow/
├── backend/          # NestJS API
├── frontend/         # React (Vite) portal
├── docker-compose.yml
├── docs/             # Design notes
└── README.md
```

---

## CV one-liner

> **ShipFlow** — End-to-end logistics portal: multi-partner booking APIs, step-based orchestration, tracking UI; NestJS + MongoDB + React + Docker.

---

## License

MIT — personal portfolio project. Not affiliated with any employer.
