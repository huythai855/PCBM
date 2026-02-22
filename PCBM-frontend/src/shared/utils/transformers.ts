/**
 * Data transformation utilities for API responses
 * Backend uses snake_case, Frontend uses camelCase
 */

/**
 * Convert snake_case keys to camelCase recursively
 */
export function toCamelCase(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(item => toCamelCase(item));
  }
  
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      acc[camelKey] = toCamelCase(obj[key]);
      return acc;
    }, {} as any);
  }
  
  return obj;
}

/**
 * Convert camelCase keys to snake_case recursively
 */
export function toSnakeCase(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(item => toSnakeCase(item));
  }
  
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      acc[snakeKey] = toSnakeCase(obj[key]);
      return acc;
    }, {} as any);
  }
  
  return obj;
}

/**
 * Transform backend response to frontend format
 */
export function transformResponse<T>(data: any): T {
  return toCamelCase(data) as T;
}

/**
 * Transform frontend data to backend format
 */
export function transformRequest(data: any): any {
  return toSnakeCase(data);
}

