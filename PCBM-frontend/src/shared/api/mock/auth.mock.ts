// Mock authentication data

export const MOCK_USERS = {
  admin: {
    username: 'admin',
    password: 'admin123',
    user: {
      id: 'admin_001',
      username: 'admin',
      email: 'admin@pcbm.vn',
      role: 'admin' as const,
    },
    token: 'mock-admin-token-12345',
  },
  player: {
    username: 'player1',
    password: 'player123',
    user: {
      id: 'user_001',
      username: 'player1',
      email: 'player1@example.com',
      role: 'player' as const,
      level: 27,
      coin: 152340,
      netWorth: 159140,
    },
    token: 'mock-player-token-67890',
  },
};

export const mockLogin = (username: string, password: string) => {
  // Check admin
  if (username === MOCK_USERS.admin.username && password === MOCK_USERS.admin.password) {
    return {
      message: 'Đăng nhập thành công!',
      user: MOCK_USERS.admin.user,
      token: MOCK_USERS.admin.token,
    };
  }
  
  // Check player
  if (username === MOCK_USERS.player.username && password === MOCK_USERS.player.password) {
    return {
      message: 'Đăng nhập thành công!',
      user: MOCK_USERS.player.user,
      token: MOCK_USERS.player.token,
    };
  }
  
  throw new Error('Username hoặc password không đúng!');
};

export const mockRegister = (data: any) => {
  return {
    message: 'Đăng ký thành công!',
    user: {
      id: 'user_' + Date.now(),
      username: data.username,
      email: data.email,
      role: 'player' as const,
      level: 1,
      coin: 10000,
      netWorth: 10000,
    },
    token: 'mock-token-' + Date.now(),
  };
};


