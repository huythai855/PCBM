# 🚀 Quick Access Guide - Port Forward

**Cách đơn giản nhất để truy cập ứng dụng!**

---

## ✅ Port Forward Commands (Đang chạy)

Tôi đã start 3 port-forwards cho bạn:

### 1. Frontend (React App)
```bash
kubectl port-forward svc/frontend -n phochobamien 3000:80
```
**Truy cập:** http://localhost:3000

### 2. Backend API (FastAPI)
```bash
kubectl port-forward svc/backend -n phochobamien 8000:8000
```
**Truy cập:** 
- API: http://localhost:8000
- Docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

### 3. Keycloak (Admin)
```bash
kubectl port-forward svc/keycloak -n phochobamien 8080:8080
```
**Truy cập:** http://localhost:8080

---

## 🎯 CÁCH SỬ DỤNG

### Bước 1: Mở Browser

Mở 3 tab trong browser:

1. **Tab 1:** http://localhost:3000 (Frontend - Ứng dụng chính)
2. **Tab 2:** http://localhost:8000/docs (Backend API Docs)
3. **Tab 3:** http://localhost:8080 (Keycloak Admin)

### Bước 2: Đăng nhập

**Admin Account:**
```
Email: admin@phochobamien.com
Password: admin123
```

**Player Account:**
```
Email: player1@phochobamien.com
Password: player123
```

**Keycloak Admin:**
```
Username: admin
Password: admin123
```

---

## 🔧 Nếu Port-Forward Bị Dừng

Chạy lại từng cái một trong terminal riêng:

```bash
# Terminal 1 - Frontend
kubectl port-forward svc/frontend -n phochobamien 3000:80

# Terminal 2 - Backend
kubectl port-forward svc/backend -n phochobamien 8000:8000

# Terminal 3 - Keycloak (optional)
kubectl port-forward svc/keycloak -n phochobamien 8080:8080
```

---

## 🧪 Test Nhanh

### Test Backend
```bash
curl http://localhost:8000/health
```
Expected: `{"status":"healthy"}`

### Test Frontend
```bash
curl -I http://localhost:3000
```
Expected: `HTTP 200 OK`

---

## 💡 LƯU Ý

1. **Giữ terminals mở** - Không close các terminal đang chạy port-forward
2. **Ctrl+C để dừng** - Nhấn Ctrl+C trong terminal để stop port-forward
3. **Reconnect tự động** - Kubernetes sẽ tự reconnect nếu pod restart

---

## 📊 Script Tiện Lợi

Tạo file `start-portforward.sh`:

```bash
#!/bin/bash

echo "Starting port-forwards..."
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:8000"  
echo "Keycloak: http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop all"

kubectl port-forward svc/frontend -n phochobamien 3000:80 &
PID1=$!

kubectl port-forward svc/backend -n phochobamien 8000:8000 &
PID2=$!

kubectl port-forward svc/keycloak -n phochobamien 8080:8080 &
PID3=$!

trap "kill $PID1 $PID2 $PID3" EXIT

wait
```

Chạy:
```bash
chmod +x start-portforward.sh
./start-portforward.sh
```

---

## 🎉 BẠN ĐÃ SẴN SÀNG!

Mở browser và truy cập:
👉 **http://localhost:3000**

Đăng nhập với:
- Email: `admin@phochobamien.com`
- Password: `admin123`

---

**Happy Testing! 🚀**
