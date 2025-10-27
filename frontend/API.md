# API Documentation

This document describes the API contract expected by the Bot Instance Monitor dashboard.

## Base URL

The base URL is configurable via the `VITE_API_BASE_URL` environment variable.

Default: `http://localhost:8080/api`

## Endpoints

### GET /instances

Retrieves a paginated list of active bot instances.

#### Request

**URL Parameters:**

| Parameter | Type   | Required | Default | Description                      |
|-----------|--------|----------|---------|----------------------------------|
| page      | number | No       | 1       | Page number (1-indexed)          |
| pageSize  | number | No       | 20      | Number of items per page         |

**Example Request:**
```
GET /api/instances?page=1&pageSize=20
```

#### Response

**Status Code:** `200 OK`

**Response Body:**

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

**Response Fields:**

| Field             | Type   | Description                                    |
|-------------------|--------|------------------------------------------------|
| items             | array  | Array of bot instance objects                  |
| items[].instanceId| string | Unique identifier for the bot instance         |
| items[].state     | string | Current state/step of the bot                  |
| items[].updatedAt | string | ISO 8601 timestamp of last update              |
| page              | number | Current page number (matches request)          |
| pageSize          | number | Number of items per page (matches request)     |
| total             | number | Total number of instances across all pages     |

#### Example Response

```json
{
  "items": [
    {
      "instanceId": "bot-instance-xyz-123",
      "state": "creating_account",
      "updatedAt": "2025-10-26T17:30:15.000Z"
    },
    {
      "instanceId": "bot-instance-abc-456",
      "state": "uploading_video",
      "updatedAt": "2025-10-26T17:30:10.000Z"
    },
    {
      "instanceId": "bot-instance-def-789",
      "state": "completed_successfully",
      "updatedAt": "2025-10-26T17:29:45.000Z"
    },
    {
      "instanceId": "bot-instance-ghi-012",
      "state": "login_failed",
      "updatedAt": "2025-10-26T17:25:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 45
}
```

#### Error Responses

**Status Code:** `500 Internal Server Error`

```json
{
  "error": "Internal server error message"
}
```

**Status Code:** `400 Bad Request`

```json
{
  "error": "Invalid page or pageSize parameter"
}
```

## Instance States

The dashboard recognizes the following instance states and categorizes them for visual display:

### Success States (Green Indicator 🟢)

These states indicate successful completion:

- `completed_successfully`
- `completed`
- `success`

### Active States (Blue Indicator 🔵)

These states indicate the bot is currently processing:

- `starting`
- `creating_account`
- `uploading_video`
- `entering_credentials`
- `processing`
- `running`

### Error States (Red Indicator 🔴)

These states indicate an error has occurred:

- `login_failed`
- `upload_error`
- `error`
- `failed`

### Stalled Detection (Red Indicator 🔴)

Any instance with an `updatedAt` timestamp older than 2 minutes from the current time is automatically marked as "Stalled" and displayed with a red indicator, regardless of its state.

**Calculation:**
```javascript
const isStalled = (new Date() - new Date(updatedAt)) / 1000 / 60 >= 2;
```

## CORS Configuration

If your API and frontend are hosted on different domains, ensure your API server has CORS enabled:

### Node.js/Express Example

```javascript
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:3000', // or your frontend domain
  methods: ['GET'],
  credentials: true
}));
```

### Nginx Example

```nginx
add_header 'Access-Control-Allow-Origin' 'http://localhost:3000';
add_header 'Access-Control-Allow-Methods' 'GET, OPTIONS';
add_header 'Access-Control-Allow-Headers' 'Content-Type';
```

## Rate Limiting

The dashboard polls the API every 5 seconds. Your API should be able to handle:

- **Minimum:** 12 requests per minute per client
- **Recommended:** 20 requests per minute per client (to account for manual page changes)

## Performance Recommendations

1. **Caching:** Consider caching responses for 1-2 seconds to reduce database load
2. **Pagination:** Use efficient database queries with proper indexing
3. **Payload Size:** Keep the response payload minimal (only necessary fields)
4. **Compression:** Enable gzip compression for API responses

## Testing Your API

### Using curl

```bash
# Basic request
curl "http://localhost:8080/api/instances?page=1&pageSize=20"

# With headers
curl -H "Content-Type: application/json" \
     "http://localhost:8080/api/instances?page=1&pageSize=20"
```

### Using Postman

1. Create a new GET request
2. URL: `http://localhost:8080/api/instances`
3. Add query parameters:
   - `page`: 1
   - `pageSize`: 20
4. Send request and verify the response format

### Mock Server for Testing

See `QUICKSTART.md` for instructions on setting up a mock API server using json-server.

## API Implementation Checklist

- [ ] GET /instances endpoint implemented
- [ ] Query parameters (page, pageSize) are handled correctly
- [ ] Response includes all required fields (items, page, pageSize, total)
- [ ] instanceId is unique for each bot
- [ ] state field contains meaningful state strings
- [ ] updatedAt is in ISO 8601 format
- [ ] CORS is configured for your frontend domain
- [ ] Pagination logic is correct (page 1 = first page)
- [ ] Total count reflects actual number of instances
- [ ] Error responses return appropriate HTTP status codes
- [ ] API can handle 12+ requests per minute
- [ ] Response time is under 500ms (recommended)

## Support

For API integration issues:
1. Verify the response format matches the schema
2. Check that timestamps are in ISO 8601 format
3. Ensure CORS headers are present
4. Validate that pagination calculations are correct
5. Test with the provided mock data structure
