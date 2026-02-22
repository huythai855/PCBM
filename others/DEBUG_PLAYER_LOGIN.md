# 🔍 DEBUG: Player Login 401 Unauthorized

## ✅ BACKEND OK
Curl test thành công:
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"player1","password":"password123"}'

# Response: 200 OK
{
  "message":"Đăng nhập thành công!",
  "access_token":"eyJhbGci...",
  "user": {"id":"...","username":"player1","roles":"player"}
}
```

## ❌ FRONTEND BỊ 401

### 🔎 Nguyên nhân có thể:
1. **Cache localStorage** - Old token còn lưu
2. **Browser cache** - Old request headers
3. **CORS issue** - Nhưng không khả thi vì admin login OK
4. **Request format** - Frontend gửi sai format?

---

## 🛠️ CÁCH FIX

### ✅ **Bước 1: Clear localStorage**
1. Mở DevTools (F12)
2. Tab **Application** → **Local Storage** → http://localhost:3001
3. Click **Clear All** hoặc xóa từng key:
   - `auth-token`
   - `auth-user`
   - Hoặc bất kỳ key nào liên quan đến auth

### ✅ **Bước 2: Hard Refresh**
```
Ctrl + Shift + R  (Windows/Linux)
Cmd + Shift + R   (Mac)
```

### ✅ **Bước 3: Thử login lại**
1. Vào http://localhost:3001/login
2. Chọn tab **"Người chơi"** (quan trọng!)
3. Nhập:
   ```
   Username: player1
   Password: password123
   ```
4. Click **"Đăng nhập"**

### ✅ **Bước 4: Kiểm tra Console**
Xem các log:
```javascript
🔐 Login attempt: { username: 'player1', loginType: 'player' }
🎮 Trying player login...
🔑 Token received: YES
💾 Token saved to localStorage
👤 User role: player
🚀 Redirecting to player dashboard...
```

### ✅ **Bước 5: Kiểm tra Network**
1. Tab **Network** trong DevTools
2. Tìm request: `POST /auth/login`
3. Xem:
   - **Request Payload**: `{"username":"player1","password":"password123"}`
   - **Response Status**: Phải là **200 OK** (không phải 401)
   - **Response Body**: Phải có `access_token` và `user`

---

## 🐛 NẾU VẪN BỊ 401

### Kiểm tra Request Headers:
```
Authorization: Bearer <old_token>
```
→ Nếu có header này → **BUG!** Player login không nên gửi old token

### Fix:
Check file `client.ts` xem có interceptor nào đang tự động add token không:

```typescript
// src/shared/api/client.ts
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Problem:** Login request KHÔNG NÊN có Authorization header!

**Solution:** Exclude login endpoints:
```typescript
apiClient.interceptors.request.use((config) => {
  // Skip auth header for login/register
  const isAuthEndpoint = config.url?.includes('/auth/login') || 
                         config.url?.includes('/auth/register') ||
                         config.url?.includes('/admin/auth/login');
  
  if (!isAuthEndpoint) {
    const token = localStorage.getItem('auth-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});
```

---

## 📋 CHECKLIST

- ✅ Backend OK (curl test passed)
- ✅ player1 exists in database
- ⏳ Clear localStorage
- ⏳ Hard refresh browser
- ⏳ Try login with tab "Người chơi"
- ⏳ Check console logs
- ⏳ Check network request
- ⏳ Verify no old Authorization header in login request

---

## 💡 QUICK FIX

**Nếu bạn muốn nhanh:**
1. Mở **Incognito/Private Window**
2. Vào http://localhost:3001
3. Login player1/password123

→ Incognito không có cache/localStorage cũ!

---

**Hãy thử các bước trên và báo lại kết quả nhé!** 🚀

