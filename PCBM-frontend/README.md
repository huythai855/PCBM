# Phố Chợ Ba Miền - Frontend

Dashboard quản lý game online với React + TypeScript + MUI

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- npm >= 9

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

## 🔑 Mock Login (No Backend Required!)

The app currently uses **mock data** so you can test everything without a backend.

### Login Credentials

**Admin Account:**
```
Username: admin
Password: admin123
```

**Player Account:**
```
Username: player1
Password: player123
```

### Register
- Any information works
- Auto creates a new player account

See `MOCK_CREDENTIALS.md` for more details.

## 📦 Tech Stack

- **Framework:** React 18 + TypeScript
- **Styling:** TailwindCSS + Material-UI
- **State Management:** Zustand
- **Routing:** React Router v6
- **API Client:** Axios
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod
- **Build Tool:** Vite

## 🏗️ Project Structure

```
src/
├── app/              # App entry, router, store
├── features/         # Feature modules
│   ├── auth/        # Authentication
│   ├── admin/       # Admin features
│   └── player/      # Player features
├── shared/          # Shared code
│   ├── api/         # API client & mock data
│   ├── components/  # Reusable components
│   ├── hooks/       # Custom hooks
│   ├── types/       # TypeScript types
│   └── utils/       # Utilities
└── styles/          # Global styles
```

## 📊 Features

### Admin Dashboard
- ✅ User management (view, ban/unban)
- ✅ Item management (CRUD)
- ✅ Event & audit logs
- ✅ Analytics & metrics (with charts)
- ✅ Suspicious activity monitoring
- ✅ Support tickets
- ✅ System configs

### Player Dashboard
- ✅ Profile management
- ✅ Craft shop (order items, countdown timers)
- ✅ Market (buy/sell items)
- ✅ Merchant (trade items)
- ✅ Leaderboard

**All features work with mock data!**

## 🔧 Scripts

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 🌍 Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_USE_MOCK_ANALYTICS=true
```

## 🎯 Mock Data

All mock data is in `src/shared/api/mock/`:
- `auth.mock.ts` - Login credentials
- `users.mock.ts` - User data
- `items.mock.ts` - Item data
- `logs.mock.ts` - Event & audit logs
- `analytics.mock.ts` - Charts data
- `market.mock.ts` - Market listings
- `craftshop.mock.ts` - Craft orders
- `rankings.mock.ts` - Leaderboard

### Switch to Real Backend

In each API file (e.g., `authApi.ts`), change:
```typescript
const USE_MOCK = false;
```

## 📝 Development Status

**Phase 1:** ✅ Complete
- [x] Project setup
- [x] Auth system
- [x] Layouts
- [x] Router with protected routes
- [x] Mock data for all features

**Phase 2:** 🚧 In Progress
- [ ] Admin pages implementation
- [ ] Player pages implementation
- [ ] Connect to real backend

## 📄 License

Private project
