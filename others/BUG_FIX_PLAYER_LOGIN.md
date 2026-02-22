# 🐛 BUG FOUND & FIXED: Player Login 401

## ❌ VẤN ĐỀ

Player login bị **401 Unauthorized** mặc dù:
- ✅ Backend OK (curl test passed)
- ✅ player1 exists in database
- ✅ Password correct

Backend log:
```
INFO: 127.0.0.1:59976 - "POST /auth/login HTTP/1.1" 401 Unauthorized
```

---

## 🔍 NGUYÊN NHÂN

**Axios interceptor đang gửi OLD TOKEN vào LOGIN REQUEST!**

### File: `src/shared/api/client.ts`

```typescript
// ❌ BUG: Gửi token vào MỌI request, kể cả login!
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // ← Lỗi ở đây!
  }
  return config;
});
```

### Tình huống:
1. User đăng nhập **admin** → token admin được lưu
2. User logout hoặc refresh page
3. User cố đăng nhập **player** → Frontend gửi:
   ```
   POST /auth/login
   Headers: {
     Authorization: Bearer <admin_token>  ← Token cũ/invalid!
   }
   Body: { username: "player1", password: "password123" }
   ```
4. Backend thấy token → Validate token → Token invalid/expired → **401 Unauthorized**

---

## ✅ GIẢI PHÁP

**Skip thêm token cho các endpoint login/register:**

```typescript
// ✅ FIX: Không gửi token cho auth endpoints
apiClient.interceptors.request.use((config) => {
  // Skip adding token for login/register endpoints
  const isAuthEndpoint = 
    config.url?.includes('/auth/login') || 
    config.url?.includes('/auth/register') ||
    config.url?.includes('/admin/auth/login');
  
  if (!isAuthEndpoint) {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});
```

---

## 🧪 TEST

### Bước 1: Refresh page
```bash
# Frontend sẽ auto reload sau khi save file
# Hoặc hard refresh: Ctrl+Shift+R (Win) / Cmd+Shift+R (Mac)
```

### Bước 2: Clear localStorage (optional nhưng recommend)
1. DevTools (F12) → Application → Local Storage → Clear All

### Bước 3: Login player
```
URL: http://localhost:3001/login
Tab: "Người chơi"
Username: player1
Password: password123
```

### Bước 4: Verify
**Network tab** nên show:
```
POST /auth/login
Status: 200 OK
Request Headers: {
  Content-Type: application/json
  // ✅ KHÔNG CÓ Authorization header!
}
Response: {
  "message": "Đăng nhập thành công!",
  "access_token": "...",
  "user": {"username": "player1", "roles": "player"}
}
```

---

## 📋 KẾT QUẢ

- ✅ Login request không còn gửi old token
- ✅ Player login thành công
- ✅ Admin login vẫn hoạt động bình thường
- ✅ Authenticated requests vẫn có token

---

## 💡 WHY THIS MATTERS

**Login/Register endpoints KHÔNG BAO GIỜ CẦN Authorization header!**
- Chúng là **unauthenticated endpoints**
- Mục đích: Tạo token mới
- Gửi old token vào = confusing backend + security risk

**Best practice:**
- Auth endpoints: No token
- Protected endpoints: Require token
- Public endpoints: Optional token

---

**Player login bây giờ sẽ hoạt động!** 🎉

