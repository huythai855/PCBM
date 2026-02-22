# API ENDPOINT MAPPING - Frontend ↔ Backend

**Status:** 🚧 IN PROGRESS

---

## ⚠️ CRITICAL ISSUES FOUND

### 1. Base URL Mismatch
- **Frontend:** `http://localhost:8000/api` (has `/api` prefix)
- **Backend:** `http://localhost:8000` (NO `/api` prefix)
- **Fix:** Remove `/api` from frontend baseURL ✅

### 2. Admin Login Field Mismatch
- **Frontend:** sends `username` field
- **Backend:** receives `username` but queries by `email` field
- **API Spec:** expects `username` but backend implementation uses `email`
- **Fix:** Need to align - backend should accept username OR email ✅

### 3. Token Storage
- **Frontend:** stores `token` in localStorage
- **Backend:** returns `access_token`
- **Fix:** Frontend should store `access_token` as `token` ✅

---

## AUTHENTICATION

### Player Auth

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Login | `POST /auth/login` | `POST /auth/login` | ✅ | Working |
| Register | `POST /auth/register` | `POST /auth/register` | ✅ | Working |
| Logout | `DELETE /auth/logout` | N/A (client-side) | ✅ | Client clears token |

### Admin Auth

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Login | `POST /admin/auth/login` | `POST /admin/auth/login` | ⚠️ | Field mismatch: username vs email |
| Logout | `DELETE /admin/auth/logout` | `DELETE /admin/auth/logout` | ✅ | Working |

---

## ADMIN FEATURES

### Users Management

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get Users | `GET /admin/users` | `GET /admin/users` | ⚠️ | Need to implement API call |
| Get User Detail | `GET /admin/users/:id` | `GET /admin/users/:id` | ⚠️ | Need to implement API call |
| Ban User | `POST /admin/users/:id/ban` | `POST /admin/users/:id/ban` | ⚠️ | Need to implement API call |
| Unban User | `DELETE /admin/users/:id/ban/:banId` | `DELETE /admin/users/:id/ban/:banId` | ⚠️ | Need to implement API call |

### Items Management

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get Items | `GET /admin/items` | `GET /admin/items` | ⚠️ | Need to implement API call |
| Get Item Detail | `GET /admin/items/:id` | `GET /admin/items/:id` | ⚠️ | Need to implement API call |
| Create Item | `POST /admin/items` | `POST /admin/items/` | ✅ | Slash difference OK |
| Update Item | `PATCH /admin/items/:id` | `PATCH /admin/items/:id` | ⚠️ | Need to implement API call |
| Delete Item | `DELETE /admin/items/:id/deprecate` | `DELETE /admin/items/:id/deprecate` | ⚠️ | Need to implement API call |

### Logs

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Event Logs | `GET /admin/logs/events` | `GET /admin/logs/events` | ⚠️ | Need to implement |
| Event Detail | `GET /admin/logs/events/:id` | `GET /admin/logs/events/:id` | ⚠️ | Need to implement |
| Audit Logs | `GET /admin/logs/audits` | `GET /admin/logs/audits` | ⚠️ | Need to implement |
| Audit Detail | `GET /admin/logs/audits/:id` | `GET /admin/logs/audits/:id` | ⚠️ | Need to implement |

### Analytics

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Active Users | `GET /admin/analytics/active-users` | `GET /admin/analytics/active-users` | ⚠️ | Need to implement |
| Global Net Worth | `GET /admin/analytics/global-net-worth` | `GET /admin/analytics/global-net-worth` | ⚠️ | Need to implement |
| Latency | `GET /admin/analytics/latency` | `GET /admin/analytics/latency` | ⚠️ | Need to implement |
| Error Rate | `GET /admin/analytics/error-rate` | `GET /admin/analytics/error-rate` | ⚠️ | Need to implement |

### Suspects

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get Suspects | `GET /admin/suspects` | `GET /admin/suspect` | ⚠️ | Endpoint name difference! |
| Get Suspect Detail | `GET /admin/suspects/:id` | `GET /admin/suspect/:id` | ⚠️ | Endpoint name difference! |

### Tickets

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get Tickets | `GET /admin/tickets` | `GET /admin/tickets` | ⚠️ | Need to implement |
| Update Ticket | `PATCH /admin/tickets/:id` | `PATCH /admin/tickets/:id` | ⚠️ | Need to implement |
| Reply Ticket | `POST /admin/tickets/:id/reply` | `POST /admin/tickets/:id/reply` | ⚠️ | Need to implement |

### Configs

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get Configs | `GET /admin/configs` | `GET /admin/configs` | ⚠️ | TBD in backend |
| Update Configs | `POST /admin/configs` | `POST /admin/configs` | ⚠️ | TBD in backend |

---

## PLAYER FEATURES (Lower Priority)

### Profile

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get My Profile | `GET /profiles/me` | `GET /profiles/me` | ⚠️ | Need to implement |
| Get User Profile | `GET /profiles/:id` | `GET /profiles/:id` | ⚠️ | Need to implement |

### Craft Shop

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Create Order | `POST /craft-shop/orders` | `POST /craft-shop/orders` | ⚠️ | Need to implement |
| Get Order | `GET /craft-shop/orders/:id` | `GET /craft-shop/orders/:id` | ⚠️ | Need to implement |
| Collect Order | `GET /craft-shop/orders/:id/collect` | `GET /craft-shop/orders/:id/collect` | ⚠️ | Need to implement |

### Market

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get Listings | `GET /market/items` | `GET /market/items` | ⚠️ | Need to implement |
| Get Listing Detail | `GET /market/items/:id` | `GET /market/items/:id` | ⚠️ | Need to implement |
| Buy Item | `POST /market/listings/:id/buy` | `POST /market/listings/:id/buy` | ⚠️ | Need to implement |
| Create Listing | `POST /market/listings` | `POST /market/listings` | ⚠️ | Need to implement |
| Cancel Listing | `DELETE /market/listings/:id` | `DELETE /market/listings/:id` | ⚠️ | Need to implement |
| Collect Payment | `POST /market/listings/:id/collect` | `POST /market/listings/:id/collect` | ⚠️ | Need to implement |

### Merchant

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Create Trade | `POST /merchant/trades` | `POST /merchant/trades` | ⚠️ | Need to implement |

### Rankings

| Feature | Frontend Endpoint | Backend Endpoint | Status | Notes |
|---------|-------------------|------------------|--------|-------|
| Get Rankings | `GET /rankings` | `GET /rankings` | ⚠️ | Need to implement |

---

## DATA MODEL TRANSFORMATION NOTES

### Snake Case ↔ Camel Case

Backend uses **snake_case**, Frontend uses **camelCase**

**Examples:**
- `item_id` ↔ `itemId`
- `user_id` ↔ `userId`
- `created_at` ↔ `createdAt`
- `net_worth` ↔ `netWorth`
- `item_group_id` ↔ `itemGroupId`

**Solution:** Create transformer utilities in frontend

---

## ACTION ITEMS

### Immediate (Phase 0)
- [ ] Fix baseURL: Remove `/api` prefix
- [ ] Fix admin login: Align username/email field
- [ ] Fix token storage: `access_token` → `token`
- [ ] Implement all admin API calls
- [ ] Create data transformer utilities
- [ ] Set all `USE_MOCK = false`

### Lower Priority
- [ ] Implement player API calls
- [ ] Test all features

---

**Last Updated:** 2026-01-24

