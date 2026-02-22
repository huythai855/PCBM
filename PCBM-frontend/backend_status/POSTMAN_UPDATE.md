# Postman Collection & Environment - Update Log

**Updated:** 23/01/2026  
**Version:** 2.0 with new APIs

---

## 📦 What's New

### 1. ✅ Merchant APIs
**Added: GET /merchant/offers**
- Endpoint: `{{baseUrl}}/merchant/offers`
- Method: GET
- Auth: Bearer Token
- Description: Xem các đề nghị trao đổi từ thương nhân lạ (3-5 random offers)

### 2. ✅ Admin Config Management (Full CRUD)
**Folder: admin/configs**

1. **Danh sách cấu hình**
   - Endpoint: `{{baseUrl}}/admin/configs`
   - Method: GET
   - Query params: `namespace`, `is_current`

2. **Chi tiết cấu hình**
   - Endpoint: `{{baseUrl}}/admin/configs/{{config_id}}`
   - Method: GET

3. **Tạo cấu hình mới**
   - Endpoint: `{{baseUrl}}/admin/configs`
   - Method: POST
   - Body: JSON with namespace, version, data, is_current

4. **Cập nhật cấu hình**
   - Endpoint: `{{baseUrl}}/admin/configs/{{config_id}}`
   - Method: PATCH
   - Body: JSON with data and/or is_current

5. **Xóa cấu hình**
   - Endpoint: `{{baseUrl}}/admin/configs/{{config_id}}`
   - Method: DELETE

---

## 🔧 Environment Variables Updated

### New Variables Added:
- `config_id` - ID của config (dùng cho admin/configs endpoints)
- `order_id` - ID của craft shop order
- `listing_id` - ID của market listing

### Updated Variables:
- `baseUrl` - Mặc định: `http://localhost:8000`

### Existing Variables:
- `bearerToken` - JWT token sau khi login
- `user_id` - ID của user
- `id` - Generic ID
- `ban_id` - ID của ban record
- `item_id` - ID của item
- `event_id` - ID của event log
- `audit_id` - ID của audit log
- `suspect_id` - ID của suspect record
- `ticket_id` - ID của ticket

---

## 📝 Usage Instructions

### Step 1: Import vào Postman
1. Mở Postman
2. Click **Import** button
3. Chọn cả 2 files:
   - `PhoChoBaMien.postman_collection.json`
   - `PhoChoBaMien.postman_environment.json`
4. Click **Import**

### Step 2: Setup Environment
1. Click vào dropdown ở góc phải trên, chọn "PhoChoBaMien"
2. Verify `baseUrl` = `http://localhost:8000`
3. Các variables khác để trống, sẽ tự động fill khi test

### Step 3: Test Flow
1. **Auth**: Chạy `auth/login` hoặc `admin/auth/login`
   - Token sẽ tự động lưu vào `{{bearerToken}}`
2. **Test APIs**: Chạy các requests khác
   - Tất cả đều dùng `{{bearerToken}}` để authenticate

### Step 4: Test New APIs
1. **Merchant Offers**:
   - Login as player trước
   - Chạy `GET merchant/offers`
   
2. **Admin Configs**:
   - Login as admin trước
   - Chạy `GET admin/configs` để list
   - Chạy `POST admin/configs` để tạo mới
   - Copy `config_id` từ response
   - Set vào environment variable `config_id`
   - Test các endpoints khác với `{{config_id}}`

---

## 🎯 Collection Structure

```
Phở Chợ Ba Miền
├── auth
│   ├── register
│   └── login
├── profiles
│   ├── me
│   └── {user_id}
├── craft-shop
│   └── orders
├── market
│   ├── items
│   └── listings
├── merchant
│   ├── offers ⭐ NEW
│   └── trades
├── rankings
└── admin
    ├── auth
    ├── users
    ├── items
    ├── logs
    ├── analytics
    ├── suspect
    ├── tickets
    └── configs ⭐ NEW (Full CRUD)
```

---

## ✅ Verified

- ✅ Collection updated with 6 new endpoints
- ✅ Environment updated with 3 new variables
- ✅ All endpoints use proper authentication
- ✅ Sample request bodies included
- ✅ Query parameters documented

---

## 🚀 Ready to Use!

Import vào Postman và bắt đầu test các API mới ngay!

**Note:** Đảm bảo server đang chạy trên http://localhost:8000
