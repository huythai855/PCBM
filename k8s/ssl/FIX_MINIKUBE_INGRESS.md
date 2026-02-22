# 🔧 Fix Minikube Ingress - Truy cập qua Domain

**Vấn đề:** Không thể truy cập qua `pcbm.local`, phải dùng port-forward.

**Nguyên nhân:** Minikube ingress không tự động expose ra ngoài, cần `minikube tunnel`.

---

## ✅ Giải pháp nhanh

### Option 1: minikube tunnel (Recommended)

**Chạy trong terminal riêng (giữ terminal này mở):**
```bash
minikube tunnel
```

**Sau đó truy cập:**
```bash
# HTTP
http://pcbm.local
http://keycloak.pcbm.local

# HTTPS
https://pcbm.local
https://keycloak.pcbm.local
```

**Lưu ý:** Terminal `minikube tunnel` phải chạy liên tục. Nếu đóng, sẽ không truy cập được qua domain.

---

### Option 2: Port-forward Ingress Controller (Tạm thời)

Nếu `minikube tunnel` không hoạt động, có thể port-forward trực tiếp ingress controller:

```bash
# Port-forward ingress controller
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Sau đó truy cập:
# http://pcbm.local
# https://pcbm.local
```

---

### Option 3: Expose Ingress Controller Service

Tạo NodePort service cho ingress controller:

```bash
# Patch ingress controller service to NodePort
kubectl patch svc ingress-nginx-controller -n ingress-nginx -p '{"spec":{"type":"NodePort"}}'

# Get NodePort
kubectl get svc ingress-nginx-controller -n ingress-nginx

# Access via NodePort
MINIKUBE_IP=$(minikube ip)
# http://$MINIKUBE_IP:<NODEPORT>
```

---

## 🔍 Kiểm tra hiện tại

```bash
# 1. Check ingress status
kubectl get ingress -n phochobamien

# 2. Check /etc/hosts
cat /etc/hosts | grep pcbm

# 3. Test với curl
curl -H "Host: pcbm.local" http://192.168.49.2

# 4. Check ingress controller
kubectl get pods -n ingress-nginx
```

---

## 🚀 Setup Script (Đơn giản)

Tạo file `start-ingress.sh`:

```bash
#!/bin/bash
# Start minikube tunnel for ingress access

echo "Starting minikube tunnel..."
echo "Keep this terminal open!"
echo ""
echo "Access URLs:"
echo "  http://pcbm.local"
echo "  https://pcbm.local"
echo "  http://keycloak.pcbm.local"
echo ""
echo "Press Ctrl+C to stop"
echo ""

minikube tunnel
```

Chạy:
```bash
chmod +x start-ingress.sh
./start-ingress.sh
```

---

## 📝 Giải thích

**Tại sao phải dùng minikube tunnel?**

1. **Minikube không có LoadBalancer thật:**
   - Cloud providers (AWS, GCP) có LoadBalancer service tự động
   - Minikube local không có, nên ingress không tự expose

2. **minikube tunnel làm gì:**
   - Tạo route từ host → minikube VM
   - Cho phép ingress có LoadBalancer IP
   - Cho phép truy cập qua domain

3. **Tại sao port-forward không đủ:**
   - Port-forward chỉ forward 1 service cụ thể
   - Ingress cần access từ bên ngoài để route đến nhiều services
   - minikube tunnel expose toàn bộ ingress

---

## ✅ Quick Fix

**Cách nhanh nhất:**

1. **Mở terminal mới, chạy:**
```bash
minikube tunnel
```

2. **Giữ terminal đó mở, truy cập:**
```bash
http://pcbm.local
https://pcbm.local
```

3. **Nếu vẫn không được, check:**
```bash
# Check /etc/hosts
cat /etc/hosts | grep pcbm
# Should have: 192.168.49.2  pcbm.local

# Test
curl -H "Host: pcbm.local" http://192.168.49.2
```

---

## 🎯 Kết luận

**Vấn đề:** Minikube ingress không tự expose (bình thường với Minikube).

**Giải pháp:** 
- ✅ Chạy `minikube tunnel` trong terminal riêng
- ✅ Giữ terminal đó mở
- ✅ Truy cập qua domain như bình thường

**Không phải do Docker!** Đây là behavior của Minikube. `minikube tunnel` là giải pháp chính thức.
