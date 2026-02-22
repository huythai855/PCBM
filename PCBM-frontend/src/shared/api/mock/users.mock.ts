// Mock users data for admin

export const mockUsers = [
  {
    id: 'user_001',
    username: 'TopPlayer',
    email: 'topplayer@example.com',
    level: 99,
    coin: 999999,
    netWorth: 1036782,
    status: 'active',
    registeredAt: '2024-01-15T10:30:00Z',
    lastLoginAt: '2026-01-24T08:30:00Z',
    lastLoginIps: ['203.0.113.45', '203.0.113.45', '203.0.113.46', '192.168.1.1', '192.168.1.2'],
  },
  {
    id: 'user_002',
    username: 'Player2',
    email: 'player2@example.com',
    level: 45,
    coin: 234567,
    netWorth: 345678,
    status: 'active',
    registeredAt: '2024-03-20T14:20:00Z',
    lastLoginAt: '2026-01-23T20:15:00Z',
    lastLoginIps: ['203.0.113.50', '203.0.113.51'],
  },
  {
    id: 'user_003',
    username: 'SuspiciousUser',
    email: 'sus@example.com',
    level: 12,
    coin: 50000,
    netWorth: 65000,
    status: 'banned',
    registeredAt: '2025-12-01T09:00:00Z',
    lastLoginAt: '2026-01-20T11:00:00Z',
    lastLoginIps: ['45.76.123.45', '45.76.123.46', '45.76.123.47'],
  },
];

export const mockUserInventory = [
  { itemId: 'item_001', name: 'Nón Huế thường', rarity: 'common', quantity: 5 },
  { itemId: 'item_002', name: 'Gốm Bát Tràng hiếm', rarity: 'rare', quantity: 2 },
  { itemId: 'item_003', name: 'Tranh Đông Hồ cực hiếm', rarity: 'epic', quantity: 1 },
  { itemId: 'item_004', name: 'Tranh Kiếng Nam Bộ', rarity: 'common', quantity: 8 },
];

export const mockUserDetail = (userId: string) => ({
  id: userId,
  username: mockUsers.find(u => u.id === userId)?.username || 'Unknown',
  email: mockUsers.find(u => u.id === userId)?.email || 'unknown@example.com',
  registeredAt: mockUsers.find(u => u.id === userId)?.registeredAt || '2024-01-01T00:00:00Z',
  status: mockUsers.find(u => u.id === userId)?.status || 'active',
  level: mockUsers.find(u => u.id === userId)?.level || 1,
  coin: mockUsers.find(u => u.id === userId)?.coin || 0,
  netWorth: mockUsers.find(u => u.id === userId)?.netWorth || 0,
  lastLoginAt: mockUsers.find(u => u.id === userId)?.lastLoginAt || '2026-01-24T00:00:00Z',
  lastLoginIps: mockUsers.find(u => u.id === userId)?.lastLoginIps || [],
  inventory: mockUserInventory,
});


