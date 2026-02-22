# 🐛 DEBUG: Player Login Issue - Enhanced Logging

## 🔍 ADDED DETAILED LOGGING

Updated `src/shared/api/client.ts` với detailed console logs:

### Request Interceptor:
```typescript
console.log('🔍 Request interceptor:', {
  url: config.url,
  isAuthEndpoint,
  hasTokenInStorage: !!localStorage.getItem('token')
});
```

### Response Interceptor:
```typescript
console.log('✅ Response success:', {
  url: response.config.url,
  status: response.status,
  dataKeys: Object.keys(response.data || {})
});

console.error('❌ Response error:', {
  url: error.config?.url,
  status: error.response?.status,
  data: error.response?.data
});
```

---

## 🧪 HOW TO DEBUG

### Bước 1: Clear Everything
1. **Mở DevTools (F12)**
2. **Console tab** → Click "Clear console" (hoặc Ctrl+L)
3. **Application tab** → Local Storage → http://localhost:3001 → **Clear All**
4. **Hard refresh**: Ctrl+Shift+R (Win) / Cmd+Shift+R (Mac)

### Bước 2: Try Login
1. Vào: http://localhost:3001/login
2. Chọn tab **"Người chơi"** (không phải admin!)
3. Nhập:
   ```
   Username: player1
   Password: password123
   ```
4. Click **"Đăng nhập"**

### Bước 3: Check Console Logs

**Mong đợi thấy:**
```
🔐 player login attempt: { username: 'player1' }
🎮 Calling player login API...
🔍 Request interceptor: {
  url: '/auth/login',
  isAuthEndpoint: true,
  hasTokenInStorage: false  ← QUAN TRỌNG: Phải là false!
}
⏭️ Skipping token for auth endpoint
✅ Response success: {
  url: '/auth/login',
  status: 200,
  dataKeys: ['message', 'access_token', 'user', ...]
}
✅ Player login success: { message: '...', access_token: '...', user: {...} }
🔑 Token received: YES
💾 Token saved to localStorage
👤 User role: player
🚀 Redirecting to player dashboard...
```

**Nếu thấy lỗi:**
```
❌ Response error: {
  url: '/auth/login',
  status: 401,
  data: { ... }  ← QUAN TRỌNG: Xem error message ở đây
}
```

---

## 📊 POSSIBLE SCENARIOS

### Scenario 1: 401 với "hasTokenInStorage: true"
```
🔍 Request interceptor: {
  url: '/auth/login',
  isAuthEndpoint: true,
  hasTokenInStorage: true  ← PROBLEM!
}
⏭️ Skipping token for auth endpoint
```
→ **Old token vẫn còn trong localStorage**
→ **Fix**: Clear localStorage và thử lại

### Scenario 2: 401 với error message cụ thể
```
❌ Response error: {
  status: 401,
  data: { 
    detail: { message: "Username hoặc password không đúng!" }
  }
}
```
→ **Wrong credentials hoặc user không tồn tại**
→ **Fix**: Kiểm tra username/password

### Scenario 3: isAuthEndpoint = false
```
🔍 Request interceptor: {
  url: '/auth/login',
  isAuthEndpoint: false,  ← PROBLEM!
  hasTokenInStorage: true
}
✅ Added token to request  ← BUG: Không nên add token!
```
→ **Code logic sai**
→ **Fix**: Check lại code interceptor

### Scenario 4: Network error / CORS
```
❌ Response error: {
  url: '/auth/login',
  status: undefined,
  data: undefined
}
```
→ **Backend không chạy hoặc CORS issue**
→ **Fix**: Check backend có đang chạy không

---

## 🎯 NEXT STEPS

1. **Clear localStorage** 
2. **Try login player1**
3. **Copy toàn bộ console logs**
4. **Paste logs cho tôi xem**

→ Tôi sẽ debug dựa trên logs thực tế!

---

**Frontend code đã có full logging - Giờ hãy test và gửi logs cho tôi!** 🚀

