# TemporaMail API Documentation

Base URL: `https://api.temporamail.site/api/v1`
OpenAPI Spec: `https://temporamail.site/openapi.json`

## Authentication
Create a free account at `https://temporamail.site/signup`, then generate a scoped API key (`tm_live_...`) at `https://temporamail.site/dashboard/api-keys`.

Pass the key in the `Authorization` header:

```http
Authorization: Bearer tm_live_YOUR_API_KEY
```

Available scopes:
- `inbox:create`
- `inbox:read`
- `inbox:delete`
- `messages:read`

## 1. Create a Temporary Inbox
Inboxes created with an API key are automatically saved to your account dashboard (`saveToDashboard: true` by default). Pass `"saveToDashboard": false` to keep an inbox ephemeral-only.

```bash
curl -s -X POST https://api.temporamail.site/api/v1/inbox \
  -H "Authorization: Bearer tm_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"ttlMinutes": 30, "saveToDashboard": true}'
```

Response:
```json
{
  "address": "k8x9m2p4@temporamail.site",
  "ownerToken": "...",
  "expiresAt": "2026-12-23T23:30:00.000Z",
  "savedToDashboard": true,
  "inboxId": "7f3c..."
}
```

## 2. Stream Incoming Emails (SSE)
```bash
curl -N https://api.temporamail.site/api/v1/inbox/k8x9m2p4@temporamail.site/stream
```

## 3. List Messages
```bash
curl -s https://api.temporamail.site/api/v1/inbox/k8x9m2p4@temporamail.site/messages \
  -H "Authorization: Bearer tm_live_YOUR_API_KEY"
```

## 4. Read Full Message with Extracted OTP
```bash
curl -s https://api.temporamail.site/api/v1/inbox/k8x9m2p4@temporamail.site/messages/MESSAGE_ID \
  -H "Authorization: Bearer tm_live_YOUR_API_KEY"
```

The JSON response includes sanitized `html`, plain `text`, pre-extracted `otp`, `links`, and `attachments`.
