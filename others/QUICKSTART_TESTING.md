# QUICK START GUIDE - Testing Frontend-Backend Connection

## ⚠️ IMPORTANT: Initialize Database First!

**Before testing, you MUST run:**

```bash
cd /Users/nguyenhuythai/Desktop/PCBM/PhoChoBaMien
.venv/bin/python init_db.py
```

This will:
- Create database schema
- Create admin account: `admin@phochobamien.com` / `admin123`
- Seed initial item groups and items

## Prerequisites
- ✅ Backend is running on port 8000
- ✅ PostgreSQL is running
- ✅ Database initialized (see above)

---

## 🚀 START FRONTEND

```bash
cd /Users/nguyenhuythai/Desktop/PCBM/PCBM-frontend
npm run dev
```

The app should start on `http://localhost:5173` (Vite) or `http://localhost:3000`

---

## 🔐 TEST ACCOUNTS

### Admin Account ✅
```
Email: admin@phochobamien.com
Password: admin123
```
**Note:** Admin login requires EMAIL, not username!

### Player Account ✅
```
Username: player1
Password: player123
Email: player1@test.com
```
**Note:** Player login uses USERNAME, not email!

**IMPORTANT:** If player1 doesn't work, create it first:
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": "Player One",
    "dob": "2000-01-01",
    "email": "player1@test.com",
    "username": "player1",
    "password": "player123"
  }'
```

---

## 🧪 TESTING STEPS

### Step 1: Test Admin Login
1. Open browser: `http://localhost:5173/login`
2. Click "Admin Login" or go to `/admin/login`
3. Enter admin credentials above
4. Should see JWT token stored in localStorage
5. Should redirect to Admin Dashboard

### Step 2: Test Admin Features
- **Users:** `/admin/users` - List of users, click to see details
- **Items:** `/admin/items` - CRUD operations
- **Logs:** `/admin/logs` - View events and audits
- **Analytics:** `/admin/analytics` - Charts and metrics
- **Suspects:** `/admin/suspects` - Suspicious activities
- **Tickets:** `/admin/tickets` - Support tickets

### Step 3: Test Player Login
1. Logout from admin
2. Go to `/login`
3. Enter player credentials above
4. Should redirect to Player Dashboard

### Step 4: Test Player Features
- **Profile:** `/profile` - View profile and inventory
- **Craft Shop:** `/craft-shop` - Order items
- **Market:** `/market` - Buy/Sell items
- **Merchant:** `/merchant` - Trade with NPC
- **Leaderboard:** `/leaderboard` - Rankings

---

## 🐛 TROUBLESHOOTING

### "Network Error" or "Failed to fetch"
**Cause:** Backend not running or wrong URL

**Fix:**
```bash
# Check backend health
curl http://localhost:8000/health

# If not running, start it:
cd /Users/nguyenhuythai/Desktop/PCBM/PhoChoBaMien
.venv/bin/python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### "401 Unauthorized"
**Cause:** Token expired or missing

**Fix:**
1. Open browser DevTools → Application → Local Storage
2. Check if `token` exists
3. Try logout and login again

### "Internal Server Error" (500)
**Cause:** Backend API error

**Fix:**
1. Check backend terminal for error logs
2. Check database is running
3. Check PostgreSQL connection in backend logs

### Data Not Displaying Correctly
**Cause:** Data format mismatch (snake_case vs camelCase)

**Fix:**
1. Open DevTools → Network tab
2. Check API response format
3. If needed, apply transformer in API file:
```typescript
import { transformResponse } from '@/shared/utils/transformers';

const response = await apiClient.get('/endpoint');
return transformResponse(response.data);
```

---

## 📊 WHAT TO CHECK

### In Browser DevTools

#### Console Tab
- ✅ No red errors
- ⚠️ Warnings are OK (might be from React dev mode)

#### Network Tab
- Check API calls to `http://localhost:8000`
- Status should be `200` or `201` (not `500` or `404`)
- Response should contain expected data
- Request headers should include `Authorization: Bearer <token>`

#### Application Tab → Local Storage
- `token`: JWT token string
- `user`: User object JSON

---

## 📝 REPORTING ISSUES

If you find bugs, please note:

1. **URL** where error occurred
2. **Action** you were trying to do
3. **Error message** (from console or UI)
4. **Network request** details (endpoint, status code, response)
5. **Screenshot** if helpful

Update `PHASE0_REPORT.md` with findings!

---

## ✅ SUCCESS CRITERIA

Phase 0 is complete when:
- [x] Admin can login
- [x] Player can login  
- [ ] Admin can view users list (at least empty list, not 500 error)
- [ ] Admin can view items list
- [ ] Player can view profile
- [ ] No critical errors in console

---

**Happy Testing! 🎉**

For next steps, see `implementation-plan.md`

