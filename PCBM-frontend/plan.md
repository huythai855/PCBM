# KẾ HOẠCH XÂY DỰNG FRONTEND - PHỐ CHỢ BA MIỀN

> **Mục tiêu:** Dashboard quản lý đơn giản, functional, desktop-only

---

## 1. TỔNG QUAN

### 1.1. Mục đích
- **Admin Dashboard:** Quản lý người chơi, items, logs, metrics, tickets
- **Player Dashboard:** Tương tác với game features (craft, market, merchant, leaderboard)
- **Giao diện:** Đơn giản, rõ ràng, không cần fancy animations
- **Platform:** Desktop only (≥1280px)

### 1.2. Tech Stack
```
Framework:        React 18 + TypeScript
Styling:          TailwindCSS + MUI components
State:            Zustand (hoặc React Context)
Routing:          React Router v6
API:              Axios
Charts:           Recharts
Forms:            React Hook Form + Zod
```

---

## 2. DANH SÁCH PAGES

### 2.1. Common (2 pages)
- `/login` - Login form (phân luồng admin/player)
- `/register` - Register form (player only)

### 2.2. Admin Routes (12 pages)
| Route | Page | Mô tả |
|-------|------|-------|
| `/admin/dashboard` | Overview | Stats tổng quan, charts |
| `/admin/users` | User List | Danh sách người chơi |
| `/admin/users/:id` | User Detail | Chi tiết user, ban/unban |
| `/admin/items` | Item List | Quản lý items |
| `/admin/items/new` | Create Item | Tạo item mới |
| `/admin/items/:id/edit` | Edit Item | Sửa item |
| `/admin/logs/events` | Event Logs | Logs hoạt động player |
| `/admin/logs/audits` | Audit Logs | Logs hành động admin |
| `/admin/analytics` | Analytics | Charts metrics |
| `/admin/suspects` | Suspicious Activities | Hành vi đáng ngờ |
| `/admin/tickets` | Support Tickets | Yêu cầu hỗ trợ |
| `/admin/configs` | System Configs | Cấu hình game |

### 2.3. Player Routes (6 pages)
| Route | Page | Mô tả |
|-------|------|-------|
| `/player/dashboard` | Dashboard | Tổng quan (level, coin, inventory) |
| `/player/profile` | Profile | Thông tin cá nhân |
| `/player/craft-shop` | Craft Shop | Đặt làm items |
| `/player/market` | Market | Mua/bán items |
| `/player/merchant` | Merchant | Trade items |
| `/player/leaderboard` | Leaderboard | Xếp hạng |

**Tổng:** 20 pages

---

## 3. CHI TIẾT FEATURES

### 3.1. ADMIN FEATURES

#### A. Dashboard (`/admin/dashboard`)
**Hiển thị:**
- Stats cards: Total users, Online users, Transactions today, Unresolved tickets
- Charts: Active users (24h), Global net worth (30d)
- Quick links: Users, Items, Tickets

**APIs:**
- `GET /admin/analytics/active-users` (mock Prometheus)
- `GET /admin/analytics/global-net-worth` (mock)
- Aggregate từ các endpoints khác

---

#### B. User Management (`/admin/users`)
**User List:**
- Table: Username, Email, Level, Net Worth, Status, Last Login
- Filters: Sort by (level/net_worth/created), Search, Status filter
- Pagination: 20/page
- Actions: View detail, Ban

**User Detail (`/admin/users/:id`):**
- Info: Username, Email, Level, Coin, Net Worth, Status
- Inventory: Table items + quantity
- Last login IPs
- Actions: Ban (modal với expiry + note), Unban

**APIs:**
- `GET /admin/users?metrics=...&offset=...&limit=...`
- `GET /admin/users/{user_id}`
- `POST /admin/users/{user_id}/ban`
- `DELETE /admin/users/{user_id}/ban/{ban_id}`

---

#### C. Item Management (`/admin/items`)
**Item List:**
- Table: Image, Name, Rarity, Item Group, Actions
- Filters: Rarity, Sort by name
- Actions: Create, Edit, Deprecate

**Create/Edit Item:**
- Form: Name, Description, Image URL, Item Group, Rarity
- Validation: Required fields

**APIs:**
- `GET /admin/items?sort_by=...&rarity=...`
- `POST /admin/items/`
- `PATCH /admin/items/{item_id}`
- `DELETE /admin/items/{item_id}/deprecate`

---

#### D. Logs (`/admin/logs/events`, `/admin/logs/audits`)
**Event Logs:**
- Table: Timestamp, User, Type, Action, Status
- Filters: Type (craft-shop/market/merchant), Time range, User ID
- Expandable row: Full event details (JSON)

**Audit Logs:**
- Table: Timestamp, Admin, Action Type, Target, Status
- Filters: Type, Time range

**APIs:**
- `GET /admin/logs/events?type=...&time_start=...&time_end=...`
- `GET /admin/logs/audits?type=...&time_start=...&time_end=...`

---

#### E. Analytics (`/admin/analytics`)
**Charts:**
1. Active Users: Line chart (24h hoặc 30d)
2. Global Net Worth: Area chart (30d)
3. Latency: Line chart P50/P90/P99 (mock Prometheus)
4. Error Rate: Line chart (mock Prometheus)

**APIs:**
- `GET /admin/analytics/active-users` (mock)
- `GET /admin/analytics/global-net-worth` (mock)
- `GET /admin/analytics/latency` (mock)
- `GET /admin/analytics/error-rate` (mock)

---

#### F. Suspicious Activities (`/admin/suspects`)
**List:**
- Table: Severity, Type, User, Status, Created At
- Filters: Status (unresolved/resolved), Type, Time range
- Actions: View detail, Mark resolved

**Detail:**
- User info, Anomaly details, Observed vs Expected metrics

**APIs:**
- `GET /admin/suspects?status=...&time_start=...`
- `GET /admin/suspects/{action_id}`

---

#### G. Support Tickets (`/admin/tickets`)
**List:**
- Table: ID, User, Subject, Category, Status, Priority, Created
- Filters: Status, Category, Priority
- Actions: View detail

**Detail:**
- User info, Message, Status/Priority dropdowns
- Reply form
- Internal notes

**APIs:**
- `GET /admin/tickets?status=...`
- `PATCH /admin/tickets/{ticket_id}`
- `POST /admin/tickets/{ticket_id}/reply`

---

#### H. System Configs (`/admin/configs`)
**Display:**
- JSON viewer current configs (grouped by namespace)
- Edit button → JSON editor → Save

**APIs:**
- `GET /admin/configs/`
- `POST /admin/configs/`

---

### 3.2. PLAYER FEATURES

#### A. Dashboard (`/player/dashboard`)
**Hiển thị:**
- Stats cards: Level (với progress bar), Coin, Net Worth, Total Items
- Recent orders (craft shop)
- Recent listings (market)
- Quick links: Craft Shop, Market, Merchant, Leaderboard

---

#### B. Profile (`/player/profile`)
**Hiển thị:**
- Username, Email, Level, Coin, Net Worth, Joined Date
- Inventory: Table items + quantity + rarity

**API:**
- `GET /profiles/me`

---

#### C. Craft Shop (`/player/craft-shop`)
**2 Tabs:**

**Tab 1: Order New**
- Table item groups: Name, Cost, Duration, Drop Rates
- Button "Order" → Modal (quantity input) → Submit

**Tab 2: My Orders**
- Table orders: Item Group, Status, Finish At
- If status=PROCESSING: Show countdown timer
- If status=DONE: Button "Collect"

**APIs:**
- `POST /craft-shop/orders`
- `GET /craft-shop/orders/{id}`
- `GET /craft-shop/orders/{id}/collect`

---

#### D. Market (`/player/market`)
**3 Tabs:**

**Tab 1: Browse**
- Table listings: Item, Seller, Price, Quantity
- Filters: Rarity, Price range, Sort
- Action: Buy → Modal (quantity) → Confirm

**Tab 2: My Listings**
- Table: Item, Price, Quantity, Listed At
- Actions: Cancel

**Tab 3: Sold**
- Table: Item, Buyer, Total, Net (after tax)
- Action: Collect Money

**Button: Create Listing** → Modal (select item, quantity, price)

**APIs:**
- `GET /market/items?offset=...&limit=...`
- `POST /market/listings/{id}/buy`
- `POST /market/listings`
- `DELETE /market/listings/{id}`
- `POST /market/listings/{id}/collect`

---

#### E. Merchant (`/player/merchant`)
**Hiển thị:**
- Inventory table với checkboxes (chọn items to trade)
- Display possible rewards (text hoặc table với % rates)
- Button "Trade" → Confirm → Show result

**API:**
- `POST /merchant/trades`

---

#### F. Leaderboard (`/player/leaderboard`)
**2 Tabs:** Level | Net Worth

**Table:**
- Rank, Username, Level/Net Worth
- Highlight own row

**API:**
- `GET /rankings?metric=level&scope=global`
- `GET /rankings?metric=net_worth&scope=global`

---

## 4. AUTHENTICATION FLOW

```
User visits → Check token → Valid? Continue : Redirect to /login

/login → POST /auth/login (player) or /admin/auth/login
      → Store token + user info
      → role=admin? /admin/dashboard : /player/dashboard

Protected routes: Check token + role match
```

**Implementation:**
- Store JWT in localStorage
- Axios interceptor: Add token to headers
- ProtectedRoute component: Check auth + role
- 401 response → Redirect to /login

---

## 5. UI/UX PRINCIPLES

### 5.1. Design
**Style:** Simple, clean, functional
- **Admin:** Blue/gray professional theme
- **Player:** Neutral theme, rõ ràng, dễ đọc
- **Layout:** Sidebar (admin) hoặc top nav (player) + main content
- **Components:** MUI defaults, minimal customization

### 5.2. Responsive
- **Target:** Desktop only (≥1280px)
- Không cần optimize cho mobile/tablet

### 5.3. No Fancy Stuff
- ❌ Không animations phức tạp
- ❌ Không cultural illustrations
- ❌ Không gamification effects
- ✅ Simple tables, forms, charts
- ✅ Basic MUI components
- ✅ Clear labels, standard interactions

---

## 6. PROJECT STRUCTURE

```
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── store.ts
├── features/
│   ├── auth/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   └── api/authApi.ts
│   ├── admin/
│   │   ├── dashboard/DashboardPage.tsx
│   │   ├── users/
│   │   │   ├── UserListPage.tsx
│   │   │   └── UserDetailPage.tsx
│   │   ├── items/
│   │   │   ├── ItemListPage.tsx
│   │   │   ├── ItemCreatePage.tsx
│   │   │   └── ItemEditPage.tsx
│   │   ├── logs/
│   │   │   ├── EventLogsPage.tsx
│   │   │   └── AuditLogsPage.tsx
│   │   ├── analytics/AnalyticsPage.tsx
│   │   ├── suspects/SuspectListPage.tsx
│   │   ├── tickets/TicketListPage.tsx
│   │   └── configs/ConfigsPage.tsx
│   └── player/
│       ├── dashboard/DashboardPage.tsx
│       ├── profile/ProfilePage.tsx
│       ├── craft-shop/CraftShopPage.tsx
│       ├── market/MarketPage.tsx
│       ├── merchant/MerchantPage.tsx
│       └── leaderboard/LeaderboardPage.tsx
├── shared/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AdminLayout.tsx
│   │   │   └── PlayerLayout.tsx
│   │   └── common/
│   │       ├── ProtectedRoute.tsx
│   │       └── Loading.tsx
│   ├── api/
│   │   ├── client.ts
│   │   ├── endpoints.ts
│   │   └── mock/
│   │       └── analytics.mock.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useCountdown.ts
│   ├── types/
│   │   └── api.types.ts
│   └── utils/
│       └── formatters.ts
└── styles/
    └── index.css
```

---

## 7. IMPLEMENTATION PLAN

### Phase 1: Setup (1 tuần)
**Setup:**
- [ ] Init Vite + React + TypeScript
- [ ] Install dependencies: react-router-dom, axios, zustand, @mui/material, tailwindcss, recharts, react-hook-form, zod
- [ ] Configure TailwindCSS, MUI theme
- [ ] Setup folder structure
- [ ] Create Axios client với interceptors

**Auth & Layout:**
- [ ] Login/Register pages
- [ ] Auth store (Zustand)
- [ ] useAuth hook
- [ ] ProtectedRoute component
- [ ] AdminLayout (sidebar + topbar)
- [ ] PlayerLayout (navbar + content)
- [ ] Router setup với protected routes

---

### Phase 2: Admin Pages (2 tuần)

**Week 1:**
- [ ] Dashboard page (stats cards + charts với mock data)
- [ ] User List page (table + filters + pagination)
- [ ] User Detail page (info + inventory + ban/unban)
- [ ] Item List page (table + filters)
- [ ] Item Create/Edit pages (forms)

**Week 2:**
- [ ] Event Logs page (table + filters)
- [ ] Audit Logs page (table + filters)
- [ ] Analytics page (4 charts với mock Prometheus data)
- [ ] Suspect List page (table + filters)
- [ ] Ticket List page (table + filters)
- [ ] Configs page (JSON viewer/editor)

---

### Phase 3: Player Pages (1.5 tuần)

**Week 1:**
- [ ] Player Dashboard page (stats + recent activities)
- [ ] Profile page (info + inventory)
- [ ] Craft Shop page (2 tabs: order + my orders với countdown)
- [ ] Market page (3 tabs: browse + my listings + sold)

**Week 2:**
- [ ] Merchant page (select items + trade)
- [ ] Leaderboard page (2 tabs: level + net worth)

---

### Phase 4: Integration & Polish (0.5 tuần)
- [ ] Connect tất cả APIs (thay mock bằng real APIs nếu có)
- [ ] Error handling (toast notifications)
- [ ] Loading states (spinners, skeletons)
- [ ] Form validations
- [ ] Bug fixes cơ bản

---

## 8. MOCK DATA STRATEGY

**Prometheus/Grafana metrics chưa có backend:**
- Active users
- Global net worth trends
- Latency (P50/P90/P99)
- Error rate

**Implementation:**
```typescript
// src/shared/api/mock/analytics.mock.ts

export const mockActiveUsersData = () => ({
  metric: 'active_users',
  interval: 'hour',
  series: generateTimeSeries(24, 100, 200),
  summary: { current: 156, avg: 140.5, max: 210 }
});

// Similar for netWorth, latency, errorRate
```

**Toggle với env var:**
```env
VITE_USE_MOCK_ANALYTICS=true
```

**API service:**
```typescript
const USE_MOCK = import.meta.env.VITE_USE_MOCK_ANALYTICS === 'true';

export const getActiveUsers = () => {
  if (USE_MOCK) return Promise.resolve(mockActiveUsersData());
  return apiClient.get('/admin/analytics/active-users').then(r => r.data);
};
```

---

## 9. DELIVERABLES

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| 1 | 1 tuần | Auth, layouts, routing setup |
| 2 | 2 tuần | All admin pages functional |
| 3 | 1.5 tuần | All player pages functional |
| 4 | 0.5 tuần | Integration, basic polish |
| **Total** | **5 tuần** | **Complete functional app** |

---

## 10. DEPENDENCIES

**Backend APIs cần có:**
- Auth endpoints: `/auth/login`, `/auth/register`, `/admin/auth/login`
- Admin endpoints: Users, Items, Logs, Suspects, Tickets, Configs (xem API design doc)
- Player endpoints: Profile, Craft Shop, Market, Merchant, Rankings

**Mock data cần tạo:**
- Analytics/Prometheus metrics (active users, latency, error rate, net worth trends)

**Environment:**
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_USE_MOCK_ANALYTICS=true
```

---

## 11. NEXT STEPS

1. ✅ Review plan này
2. 🚀 Chạy Phase 1: Setup project
3. 📋 Confirm backend API endpoints availability
4. 🎨 Start coding

---

**Plan Version:** 2.0 (Simplified)  
**Last Updated:** 2026-01-24  
**Status:** Ready ✅
