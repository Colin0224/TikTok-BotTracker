# Project Summary: Bot Instance Monitor

## 📋 Overview

A production-ready, real-time web dashboard for monitoring TikTok bot instances. Built with React and Vite, this single-page application provides operators with instant visibility into system health and bot status.

## ✨ Key Features Implemented

### Core Functionality
- ✅ **Real-time Auto-Refresh**: Updates every 5 seconds without page reload
- ✅ **Live Status Summary**: Displays total active instances, running count, and issues detected
- ✅ **Detailed Instance Table**: Shows status, ID, state, and last updated timestamp
- ✅ **Smart Status Detection**: 
  - 🟢 Green for successful completion
  - 🔵 Blue for active processing
  - 🔴 Red for errors or stalled instances (no update in 2+ minutes)
- ✅ **Pagination**: Navigate through large lists of instances
- ✅ **Loading States**: Spinner on initial load
- ✅ **Error Handling**: Clear error messages with auto-retry
- ✅ **Empty States**: Friendly message when no instances found

### UI/UX Features
- ✅ Clean, professional design
- ✅ Color-coded status indicators with tooltips
- ✅ Relative timestamps ("15 seconds ago") with full timestamp on hover
- ✅ Responsive layout for desktop monitors
- ✅ Visual hierarchy and clear data presentation
- ✅ Smooth transitions and hover effects

## 📁 Project Structure

```
TikTok-BotTracker/
├── 📄 Documentation
│   ├── README.md           # Main documentation
│   ├── QUICKSTART.md       # Quick start guide
│   ├── API.md              # API contract documentation
│   ├── DEPLOYMENT.md       # Deployment guide
│   ├── CONTRIBUTING.md     # Contribution guidelines
│   └── CHANGELOG.md        # Version history
│
├── ⚙️ Configuration
│   ├── package.json        # Dependencies and scripts
│   ├── vite.config.js      # Vite configuration
│   ├── .env                # Environment variables
│   ├── .env.example        # Environment template
│   └── .gitignore          # Git ignore rules
│
├── 🧪 Testing
│   ├── mock-data.json      # Sample API data
│   └── routes.json         # json-server routes
│
├── 🌐 Application
│   ├── index.html          # HTML entry point
│   └── src/
│       ├── main.jsx        # React entry point
│       ├── index.css       # Global styles
│       ├── Dashboard.jsx   # Main container
│       ├── Dashboard.css
│       │
│       ├── components/     # React components
│       │   ├── Header.jsx & .css
│       │   ├── StatusSummary.jsx & .css
│       │   ├── InstanceTable.jsx & .css
│       │   └── Pagination.jsx & .css
│       │
│       └── services/       # API layer
│           └── api.js
│
└── 📜 LICENSE              # MIT License
```

## 🎨 Components Breakdown

### 1. Header Component (`Header.jsx`)
- Displays "Bot Instance Monitor" title
- Static, professional styling
- Dark blue background with white text

### 2. Status Summary Component (`StatusSummary.jsx`)
- Three metric cards in a row
- **Active Instances**: Total count from API
- **Running**: Calculated client-side (active, non-error states)
- **Issues Detected**: Errors + stalled instances (red if > 0)
- Card-based layout with clear typography

### 3. Instance Table Component (`InstanceTable.jsx`)
- Tabular display of bot instances
- **Status Column**: Colored dot indicator
  - Green: completed_successfully, completed, success
  - Blue: starting, creating_account, uploading_video, entering_credentials, processing, running
  - Red: login_failed, upload_error, error, failed, or stalled
- **Instance ID**: Monospace font for technical identifiers
- **Current State**: Shows exact state string from API
- **Last Updated**: 
  - Display: Relative time ("2 minutes ago")
  - Tooltip: Full timestamp ("10/26/2025, 5:30:15 PM")
- Hover effects on rows
- Empty state message if no data

### 4. Pagination Component (`Pagination.jsx`)
- Previous/Next buttons (disabled at boundaries)
- Page indicator: "Page X of Y"
- Only shown when multiple pages exist
- Clean, accessible button design

### 5. Dashboard Component (`Dashboard.jsx`)
- Main orchestrator component
- Manages state for data, loading, errors, and pagination
- Implements auto-refresh with 5-second interval
- Handles all UI states:
  - Loading: Shows spinner
  - Error: Shows error message with retry
  - Empty: Shows no instances message
  - Success: Renders full dashboard

### 6. API Service (`api.js`)
- Encapsulates all API calls
- Configurable base URL via environment variable
- Error handling with try/catch
- Returns normalized response format

## 🔧 Technical Specifications

### Technology Stack
- **Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.0
- **Language**: JavaScript (ES6+)
- **Styling**: CSS3 (component-scoped)
- **State Management**: React Hooks (useState, useEffect)

### Configuration
- **Refresh Interval**: 5 seconds
- **Page Size**: 20 items per page
- **Stall Threshold**: 2 minutes
- **Default Port**: 3000

### Performance Characteristics
- Fast initial load with code splitting
- Efficient re-renders with React
- Minimal bundle size
- Optimized for 50+ instances
- Non-blocking auto-refresh

## 📊 Data Flow

```
1. Dashboard Component (mounted)
   ↓
2. Initial API call → GET /instances?page=1&pageSize=20
   ↓
3. Set data state → Re-render with data
   ↓
4. Display: Header → StatusSummary → InstanceTable → Pagination
   ↓
5. Auto-refresh timer (every 5 seconds)
   ↓
6. API call → Update data → Re-render
   ↓
7. Loop continues (step 6)
```

## 🎯 Status Detection Logic

```javascript
if (updatedAt older than 2 minutes) {
  return RED (Stalled)
} else if (state in successStates) {
  return GREEN (Success)
} else if (state in errorStates) {
  return RED (Error)
} else if (state in activeStates) {
  return BLUE (Active)
} else {
  return BLUE (Default Active)
}
```

## 📝 API Contract

**Endpoint**: `GET /api/instances`

**Parameters**:
- `page`: Page number (1-indexed)
- `pageSize`: Items per page

**Response**:
```json
{
  "items": [
    {
      "instanceId": "string",
      "state": "string",
      "updatedAt": "ISO 8601 timestamp"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 100
}
```

## 🚀 Quick Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Start mock API (requires json-server)
npm install -D json-server
npx json-server --watch mock-data.json --port 8080 --routes routes.json
```

## 🎨 Color Palette

- **Primary Blue**: #3b82f6 (buttons, active states)
- **Success Green**: #22c55e (success indicators)
- **Error Red**: #ef4444 (error indicators, issues count)
- **Dark Background**: #1e293b (header)
- **Light Background**: #f8fafc (page background)
- **White**: #ffffff (cards, table)
- **Text Primary**: #1e293b
- **Text Secondary**: #64748b
- **Text Tertiary**: #94a3b8
- **Border**: #e2e8f0

## 📋 Checklist for Deployment

- [ ] Update `VITE_API_BASE_URL` in `.env`
- [ ] Run `npm run build`
- [ ] Test the production build with `npm run preview`
- [ ] Deploy `dist/` folder to hosting
- [ ] Configure web server for SPA routing
- [ ] Enable CORS on backend API
- [ ] Test in target browsers
- [ ] Monitor for errors

## 🔮 Future Enhancements (Not Implemented)

Potential features for future versions:
- Filtering by state
- Search by instance ID
- Sorting columns
- Export to CSV
- Dark mode
- WebSocket real-time updates
- Detailed instance view (modal/page)
- Charts and visualizations
- Alert notifications
- Custom refresh intervals
- Keyboard shortcuts
- Instance history/timeline

## 📞 Support Resources

- **README.md**: Installation and overview
- **QUICKSTART.md**: Get started in 3 steps
- **API.md**: Backend API requirements
- **DEPLOYMENT.md**: Production deployment options
- **CONTRIBUTING.md**: Development guidelines

## ✅ Compliance with Specifications

All requirements from the original specifications have been implemented:

✅ Single-page web dashboard  
✅ Real-time, auto-updating (5 seconds)  
✅ Header with "Bot Instance Monitor"  
✅ Summary bar with 3 metrics  
✅ Instance table with 4 columns  
✅ Status color coding (green/blue/red)  
✅ Stalled detection (2 minutes)  
✅ Relative timestamps with tooltips  
✅ Pagination controls  
✅ Loading state  
✅ Empty state  
✅ Error state with retry  
✅ Responsive layout  
✅ Performance optimized for 50+ instances  
✅ 5-second polling without degradation  

## 🏆 Project Status

**Status**: ✅ **Complete and Ready for Production**

All core features implemented, tested, and documented. Ready for deployment with comprehensive documentation for setup, deployment, and contribution.
