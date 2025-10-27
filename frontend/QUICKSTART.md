# Quick Start Guide

## Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API Endpoint
Create a `.env` file (or use the existing one) and set your API URL:
```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

### 3. Start the Development Server
```bash
npm run dev
```

The dashboard will open automatically at http://localhost:3000

## What You'll See

The dashboard displays:
- **Header**: "Bot Instance Monitor" title
- **Status Summary**: Three metrics cards showing:
  - Total Active Instances
  - Running (active, healthy instances)
  - Issues Detected (errors + stalled instances in RED)
- **Instance Table**: Detailed list with:
  - 🟢 Green dot = Completed successfully
  - 🔵 Blue dot = In progress
  - 🔴 Red dot = Error or stalled (no update in 2+ minutes)
- **Pagination**: Navigate through pages of instances

## Testing Without a Backend

If you don't have a backend API yet, you can create a mock server:

1. Install json-server:
```bash
npm install -D json-server
```

2. Create a `mock-data.json` file:
```json
{
  "instances": {
    "items": [
      {
        "instanceId": "bot-001",
        "state": "creating_account",
        "updatedAt": "2025-10-26T17:30:00Z"
      },
      {
        "instanceId": "bot-002",
        "state": "uploading_video",
        "updatedAt": "2025-10-26T17:30:15Z"
      },
      {
        "instanceId": "bot-003",
        "state": "login_failed",
        "updatedAt": "2025-10-26T17:25:00Z"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "total": 3
  }
}
```

3. Add to package.json scripts:
```json
"mock-api": "json-server --watch mock-data.json --port 8080 --routes routes.json"
```

4. Create `routes.json`:
```json
{
  "/api/instances": "/instances"
}
```

5. Run mock server:
```bash
npm run mock-api
```

## Common Issues

### Port Already in Use
If port 3000 is already in use, Vite will automatically use the next available port.

### CORS Errors
If you see CORS errors, make sure your backend API allows requests from `http://localhost:3000`.

### API Not Responding
Check that:
1. Your backend is running
2. The `VITE_API_BASE_URL` in `.env` is correct
3. The endpoint returns data in the expected format

## Next Steps

- Customize the refresh interval in `src/Dashboard.jsx` (currently 5 seconds)
- Adjust the page size in `src/Dashboard.jsx` (currently 20)
- Modify status colors and logic in `src/components/InstanceTable.jsx`
- Add more instance states to the status detection logic
