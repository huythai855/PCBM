// Common API types

export interface User {
  id: string;
  username: string;
  email?: string;
  role?: 'admin' | 'player'; // For compatibility
  roles?: string; // Backend returns this as string: "admin" | "player"
  level?: number;
  coin?: number;
  netWorth?: number;
}

export interface LoginResponse {
  message: string;
  user: User;
  token?: string; // Mapped from access_token by authApi
  access_token?: string; // Original backend field
  token_type?: string;
}

export interface ApiError {
  error: string;
  message: string;
}

export interface PaginationParams {
  offset?: number;
  limit?: number;
}

export interface PaginationResponse {
  offset: number;
  limit: number;
  total: number;
}

export interface Item {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  rarity: 'common' | 'rare' | 'epic';
  itemGroupId?: string;
  quantity?: number;
}


