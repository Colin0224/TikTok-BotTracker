# TikTok BotTracker API - Quick Start Guide

A real-time dashboard for monitoring bot instances with automatic TTL-based cleanup.

## 🚀 Quick Start

### 1. Start the Services

```bash
# From project root
npm run dev
```

This starts:
- **Backend**: `http://localhost:8080`
- **Frontend Dashboard**: `http://localhost:3001`

### 2. Send Bot Status

Your bots should call this endpoint every 10-30 seconds:

```bash
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{
    "instanceId": "bot-001",
    "state": "running"
  }'
```

**Response:**
```json
{"ok": true}
```

### 3. View Dashboard

Open in browser: **http://localhost:3001**

The dashboard auto-refreshes every 5 seconds and shows all active bots.

---

## 📡 API Endpoints

### POST /api/instance-status

**Purpose**: Bots report their current state (heartbeat)

**URL**: `http://localhost:8080/api/instance-status`

**Method**: `POST`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "instanceId": "bot-001",      // Required: Unique bot identifier
  "state": "creating_account"   // Required: Current state (any string)
}
```

**Response**:
```json
{"ok": true}
```

**Example**:
```bash
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-123","state":"uploading_video"}'
```

---

### GET /api/instances/live

**Purpose**: Get all currently active bot instances

**URL**: `http://localhost:8080/api/instances/live`

**Method**: `GET`

**Response**:
```json
[
  {
    "instanceId": "bot-001",
    "state": "creating_account",
    "lastSeen": "2025-10-27T00:31:25.398Z"
  },
  {
    "instanceId": "bot-002",
    "state": "running",
    "lastSeen": "2025-10-27T00:31:30.123Z"
  }
]
```

**Example**:
```bash
curl http://localhost:8080/api/instances/live
```

---

## 🎨 State-Based Dashboard Colors

The dashboard automatically highlights instances based on their `state`:

| State Contains | Color | Meaning |
|---------------|-------|---------|
| `"error"` or `"failed"` | 🔴 Red | Error detected |
| `"completed"` or `"success"` | 🟢 Green | Successfully completed |
| No ping for 30+ seconds | 🔴 Red | Stalled/Not responding |
| Anything else | 🔵 Blue | Active/In progress |

### Recommended State Values

```
"starting"
"creating_account"
"logging_in"
"uploading_video"
"processing"
"completed"
"error_captcha"
"error_banned"
"failed"
```

You can use any string - these are just recommendations for clarity.

---

## ⏱️ TTL (Time To Live) Behavior

- **TTL**: 60 seconds
- **Bot Heartbeat**: Send status every 10-30 seconds
- **Auto-Cleanup**: Bots that stop reporting disappear after 60 seconds
- **Dashboard Refresh**: Every 5 seconds
- **Stall Detection**: Shows red if no ping for 30+ seconds

### Why TTL?

The dashboard shows **live state only**. If a bot crashes or stops reporting, it automatically disappears within 60 seconds. No manual cleanup needed!

---

## 🧪 Testing Examples

### Example 1: Single Bot Lifecycle

```bash
# 1. Bot starts
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-001","state":"starting"}'

# 2. Bot creates account
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-001","state":"creating_account"}'

# 3. Bot completes
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-001","state":"completed"}'

# 4. Check dashboard
curl http://localhost:8080/api/instances/live
```

### Example 2: Multiple Bots

```bash
# Start 3 bots
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-001","state":"running"}'

curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-002","state":"creating_account"}'

curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-003","state":"uploading_video"}'

# View all
curl http://localhost:8080/api/instances/live
```

### Example 3: Error Handling

```bash
# Bot encounters error
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-001","state":"error_captcha"}'

# Check dashboard - will show RED
curl http://localhost:8080/api/instances/live
```

### Example 4: TTL Expiration

```bash
# 1. Add a bot
curl -X POST http://localhost:8080/api/instance-status \
  -H "Content-Type: application/json" \
  -d '{"instanceId":"bot-ttl-test","state":"running"}'

# 2. Verify it's there
curl http://localhost:8080/api/instances/live

# 3. Wait 65 seconds (TTL + buffer)
sleep 65

# 4. Check again - bot is GONE (auto-expired)
curl http://localhost:8080/api/instances/live
```

---

## 🔧 Configuration

### Environment Variables

**Backend** (`/backend/.env`):

```bash
PORT=8080

# Upstash Redis (Cloud)
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io/
UPSTASH_REDIS_REST_TOKEN=your_token_here
```

### Modify TTL

Edit `/backend/src/services/redis.js`:

```javascript
// Change TTL from 60 to desired seconds
await client.set(key, JSON.stringify(instanceData), { ex: 60 });
```

### Modify Dashboard Refresh Rate

Edit `/frontend/src/Dashboard.jsx`:

```javascript
// Change refresh interval from 5000ms (5 seconds)
const interval = setInterval(() => {
  loadData();
}, 5000);
```

---

## 🐛 Troubleshooting

### Bot not showing on dashboard

1. **Check bot is sending correct format**:
   ```bash
   curl -X POST http://localhost:8080/api/instance-status \
     -H "Content-Type: application/json" \
     -d '{"instanceId":"test","state":"running"}'
   ```
   Should return: `{"ok":true}`

2. **Verify it's in Redis**:
   ```bash
   curl http://localhost:8080/api/instances/live
   ```

3. **Check TTL hasn't expired**: Send heartbeat within 60 seconds

### Dashboard shows "Could not connect"

1. **Verify backend is running**:
   ```bash
   curl http://localhost:8080/health
   ```
   Should return: `{"status":"ok","timestamp":"..."}`

2. **Check correct port**: Backend should be on `8080`, frontend on `3001`

### Instance disappeared too quickly

- **TTL is 60 seconds** - bot must send heartbeat at least every 60 seconds
- Recommended: Send every 10-30 seconds for safety

---

## 📊 Integration Example (Python)

```python
import requests
import time

BOT_ID = "bot-python-001"
API_URL = "http://localhost:8080/api/instance-status"

def report_status(state):
    payload = {
        "instanceId": BOT_ID,
        "state": state
    }
    response = requests.post(API_URL, json=payload)
    return response.json()

# Bot lifecycle
report_status("starting")
time.sleep(2)

report_status("creating_account")
time.sleep(5)

report_status("uploading_video")
time.sleep(3)

report_status("completed")
```

### With Heartbeat Loop

```python
import requests
import time
import threading

BOT_ID = "bot-python-002"
API_URL = "http://localhost:8080/api/instance-status"
current_state = "idle"

def heartbeat_loop():
    """Send heartbeat every 20 seconds"""
    while True:
        try:
            requests.post(API_URL, json={
                "instanceId": BOT_ID,
                "state": current_state
            })
        except Exception as e:
            print(f"Heartbeat failed: {e}")
        time.sleep(20)

# Start heartbeat in background
threading.Thread(target=heartbeat_loop, daemon=True).start()

# Your bot logic
current_state = "running"
# ... do work ...
```

---

## 🎯 Next Steps (Priority 2 Features)

Currently not implemented, but planned:

- **SQL Persistence**: Store historical data for analytics
- **GET /api/instances/:id/history**: View bot timeline
- **State Enum Validation**: Enforce allowed states
- **Server-side Stall Alerts**: Notifications for stuck bots

---

## 📝 Summary

**For Bots**:
```bash
POST http://localhost:8080/api/instance-status
Body: {"instanceId": "...", "state": "..."}
Frequency: Every 10-30 seconds
```

**For Dashboard**:
```bash
GET http://localhost:8080/api/instances/live
Returns: Array of active bots with lastSeen timestamps
```

**TTL**: 60 seconds auto-expiry  
**Dashboard**: http://localhost:3001 (auto-refresh every 5s)

🚀 **You're ready to track your bots!**
