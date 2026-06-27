# KHQR POS — Monorepo

A full-stack point-of-sale system using **NBC Bakong KHQR** for payments.

## Structure

```
khqr/
├── backend/    Spring Boot 4.x + PostgreSQL
└── frontend/   React + Vite
```

## Running Locally

### 1. Start the Backend

```bash
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080
```

### 2. Start the Frontend

```bash
cd frontend
npm install       # first time only
npm run dev
# Runs on http://localhost:5173
```

### API Endpoints (Backend)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/orders/checkout` | Create order + generate KHQR |
| GET  | `/api/orders/status/{md5}` | Poll payment status |

## Flow

1. Enter amount + currency → **Generate KHQR**
2. Scan QR with **Bakong** mobile app
3. Frontend polls `/status` every 3 seconds
4. Screen updates to **PAID** ✅ or **EXPIRED** ❌
