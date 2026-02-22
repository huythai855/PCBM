import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { AdminLayout } from '@/shared/components/layout/AdminLayout';
import { PlayerLayout } from '@/shared/components/layout/PlayerLayout';
import { ProtectedRoute } from '@/shared/components/common/ProtectedRoute';
import { DashboardPage as AdminDashboard } from '@/features/admin/dashboard/DashboardPage';
import { DashboardPage as PlayerDashboard } from '@/features/player/dashboard/DashboardPage';
import { UserListPage } from '@/features/admin/users/UserListPage';
import { UserDetailPage } from '@/features/admin/users/UserDetailPage';
import { ItemListPage } from '@/features/admin/items/ItemListPage';
import { ProfilePage } from '@/features/player/profile/ProfilePage';
import { CraftShopPage } from '@/features/player/craft-shop/CraftShopPage';
import { LeaderboardPage } from '@/features/player/leaderboard/LeaderboardPage';
import { MarketPage } from '@/features/player/market/MarketPage';
import { EventLogsPage } from '@/features/admin/logs/EventLogsPage';
import { AuditLogsPage } from '@/features/admin/logs/AuditLogsPage';
import { AnalyticsPage } from '@/features/admin/analytics/AnalyticsPage';
import { SuspectsPage } from '@/features/admin/suspects/SuspectsPage';
import { TicketsPage } from '@/features/admin/tickets/TicketsPage';
import { ConfigsPage } from '@/features/admin/configs/ConfigsPage';
import { MerchantPage } from '@/features/player/merchant/MerchantPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute requiredRole="admin">
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <AdminDashboard />,
      },
      {
        path: 'users',
        element: <UserListPage />,
      },
      {
        path: 'users/:id',
        element: <UserDetailPage />,
      },
      {
        path: 'items',
        element: <ItemListPage />,
      },
      {
        path: 'items/new',
        element: <div>Create Item Page - Coming soon</div>,
      },
      {
        path: 'items/:id/edit',
        element: <div>Edit Item Page - Coming soon</div>,
      },
      {
        path: 'logs/events',
        element: <EventLogsPage />,
      },
      {
        path: 'logs/audits',
        element: <AuditLogsPage />,
      },
      {
        path: 'analytics',
        element: <AnalyticsPage />,
      },
      {
        path: 'suspects',
        element: <SuspectsPage />,
      },
      {
        path: 'tickets',
        element: <TicketsPage />,
      },
      {
        path: 'configs',
        element: <ConfigsPage />,
      },
    ],
  },
  {
    path: '/player',
    element: (
      <ProtectedRoute requiredRole="player">
        <PlayerLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/player/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <PlayerDashboard />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'craft-shop',
        element: <CraftShopPage />,
      },
      {
        path: 'market',
        element: <MarketPage />,
      },
      {
        path: 'merchant',
        element: <MerchantPage />,
      },
      {
        path: 'leaderboard',
        element: <LeaderboardPage />,
      },
    ],
  },
]);

