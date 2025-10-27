# 🚀 Quick Start Guide

## Setup (First Time Only)

```bash
# 1. Install all dependencies
npm install
npm run install:all

# 2. Start Redis
docker-compose up -d

# 3. Start everything
npm run dev
```

## Daily Development

```bash
# Start Redis (if not running)
docker-compose up -d

# Start frontend + backend
npm run dev
```

## Access

- **Dashboard**: http://localhost:3000
- **API**: http://localhost:8080/api/instances
- **Health**: http://localhost:8080/health

## Test It

```bash
# Add a test bot instance
curl -X POST http://localhost:8080/api/instances \
  -H "Content-Type: application/json" \
  -d '{
    "instanceId": "bot-test-001",
    "state": "creating_account",
    "updatedAt": "'$(date -u +%Y-%m-%dT%H:%M:%S.000Z)'"
  }'

# View in dashboard: http://localhost:3000
```

## Structure

```
frontend/  → React dashboard (port 3000)
backend/   → Node.js API + Redis (port 8080)
```

That's it! 🎉
