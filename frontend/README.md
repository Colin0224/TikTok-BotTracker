# Bot Instance Monitor

A real-time, single-page web dashboard for monitoring the status of all active bot instances. This internal tool provides an at-a-glance overview of the system's health and allows operators to quickly identify instances that are failing or stalled.

![Dashboard Preview](./docs/dashboard-preview.png)

## Features

- **Real-time Monitoring**: Auto-refreshes every 5 seconds to display the latest bot instance status
- **Live Status Summary**: Displays aggregate metrics including total active instances, running instances, and issues detected
- **Detailed Instance Table**: Shows status indicator, instance ID, current state, and last updated timestamp for each bot
- **Smart Status Detection**: 
  - 🟢 Green: Successfully completed instances
  - 🔵 Blue: Active, in-progress instances
  - 🔴 Red: Instances with errors or stalled (no update in 2+ minutes)
- **Pagination Controls**: Navigate through large lists of instances
- **Professional UI**: Clean, modern interface optimized for desktop monitoring

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- A running backend API that provides the `/api/instances` endpoint

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd TikTok-BotTracker
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure the API endpoint:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set your API base URL:
   ```
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

## Development

Start the development server:

```bash
npm run dev
```

The application will open automatically in your browser at `http://localhost:3000`.

## Build for Production

Build the application for production:

```bash
npm run build
```

The built files will be in the `dist/` directory.

Preview the production build:

```bash
npm run preview
```

## API Requirements

The dashboard expects the following API endpoint:

### GET /instances

**Query Parameters:**
- `page` (number): Current page number (1-indexed)
- `pageSize` (number): Number of items per page

**Response Format:**
```json
{
  "items": [
    {
      "instanceId": "bot-instance-xyz-123",
      "state": "creating_account",
      "updatedAt": "2025-10-26T17:30:15.000Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 45
}
```

**Instance States:**

Success states (Green):
- `completed_successfully`
- `completed`
- `success`

Active states (Blue):
- `starting`
- `creating_account`
- `uploading_video`
- `entering_credentials`
- `processing`
- `running`

Error states (Red):
- `login_failed`
- `upload_error`
- `error`
- `failed`

Any instance with `updatedAt` older than 2 minutes is marked as "Stalled" (Red).

## Project Structure

```
TikTok-BotTracker/
├── src/
│   ├── components/
│   │   ├── Header.jsx              # Dashboard header
│   │   ├── Header.css
│   │   ├── StatusSummary.jsx       # Live status metrics
│   │   ├── StatusSummary.css
│   │   ├── InstanceTable.jsx       # Instance data table
│   │   ├── InstanceTable.css
│   │   ├── Pagination.jsx          # Pagination controls
│   │   └── Pagination.css
│   ├── services/
│   │   └── api.js                  # API service layer
│   ├── Dashboard.jsx               # Main dashboard component
│   ├── Dashboard.css
│   ├── main.jsx                    # Application entry point
│   └── index.css                   # Global styles
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## Component Details

### Header
Simple, static header displaying "Bot Instance Monitor".

### Status Summary Bar
Displays three key metrics:
- **Active Instances**: Total count from API
- **Running**: Count of instances in active, non-error states
- **Issues Detected**: Count of instances with errors or stalled (displayed in red if > 0)

### Instance Table
Core component displaying detailed information:
- **Status**: Visual indicator (colored dot) with hover tooltip
- **Instance ID**: Full identifier in monospace font
- **Current State**: Current activity/step of the bot
- **Last Updated**: Relative time (e.g., "15 seconds ago") with full timestamp on hover

### Pagination
Navigation controls shown when total items exceed page size:
- Previous/Next buttons (disabled at boundaries)
- Page indicator (e.g., "Page 1 of 5")

## Behavior

- **Auto-Refresh**: Fetches new data every 5 seconds without page reload
- **Loading State**: Shows spinner on initial load
- **Empty State**: Displays "No active instances found" when total is 0
- **Error State**: Shows error message and continues retrying every 5 seconds
- **Responsive**: Usable on standard desktop monitors with graceful degradation on smaller screens

## Performance

- Optimized for rendering 50+ instances without performance degradation
- Efficient 5-second polling interval
- Minimal re-renders using React best practices

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Support

For issues or questions, please contact the development team.
