// Mock logs data

export const mockEventLogs = [
  {
    eventId: 'evt_001',
    type: 'craft-shop',
    action: 'order_created',
    status: 'success',
    createdAt: '2026-01-24T08:15:02Z',
    userId: 'user_001',
    username: 'TopPlayer',
    ip: '203.0.113.10',
    data: {
      orderId: 'ord_9f3a2c',
      itemGroupId: 'group_001',
      itemGroupName: 'Nón Huế',
      quantity: 1,
      duration: 3600,
      coinDelta: -5000,
    },
  },
  {
    eventId: 'evt_002',
    type: 'market',
    action: 'purchase_completed',
    status: 'success',
    createdAt: '2026-01-24T07:30:15Z',
    userId: 'user_002',
    username: 'Player2',
    ip: '203.0.113.50',
    data: {
      purchaseId: 'pur_7b91c0',
      itemId: 'item_002',
      itemName: 'Gốm Bát Tràng',
      quantity: 1,
      price: 5200,
      coinDelta: -5200,
    },
  },
  {
    eventId: 'evt_003',
    type: 'merchant',
    action: 'trade_completed',
    status: 'success',
    createdAt: '2026-01-24T06:45:30Z',
    userId: 'user_001',
    username: 'TopPlayer',
    ip: '203.0.113.10',
    data: {
      tradeId: 'trade_001',
      itemsGiven: [{ itemId: 'item_001', quantity: 3 }],
      itemsReceived: [{ itemId: 'item_002', quantity: 1 }],
    },
  },
];

export const mockAuditLogs = [
  {
    auditId: 'audit_001',
    type: 'ban',
    createdAt: '2026-01-23T15:10:05Z',
    adminId: 'admin_001',
    adminUsername: 'admin',
    target: {
      userId: 'user_003',
      username: 'SuspiciousUser',
    },
    status: 'success',
    data: {
      banId: 'ban_9f3a2c',
      expiresAt: null,
      note: 'Phát hiện dùng công cụ gian lận!',
    },
  },
  {
    auditId: 'audit_002',
    type: 'item_created',
    createdAt: '2026-01-22T10:20:00Z',
    adminId: 'admin_001',
    adminUsername: 'admin',
    target: {
      itemId: 'item_005',
      itemName: 'Áo Dài Huế',
    },
    status: 'success',
    data: {
      rarity: 'rare',
    },
  },
];


