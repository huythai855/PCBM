# 🔧 Giải pháp: Truy cập qua Domain với Minikube

**Vấn đề:** Không thể truy cập `pcbm.local`, phải dùng port-forward.

**Nguyên nhân:** Minikube ingress controller là **NodePort**, không tự động expose ra ngoài như LoadBalancer.

---

## ✅ 3 Giải pháp

### Option 1: minikube tunnel (Recommended) ⭐

**Cách dùng:**
```bash
# Mở terminal mới, chạy:
minikube tunnel

# Giữ terminal đó mở, sau đó truy cập:
http://pcbm.local
https://pcbm.local
```

**Ưu điểm:**
- ✅ Cho phép truy cập qua domain như bình thường
- ✅ Không cần port number
- ✅ Hoạt động với HTTPS

**Nhược điểm:**
- ⚠️ Phải giữ terminal `minikube tunnel` chạy liên tục

**Lưu ý:** Terminal `minikube tunnel` phải chạy liên tục. Nếu đóng, sẽ không truy cập được.

---

### Option 2: NodePort (Hiện tại)

**Ingress controller đang expose qua NodePort:**
- HTTP: Port **30769**
- HTTPS: Port **30949**

**Truy cập:**
```bash
MINIKUBE_IP=$(minikube ip)  # 192.168.49.2

# HTTP
http://$MINIKUBE_IP:30769
# Hoặc với Host header:
curl -H "Host: pcbm.local" http://$MINIKUBE_IP:30769

# HTTPS
https://$MINIKUBE_IP:30949
curl -k -H "Host: pcbm.local" https://$MINIKUBE_IP:30949
```

**Hoặc thêm vào /etc/hosts:**
```bash
echo "192.168.49.2:30769  pcbm.local" | sudo tee -a /etc/hosts
# Sau đó: http://pcbm.local:30769
```

**Ưu điểm:**
- ✅ Không cần tunnel
- ✅ Hoạt động ngay

**Nhược điểm:**
- ⚠️ Phải dùng port number (30769, 30949)
- ⚠️ Không giống production

---

### Option 3: Port-forward (Tạm thời)

**Cách dùng:**
```bash
# Port-forward ingress controller
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Giữ terminal đó mở, sau đó:
http://pcbm.local
https://pcbm.local
```

**Ưu điểm:**
- ✅ Cho phép dùng domain
- ✅ Không cần port number

**Nhược điểm:**
- ⚠️ Phải giữ terminal chạy
- ⚠️ Chỉ forward 1 service

---

## 🚀 Quick Start

### Cách nhanh nhất: minikube tunnel

```bash
# Terminal 1: Chạy tunnel
minikube tunnel

# Terminal 2: Test
curl http://pcbm.local
# Hoặc mở browser: http://pcbm.local
```

### Hoặc dùng NodePort ngay:

```bash
# Truy cập trực tiếp
curl -H "Host: pcbm.local" http://192.168.49.2:30769

# Hoặc mở browser:
# http://192.168.49.2:30769
# (với Host header: pcbm.local)
```

---

## 📝 Tại sao không hoạt động?

1. **Minikube không có LoadBalancer thật:**
   - Cloud providers (AWS, GCP) có LoadBalancer tự động
   - Minikube local không có
   - Ingress controller là NodePort (port 30769, 30949)

2. **192.168.49.2 là IP của minikube VM:**
   - Nhưng ingress controller chưa expose ra ngoài
   - Cần `minikube tunnel` để route traffic

3. **minikube tunnel làm gì:**
   - Tạo route từ host → minikube VM
   - Cho ingress có LoadBalancer IP
   - Cho phép truy cập qua domain

---

## ✅ Recommended Solution

**Cho local development:**

1. **Mở terminal mới:**
```bash
minikube tunnel
```

2. **Giữ terminal đó mở**, truy cập:
```bash
http://pcbm.local
https://pcbm.local
```

3. **Nếu cần chạy background:**
```bash
nohup minikube tunnel > /tmp/minikube-tunnel.log 2>&1 &
```

4. **Stop tunnel:**
```bash
pkill -f "minikube tunnel"
```

---

## 🎯 Kết luận

**Vấn đề:** Minikube ingress không tự expose (behavior bình thường).

**Giải pháp:**
- ✅ **minikube tunnel** (tốt nhất - cho phép dùng domain)
- ✅ **NodePort** (truy cập qua IP:port - hiện tại đang dùng)
- ✅ **Port-forward** (tạm thời)

**Không phải do Docker!** Đây là behavior của Minikube. `minikube tunnel` là giải pháp chính thức.

**Hiện tại bạn có thể:**
- Dùng port-forward (như đang làm)
- Hoặc chạy `minikube tunnel` để dùng domain
- Hoặc dùng NodePort: `http://192.168.49.2:30769`

---

## 📚 Files

- `k8s/ssl/start-ingress-access.sh` - Script để start access
- `k8s/ssl/QUICK_FIX_INGRESS.md` - Quick fix guide
- `k8s/ssl/MINIKUBE_INGRESS_SETUP.md` - Detailed setup
