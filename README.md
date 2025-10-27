# TikTok Bot Tracker - Full Stack

Real-time bot instance monitoring system with React frontend, Node.js backend, and Redis storage.

## 🏗️ Project Structure

```
TikTok-BotTracker/
├── frontend/              # React dashboard
├── backend/               # Node.js API + Redis
├── docker-compose.yml     # Redis setup
└── package.json          # Root commands
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all project dependencies
npm run install:all
```

### 2. Start Redis

```bash
# Using Docker (recommended)
docker-compose up -d

# OR install Redis locally
# macOS: brew install redis && redis-server
# Ubuntu: sudo apt install redis-server && redis-server
```

### 3. Run Both Services

```bash
# Start frontend + backend together
npm run dev
```

**Or run separately:**

```bash
# Terminal 1: Backend
npm run dev:backend

# Terminal 2: Frontend  
npm run dev:frontend
```

## 📊 Access Points

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:8080/api/instances
- **Health Check**: http://localhost:8080/health
- **Redis**: localhost:6379

## 📁 Detailed Structure

### Frontend (`/frontend`)
React dashboard that displays bot instances in real-time.

**Tech Stack:**
- React 18
- Vite
- Plain CSS

**Commands:**
```bash
cd frontend
npm run dev      # Development server
npm run build    # Production build
```

### Backend (`/backend`)
Node.js API that stores/retrieves bot instances from Redis.

**Tech Stack:**
- Express.js
- Redis client
- CORS enabled

**Commands:**
```bash
cd backend
npm run dev      # Development with nodemon
npm start        # Production
```

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/instances?page=1&pageSize=20` | Get paginated instances |
| POST | `/api/instances` | Create/update instance |
| GET | `/health` | Health check |

## 🔧 Configuration

### Frontend `.env` (`/frontend/.env`)
```
VITE_API_BASE_URL=http://localhost:8080/api
```

### Backend `.env` (`/backend/.env`)
```
PORT=8080
REDIS_URL=redis://localhost:6379
```

## 📝 Usage Example

### Storing Bot Instance (Backend)

```javascript
// POST to http://localhost:8080/api/instances
{
  "instanceId": "bot-001",
  "state": "creating_account",
  "updatedAt": "2025-10-26T17:30:00.000Z"
}
```

### How Your Bot Code Would Use This

```javascript
const axios = require('axios');

async function updateBotStatus(botId, state) {
  await axios.post('http://localhost:8080/api/instances', {
    instanceId: botId,
    state: state,
    updatedAt: new Date().toISOString()
  });
}

// In your bot code:
await updateBotStatus('bot-001', 'creating_account');
await updateBotStatus('bot-001', 'uploading_video');
await updateBotStatus('bot-001', 'completed_successfully');
```

## 🗄️ Redis Data Structure

Bot instances are stored as:
```
Key: bot:instance:{instanceId}
Value: JSON stringified object
{
  "instanceId": "bot-001",
  "state": "creating_account", 
  "updatedAt": "2025-10-26T17:30:00.000Z"
}
```

## 🧪 Testing

### Test Backend Directly

```bash
# Get instances
curl http://localhost:8080/api/instances?page=1&pageSize=20

# Create instance
curl -X POST http://localhost:8080/api/instances \
  -H "Content-Type: application/json" \
  -d '{
    "instanceId": "bot-test-001",
    "state": "creating_account",
    "updatedAt": "2025-10-26T17:30:00.000Z"
  }'

# Health check
curl http://localhost:8080/health
```

### Check Redis Data

```bash
# Connect to Redis
redis-cli

# List all bot instances
KEYS bot:instance:*

# Get specific instance
GET bot:instance:bot-001

# Count instances
KEYS bot:instance:* | wc -l
```

## 📦 Production Build

```bash
# Build frontend
npm run build

# Frontend build will be in: frontend/dist/

# Deploy backend normally (runs with: npm start)
```

## 🐳 Docker Setup (Optional Full Stack)

If you want to containerize everything:

```dockerfile
# See deployment docs in frontend/DEPLOYMENT.md
```

## 🔄 Data Flow

```
Your Bot Script
      ↓
  POST to Backend API
      ↓
  Backend saves to Redis
      ↓
  Frontend polls API every 5s
      ↓
  Backend reads from Redis
      ↓
  Frontend displays in dashboard
```

## 🛠️ Development Workflow

1. **Start Redis**: `docker-compose up -d`
2. **Start Backend**: `npm run dev:backend`
3. **Start Frontend**: `npm run dev:frontend`
4. **Your bot updates**: POST to backend API
5. **View dashboard**: http://localhost:3000

## 📚 Documentation

- Frontend docs: `frontend/README.md`
- API spec: `frontend/API.md`
- Deployment: `frontend/DEPLOYMENT.md`

## ⚙️ Available Scripts

```bash
npm run dev              # Run frontend + backend
npm run dev:frontend     # Run only frontend
npm run dev:backend      # Run only backend
npm run build            # Build frontend for production
npm run install:all      # Install all dependencies
```

## 🔧 Troubleshooting

**Frontend can't connect to backend:**
- Check backend is running on port 8080
- Check CORS is enabled in backend
- Verify `.env` files are correct

**Backend can't connect to Redis:**
- Check Redis is running: `redis-cli ping`
- Verify REDIS_URL in `.env`
- Check docker-compose is running: `docker ps`

**No data showing in frontend:**
- POST some test data to backend
- Check backend logs
- Verify Redis has data: `redis-cli KEYS bot:instance:*`

## 📄 License

MIT

## 🤝 Contributing

See `frontend/CONTRIBUTING.md`
