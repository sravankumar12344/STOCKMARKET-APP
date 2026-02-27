# Deployment Guide

## Architecture
- Backend: Render Web Service (`backend/`)
- Frontend: Vercel Project (`frontend/`)

## 1) Backend Deployment (Render)

### Build and start
- Build command: `npm install`
- Start command: `npm start`
- Root directory: `backend`
- Health check: `/api/health`

### Required backend environment variables
- `NODE_ENV=production`
- `PORT=10000` (Render provides this automatically, but keep for clarity)
- `MONGO_URI=...` (MongoDB Atlas connection string)
- `DB_NAME=stock_trading_app`
- `JWT_SECRET=...` (long random secret)
- `JWT_EXPIRES_IN=1d`
- `BCRYPT_ROUNDS=12`
- `ALPHA_VANTAGE_API_KEY=...`
- `CLIENT_URLS=https://<your-frontend>.vercel.app`

Notes:
- `CLIENT_URLS` supports comma-separated origins if you have multiple frontend domains.
- A Render blueprint is included in [render.yaml](/c:/Users/srinu/OneDrive/Desktop/STOCKMARKET/render.yaml).

## 2) Frontend Deployment (Vercel)

### Build settings
- Framework preset: `Vite`
- Root directory: `frontend`
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

### Required frontend environment variable
- `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`

SPA routing support:
- [vercel.json](/c:/Users/srinu/OneDrive/Desktop/STOCKMARKET/frontend/vercel.json) rewrites all routes to `index.html`.

## 3) CORS and Production Configuration

Backend production hardening in [backend/server.js](/c:/Users/srinu/OneDrive/Desktop/STOCKMARKET/backend/server.js):
- `helmet`, `rateLimit`, `mongoSanitize`, `hpp`
- Production `trust proxy` enabled
- Dynamic allowlist CORS via `CLIENT_URLS`/`CLIENT_URL`
- Only allowed methods/headers exposed

## 4) .env Templates

- Backend template: [backend/.env.example](/c:/Users/srinu/OneDrive/Desktop/STOCKMARKET/backend/.env.example)
- Frontend template: [frontend/.env.example](/c:/Users/srinu/OneDrive/Desktop/STOCKMARKET/frontend/.env.example)

