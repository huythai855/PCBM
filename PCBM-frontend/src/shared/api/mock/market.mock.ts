// Mock market data

export const mockMarketListings = [
  {
    id: 'list_001',
    sellerId: 'user_002',
    sellerUsername: 'Player2',
    item: {
      itemId: 'item_001',
      name: 'Nón Huế',
      rarity: 'common',
      quantity: 1,
    },
    price: 5200,
    listedAt: '2026-01-24T07:00:00Z',
  },
  {
    id: 'list_002',
    sellerId: 'user_001',
    sellerUsername: 'TopPlayer',
    item: {
      itemId: 'item_002',
      name: 'Gốm Bát Tràng',
      rarity: 'rare',
      quantity: 1,
    },
    price: 15000,
    listedAt: '2026-01-24T06:30:00Z',
  },
  {
    id: 'list_003',
    sellerId: 'user_003',
    sellerUsername: 'SuspiciousUser',
    item: {
      itemId: 'item_004',
      name: 'Tranh Kiếng Nam Bộ',
      rarity: 'common',
      quantity: 2,
    },
    price: 3000,
    listedAt: '2026-01-23T20:00:00Z',
  },
];

export const mockMyListings = [
  {
    id: 'list_100',
    item: {
      itemId: 'item_001',
      name: 'Nón Huế',
      rarity: 'common',
    },
    price: 5500,
    quantity: 3,
    listedAt: '2026-01-24T08:00:00Z',
    status: 'active',
  },
];

export const mockSoldListings = [
  {
    id: 'list_101',
    item: {
      itemId: 'item_004',
      name: 'Tranh Kiếng Nam Bộ',
      rarity: 'common',
    },
    buyerUsername: 'Player2',
    quantity: 1,
    price: 3200,
    gross: 3200,
    tax: 320,
    net: 2880,
    soldAt: '2026-01-23T18:30:00Z',
  },
];


