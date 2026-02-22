# 🔧 Troubleshooting: Ingress không truy cập được

**Vấn đề:** `minikube tunnel` đã chạy nhưng vẫn không vào được `http://pcbm.local`

---

## 🔍 Nguyên nhân

1. **minikube tunnel không hoạt động đúng:**
   - Service đã patch thành LoadBalancer nhưng EXTERNAL-IP vẫn `<pending>`
   - Tunnel không route traffic từ host → minikube VM

2. **Minikube trên Docker:**
   - Docker driver có thể có vấn đề với network routing
   - 192.168.49.2 là IP của minikube VM, nhưng không route được từ host

---

## ✅ Giải pháp

### Giải pháp 1: Port-forward Ingress Controller (Đơn giản nhất) ⭐

**Cách này chắc chắn hoạt động:**

```bash
# Terminal 1: Port-forward ingress controller
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Giữ terminal đó mở, sau đó truy cập:
# http://pcbm.local
# https://pcbm.local
```

**Ưu điểm:**
- ✅ Chắc chắn hoạt động
- ✅ Không cần minikube tunnel
- ✅ Hoạt động với domain

**Nhược điểm:**
- ⚠️ Phải giữ terminal chạy

---

### Giải pháp 2: Dùng NodePort trực tiếp

**Truy cập qua NodePort:**

```bash
# Get NodePort
HTTP_PORT=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.spec.ports[0].nodePort}')
HTTPS_PORT=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.spec.ports[1].nodePort}')
MINIKUBE_IP=$(minikube ip)

# Access
echo "HTTP:  http://$MINIKUBE_IP:$HTTP_PORT"
echo "HTTPS: https://$MINIKUBE_IP:$HTTPS_PORT"
```

**Hoặc với Host header:**
```bash
curl -H "Host: pcbm.local" http://$MINIKUBE_IP:$HTTP_PORT
```

---

### Giải pháp 3: Fix minikube tunnel

**Nếu muốn dùng minikube tunnel:**

1. **Stop tunnel hiện tại (nếu có):**
```bash
pkill -f "minikube tunnel"
```

2. **Patch service thành LoadBalancer:**
```bash
kubectl patch svc ingress-nginx-controller -n ingress-nginx -p '{"spec":{"type":"LoadBalancer"}}'
```

3. **Chạy tunnel với sudo (có thể cần):**
```bash
sudo minikube tunnel
```

4. **Hoặc chạy tunnel với quyền user:**
```bash
minikube tunnel
```

5. **Check LoadBalancer IP:**
```bash
kubectl get svc ingress-nginx-controller -n ingress-nginx
# EXTERNAL-IP phải có IP (không phải <pending>)
```

---

## 🚀 Quick Fix (Copy-paste)

### Option A: Port-forward (Recommended)

```bash
# Terminal 1
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Terminal 2 hoặc browser
# http://pcbm.local
# https://pcbm.local
```

### Option B: NodePort

```bash
# Get ports
HTTP_PORT=30769  # From kubectl get svc
HTTPS_PORT=30949

# Access
curl -H "Host: pcbm.local" http://192.168.49.2:$HTTP_PORT
```

---

## 🔍 Debug Steps

### 1. Check minikube tunnel
```bash
ps aux | grep "minikube tunnel"
# Nếu không có → tunnel không chạy
```

### 2. Check LoadBalancer IP
```bash
kubectl get svc ingress-nginx-controller -n ingress-nginx
# EXTERNAL-IP phải có IP, không phải <pending>
```

### 3. Check /etc/hosts
```bash
cat /etc/hosts | grep pcbm
# Phải có: 192.168.49.2  pcbm.local
```

### 4. Test DNS
```bash
nslookup pcbm.local
# Hoặc
getent hosts pcbm.local
```

### 5. Test connectivity
```bash
# Test với IP trực tiếp
curl -H "Host: pcbm.local" http://192.168.49.2:30769
```

---

## ✅ Recommended Solution

**Cho Minikube trên Docker:**

**Dùng port-forward cho ingress controller:**

```bash
# Terminal 1: Keep running
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Terminal 2: Access
# http://pcbm.local
# https://pcbm.local
```

**Hoặc tạo script:**

```bash
#!/bin/bash
# start-ingress.sh
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443
```

Chạy:
```bash
chmod +x start-ingress.sh
./start-ingress.sh
```

---

## 🎯 Kết luận

**Vấn đề:** minikube tunnel không hoạt động với Docker driver.

**Giải pháp tốt nhất:**
- ✅ **Port-forward ingress controller** (chắc chắn hoạt động)
- ✅ Hoặc dùng NodePort trực tiếp

**Không phải lỗi của bạn!** Minikube tunnel đôi khi không hoạt động tốt với Docker driver trên macOS.
