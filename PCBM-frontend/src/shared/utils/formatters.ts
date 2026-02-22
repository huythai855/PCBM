import { format } from 'date-fns';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN').format(amount);
};

export const formatDate = (date: string | Date, pattern: string = 'dd/MM/yyyy HH:mm'): string => {
  return format(new Date(date), pattern);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('vi-VN').format(num);
};

// Harmonious Green Palette - monochromatic for visual consistency
export const getRarityColor = (rarity: string): string => {
  const colors: Record<string, string> = {
    common: '#D1FAE5',    // Emerald-200 - Light green
    rare: '#6EE7B7',      // Emerald-400 - Medium green
    epic: '#10B981',      // Emerald-600 - Bright green
    legendary: '#047857', // Emerald-800 - Deep green
  };
  return colors[rarity.toLowerCase()] || colors.common;
};

// Get rarity text color (for good contrast)
export const getRarityTextColor = (rarity: string): string => {
  const colors: Record<string, string> = {
    common: '#065F46',    // Emerald-800 - Dark text for light bg
    rare: '#064E3B',      // Emerald-900 - Dark text for medium bg
    epic: '#FFFFFF',      // White text for bright bg
    legendary: '#FFFFFF', // White text for deep bg
  };
  return colors[rarity.toLowerCase()] || colors.common;
};


