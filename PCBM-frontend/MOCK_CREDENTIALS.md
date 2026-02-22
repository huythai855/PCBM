# 🔑 Mock Login Credentials

## Admin Account
```
Username: admin
Password: admin123
```
**Redirects to:** `/admin/dashboard`

---

## Player Account
```
Username: player1
Password: player123
```
**Redirects to:** `/player/dashboard`

---

## Register (Any new player)
- Nhập bất kỳ thông tin gì
- Tự động tạo player account mới

---

## Mock Data Available

### Admin Features
- ✅ Users list (3 mock users)
- ✅ User details với inventory
- ✅ Items list (5 mock items)
- ✅ Event logs (3 events)
- ✅ Audit logs (2 audits)
- ✅ Analytics charts (Prometheus mock data)
- ✅ Suspicious activities
- ✅ Support tickets

### Player Features
- ✅ Profile (level, coin, inventory)
- ✅ Craft shop orders (3 orders)
- ✅ Market listings (3 listings)
- ✅ My listings & sold items
- ✅ Merchant trade
- ✅ Leaderboard (5 players)

---

## How to Switch to Real Backend

In `src/features/auth/api/authApi.ts`:
```typescript
const USE_MOCK = false; // Change to false
```

Then create similar API files for other features and set USE_MOCK to false.

---

## Notes
- All mock data is in `src/shared/api/mock/`
- Mock data persists only in memory (refresh = reset)
- Network delay simulated (500ms for auth, 200-500ms for others)


