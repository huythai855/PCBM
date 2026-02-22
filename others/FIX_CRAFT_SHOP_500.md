# 🐛 FIX: Craft Shop 500 Error

## ❌ VẤN ĐỀ

```
GET /craft-shop/item-groups 500 Internal Server Error
```

**Nguyên nhân:** Query đang SELECT column `created_at` nhưng table `item_groups` không có column này!

```python
# ❌ SAI
SELECT id, name, craft_cost, craft_duration, created_at
FROM item_groups
```

**Table structure:**
```
item_groups:
  - id: uuid
  - name: varchar
  - craft_cost: integer
  - craft_duration: integer
  ❌ KHÔNG CÓ created_at!
```

---

## ✅ ĐÃ FIX

Removed `created_at` from query:

```python
# ✅ ĐÚNG
SELECT id, name, craft_cost, craft_duration
FROM item_groups
```

---

## 🧪 TEST NGAY

1. **Backend tự động reload**
2. **Refresh craft shop page**: http://localhost:3001/player/craft-shop
3. **Kết quả mong đợi:**
   - ✅ Load được 5 item groups
   - ✅ Hiển thị: Nón Huế, Gốm Bát Tràng, Tranh Kiếng Nam Bộ, Áo Dài, Lụa Hà Đông
   - ✅ Mỗi group có Cost và Duration

---

**Craft shop bây giờ sẽ hoạt động!** 🚀

