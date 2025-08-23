# Manual Monthly Digest Testing - Admin Console

You now have three new endpoints in your admin console to test and preview monthly digests:

## 1. Send Test Monthly Digest Email
**Endpoint:** `POST /api/admin/test-monthly-digest`
**Purpose:** Sends an actual email to test what subscribers will receive

**Request Body:**
```json
{
  "email": "your-test-email@gmail.com",
  "city": "Portland, OR"
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:5000/api/admin/test-monthly-digest \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "email": "admin@nextupnearme.com",
    "city": "Portland, OR"
  }'
```

## 2. Preview Monthly Digest Content (No Email)
**Endpoint:** `GET /api/admin/monthly-digest-preview/{city}`
**Purpose:** Shows exactly what content would be included without sending email

**Example:** 
```
GET /api/admin/monthly-digest-preview/Portland, OR
```

**Response:**
```json
{
  "success": true,
  "city": "Portland, OR", 
  "month": "August 2025",
  "content": {
    "newBusinesses": [...],
    "featuredBusinesses": [...], 
    "events": [...]
  },
  "summary": {
    "totalNewBusinesses": 5,
    "totalFeaturedBusinesses": 2, 
    "totalEvents": 3
  }
}
```

## 3. View All Monthly Digest Subscribers
**Endpoint:** `GET /api/admin/monthly-digest-subscribers`
**Purpose:** See who is currently subscribed to monthly digests

**Response:**
```json
{
  "success": true,
  "totalSubscribers": 3,
  "subscribers": [
    {
      "id": "...",
      "name": "John Doe", 
      "email": "john@example.com",
      "city": "Portland, OR",
      "subscribedAt": "2025-08-23T..."
    }
  ]
}
```

## How to Test

1. **Go to your admin console** (usually at `/admin`)
2. **Log in** with your admin credentials
3. **Use the API testing tools** or browser developer tools to make requests
4. **Test with your email** to see exactly what subscribers receive

## What You'll See in the Email

- **Professional HTML formatting** with NextUpNearMe branding
- **New Businesses Opening Soon** (up to 10 per city)
- **Featured Businesses** with ⭐ designation (tier 3 listings)
- **Events This Month** with proper date formatting (up to 5 events)
- **Unsubscribe links** and proper email footers

## Cities Available for Testing
- Portland, OR
- Denver, CO  
- Austin, TX
- Seattle, WA
- (Any city from your database with business listings)