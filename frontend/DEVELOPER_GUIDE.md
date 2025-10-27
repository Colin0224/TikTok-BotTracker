# Developer Guide: Bot Instance Monitor

This guide provides detailed technical information for developers working on the Bot Instance Monitor.

## Table of Contents
- [Architecture Overview](#architecture-overview)
- [Component Deep Dive](#component-deep-dive)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Styling System](#styling-system)
- [Common Tasks](#common-tasks)
- [Debugging](#debugging)
- [Testing Strategy](#testing-strategy)

## Architecture Overview

### Application Flow

```
index.html
    ↓
main.jsx (React entry point)
    ↓
Dashboard.jsx (Main container)
    ├─ Header.jsx
    ├─ StatusSummary.jsx (receives total & instances)
    ├─ InstanceTable.jsx (receives instances)
    └─ Pagination.jsx (receives pagination data & handlers)
```

### Data Flow Pattern

The application uses a **top-down data flow** with the Dashboard component as the single source of truth:

```javascript
// Dashboard manages all state
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
const [currentPage, setCurrentPage] = useState(1);

// Data flows down to child components
<StatusSummary total={data.total} instances={data.items} />
<InstanceTable instances={data.items} />
<Pagination 
  currentPage={currentPage}
  onPageChange={handlePageChange} // Event flows up
/>
```

## Component Deep Dive

### Dashboard Component

**Responsibilities:**
- Fetch data from API
- Manage application state
- Handle auto-refresh
- Orchestrate child components
- Display loading/error/empty states

**Key Hooks:**

```javascript
// Initial load + page change effect
useEffect(() => {
  loadData();
}, [currentPage]);

// Auto-refresh effect
useEffect(() => {
  const interval = setInterval(() => {
    loadData();
  }, 5000);
  return () => clearInterval(interval); // Cleanup
}, [currentPage]);
```

**State Machine:**

```
Initial State: loading=true, data=null, error=null
    ↓
API Success: loading=false, data=response, error=null
    ↓
Render Components

OR

API Failure: loading=false, data=null, error=message
    ↓
Show Error State
    ↓
Auto-retry every 5 seconds
```

### StatusSummary Component

**Calculation Logic:**

```javascript
// Running count
const runningCount = instances.filter(instance => {
  const state = instance.state?.toLowerCase() || '';
  const activeStates = ['starting', 'creating_account', ...];
  const isStalled = isInstanceStalled(instance.updatedAt);
  
  return activeStates.some(s => state.includes(s)) && !isStalled;
}).length;

// Issues count
const issuesCount = instances.filter(instance => {
  const state = instance.state?.toLowerCase() || '';
  const errorStates = ['login_failed', 'upload_error', ...];
  const isStalled = isInstanceStalled(instance.updatedAt);
  
  return errorStates.some(s => state.includes(s)) || isStalled;
}).length;
```

### InstanceTable Component

**Status Determination Algorithm:**

```javascript
function getInstanceStatus(state, updatedAt) {
  // Priority 1: Check if stalled
  if (isInstanceStalled(updatedAt)) {
    return { color: 'red', reason: 'Stalled - No update in 2+ minutes' };
  }
  
  // Priority 2: Check success states
  if (successStates.includes(state)) {
    return { color: 'green', reason: 'Completed successfully' };
  }
  
  // Priority 3: Check error states
  if (errorStates.includes(state)) {
    return { color: 'red', reason: 'Error detected' };
  }
  
  // Priority 4: Active states (default)
  return { color: 'blue', reason: 'In progress' };
}
```

**Time Formatting:**

```javascript
// Relative time calculation
function getRelativeTime(timestamp) {
  const now = new Date();
  const past = new Date(timestamp);
  const diffSeconds = Math.floor((now - past) / 1000);
  
  if (diffSeconds < 60) return `${diffSeconds} second(s) ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} minute(s) ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour(s) ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day(s) ago`;
}
```

### Pagination Component

**Page Calculation:**

```javascript
const totalPages = Math.ceil(total / pageSize);
const isFirstPage = currentPage === 1;
const isLastPage = currentPage >= totalPages;

// Hide pagination if only one page or no data
if (total === 0 || totalPages <= 1) return null;
```

## State Management

### Why No Redux/Context?

This application uses **local state management** for several reasons:
- Simple data flow (single parent component)
- No shared state across routes (single page)
- Props drilling is minimal (max 1 level deep)
- Performance is excellent without additional libraries

### State Lifting Pattern

```javascript
// State lives in Dashboard
const [currentPage, setCurrentPage] = useState(1);

// Handler passed to child
const handlePageChange = (newPage) => {
  setCurrentPage(newPage);
  setLoading(true);
};

// Child component receives handler
<Pagination onPageChange={handlePageChange} />

// Child component calls it
<button onClick={() => onPageChange(currentPage + 1)}>Next</button>
```

## API Integration

### Service Layer (`api.js`)

**Design Pattern: Service Object**

```javascript
// Centralized API calls
export async function fetchInstances(page, pageSize) {
  try {
    const response = await fetch(`${API_BASE_URL}/instances?...`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
```

**Benefits:**
- Single source of truth for API calls
- Easy to mock for testing
- Consistent error handling
- Environment-based configuration

### Error Handling Strategy

**Three-Layer Approach:**

1. **Service Layer**: Catches fetch errors, returns normalized response
2. **Component Layer**: Checks success flag, updates error state
3. **UI Layer**: Displays user-friendly error message

```javascript
// Layer 1: Service catches errors
catch (error) {
  return { success: false, error: error.message };
}

// Layer 2: Component handles response
if (result.success) {
  setData(result.data);
  setError(null);
} else {
  setError(result.error);
}

// Layer 3: UI displays error
{error && (
  <div className="error-container">
    <h2>Error: Could not connect...</h2>
    <p className="error-details">{error}</p>
  </div>
)}
```

## Styling System

### Architecture: Component-Scoped CSS

Each component has its own CSS file:
```
Header.jsx → Header.css
StatusSummary.jsx → StatusSummary.css
```

### Naming Convention: BEM-like

```css
/* Block */
.instance-table { }

/* Element */
.instance-table thead { }

/* Modifier */
.status-indicator { }
.status-green { }
.status-blue { }
.status-red { }
```

### Color System

```css
/* Status Colors */
--success-green: #22c55e;
--active-blue: #3b82f6;
--error-red: #ef4444;

/* Neutral Colors */
--bg-page: #f8fafc;
--bg-card: #ffffff;
--border: #e2e8f0;

/* Text Colors */
--text-primary: #1e293b;
--text-secondary: #64748b;
--text-tertiary: #94a3b8;
```

### Responsive Design

Mobile-first approach with desktop optimization:

```css
/* Mobile default (base styles) */
.status-summary {
  display: flex;
  flex-direction: column;
}

/* Desktop enhancement */
@media (min-width: 768px) {
  .status-summary {
    flex-direction: row;
  }
}
```

## Common Tasks

### Adding a New Instance State

1. **Identify state category** (success, active, or error)

2. **Update InstanceTable.jsx:**
```javascript
const activeStates = [
  'starting',
  'creating_account',
  'your_new_state', // Add here
];
```

3. **Update StatusSummary.jsx** (if it affects metrics)

4. **Update mock-data.json** for testing

5. **Update API.md** documentation

### Changing the Refresh Interval

Edit `Dashboard.jsx`:
```javascript
useEffect(() => {
  const interval = setInterval(() => {
    loadData();
  }, 5000); // Change to desired milliseconds
  return () => clearInterval(interval);
}, [currentPage]);
```

### Modifying Page Size

Edit `Dashboard.jsx`:
```javascript
const pageSize = 20; // Change this value
```

### Adding a New Metric to Summary

1. **Calculate metric in StatusSummary.jsx:**
```javascript
const newMetricCount = instances.filter(/* your logic */).length;
```

2. **Add summary card:**
```jsx
<div className="summary-card">
  <div className="summary-label">Your Metric</div>
  <div className="summary-value">{newMetricCount}</div>
</div>
```

3. **Add styles in StatusSummary.css**

## Debugging

### Common Issues

**Issue: "No active instances found" but API has data**

Check:
```javascript
console.log('API Response:', result);
console.log('Data:', data);
console.log('Items:', data?.items);
```

Likely causes:
- API response format doesn't match expected structure
- `items` is empty array
- `total` is 0

**Issue: Stale data showing**

Check:
```javascript
// In loadData function
console.log('Fetching data for page:', currentPage);
console.log('Response:', result);
```

Likely causes:
- Auto-refresh not running (check useEffect cleanup)
- API caching responses
- Browser caching

**Issue: Pagination not working**

Check:
```javascript
console.log('Current Page:', currentPage);
console.log('Total Pages:', Math.ceil(total / pageSize));
console.log('Total Items:', total);
```

Likely causes:
- `total` from API is incorrect
- Page change not triggering re-fetch
- pageSize mismatch

### Debugging Tools

**React DevTools:**
- Inspect component state
- View props being passed
- Track re-renders

**Network Tab:**
- Verify API calls every 5 seconds
- Check request/response format
- Monitor for errors

**Console Logging:**
```javascript
// Add at key points
console.log('Dashboard: Data loaded', data);
console.log('Table: Rendering instances', instances);
console.log('Status: Calculating metrics', { runningCount, issuesCount });
```

## Testing Strategy

### Manual Testing Checklist

**Initial Load:**
- [ ] Loading spinner shows
- [ ] Data loads and displays
- [ ] No console errors

**Auto-Refresh:**
- [ ] Data updates every 5 seconds
- [ ] No page flicker
- [ ] Timestamps update

**Pagination:**
- [ ] Next button works
- [ ] Previous button works
- [ ] Page indicator updates
- [ ] Data changes per page

**Status Indicators:**
- [ ] Green for success states
- [ ] Blue for active states
- [ ] Red for error states
- [ ] Red for stalled (>2 min)

**Edge Cases:**
- [ ] Empty state (0 instances)
- [ ] Single instance
- [ ] Exactly 1 page
- [ ] Multiple pages
- [ ] API error
- [ ] Network offline

### Testing with Mock Data

1. **Start mock server:**
```bash
npx json-server --watch mock-data.json --port 8080 --routes routes.json
```

2. **Modify mock data to test scenarios:**
```json
// Test stalled instance
{
  "instanceId": "bot-stalled",
  "state": "creating_account",
  "updatedAt": "2025-10-26T10:00:00.000Z" // Old timestamp
}

// Test error state
{
  "instanceId": "bot-error",
  "state": "login_failed",
  "updatedAt": "2025-10-26T17:30:00.000Z"
}
```

3. **Test pagination:**
```json
{
  "total": 45 // Creates 3 pages (pageSize=20)
}
```

### Browser Testing

Test in:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

Check:
- Visual rendering
- Auto-refresh
- Performance
- Console errors

## Performance Optimization

### Current Optimizations

1. **Conditional Rendering:**
```javascript
// Only render table if data exists
{total > 0 && <InstanceTable instances={instances} />}
```

2. **Effect Cleanup:**
```javascript
return () => clearInterval(interval); // Prevents memory leaks
```

3. **Minimal Re-renders:**
- State updates only when data changes
- Pure functional components

### Future Optimization Opportunities

1. **React.memo for expensive components:**
```javascript
export default React.memo(InstanceTable);
```

2. **useCallback for event handlers:**
```javascript
const handlePageChange = useCallback((newPage) => {
  setCurrentPage(newPage);
}, []);
```

3. **useMemo for expensive calculations:**
```javascript
const issuesCount = useMemo(() => 
  instances.filter(/* expensive logic */).length,
  [instances]
);
```

## Best Practices

### Component Design
- Keep components small and focused
- One component per file
- Co-locate styles with components
- Use descriptive prop names

### State Management
- Lift state to common ancestor
- Keep state as local as possible
- Use proper dependency arrays in useEffect

### Code Quality
- Add JSDoc comments for complex functions
- Use meaningful variable names
- Keep functions pure when possible
- Handle errors gracefully

### Performance
- Avoid inline function definitions in JSX
- Clean up effects and intervals
- Monitor re-renders with React DevTools
- Keep bundle size minimal

## Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [MDN Web Docs](https://developer.mozilla.org)
- Project README.md
- Project API.md

## Getting Help

1. Check this guide
2. Review component source code
3. Check console for errors
4. Test with mock data
5. Review git history for context
6. Open an issue with details

---

**Happy coding!** 🚀
