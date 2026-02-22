# ✅ Craft Shop UI Improvements

## 🎯 CÁC THAY ĐỔI

### 1. **Hiển thị Duration đúng đơn vị (s)**
```typescript
// ❌ Trước: 0h 0m (vì duration = 20-50s)
{Math.floor(duration / 3600)}h {Math.floor((duration % 3600) / 60)}m

// ✅ Bây giờ: 10s, 20s, 30s...
{duration}s
```

### 2. **Updated Craft Durations**
```
Nón Huế: 10s
Gốm Bát Tràng: 20s
Tranh Kiếng Nam Bộ: 30s
Áo Dài: 40s
Lụa Hà Đông: 50s
```

### 3. **Confirmation Dialog khi đặt làm**
Khi click "Đặt Làm", hiển thị popup với:
- ✅ Tên sản phẩm
- ✅ Thời gian craft
- ✅ **Số tiền hiện tại**
- ✅ **Tiền cần trả** (màu đỏ)
- ✅ **Số tiền sau khi đặt** (màu xanh/đỏ tùy đủ tiền)
- ✅ Nút "Xác nhận" (disabled nếu không đủ tiền)
- ✅ Warning nếu không đủ tiền

### 4. **Load User Coin Balance**
```typescript
const profileData = await profileApi.getMyProfile();
setUserCoin(profileData.coin || 0);
```

---

## 🎨 CONFIRMATION DIALOG UI

```
┌─────────────────────────────────────┐
│ Xác nhận đặt làm                    │
├─────────────────────────────────────┤
│ Sản phẩm: Nón Huế                   │
│ Thời gian: 10s                      │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ Số tiền hiện tại:               │ │
│ │ 10,000 coin                     │ │
│ │                                 │ │
│ │ Tiền cần trả:                   │ │
│ │ -1,000 coin                     │ │
│ │ ─────────────────────────────   │ │
│ │ Số tiền sau khi đặt:            │ │
│ │ 9,000 coin ✅                   │ │
│ └─────────────────────────────────┘ │
│                                     │
│           [Hủy]  [Xác nhận]        │
└─────────────────────────────────────┘
```

**Nếu không đủ tiền:**
```
⚠️ Số dư không đủ!
[Xác nhận] ← DISABLED
```

---

## 🧪 TEST

1. **Refresh craft shop page**
2. **Check durations**: Phải hiển thị 10s, 20s, 30s, 40s, 50s
3. **Click "Đặt Làm"**: Popup hiện ra
4. **Xem số tiền**: Current, Cost, After
5. **Click "Xác nhận"**: Tạo order

---

**Craft shop UI bây giờ chuyên nghiệp hơn nhiều!** 🚀

