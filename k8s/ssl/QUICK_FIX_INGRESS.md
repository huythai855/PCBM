# 🔧 Quick Fix: Truy cập qua Domain với Minikube

**Vấn đề:** Không thể truy cập `pcbm.local`, phải dùng port-forward.

**Nguyên nhân:** Ingress controller là NodePort, không có LoadBalancer IP thật.

---

## ✅ Giải pháp đơn giản nhất

### Cách 1: minikube tunnel (Recommended) ⭐

**Mở terminal mới và chạy:**
```bash
minikube tunnel
```

**Giữ terminal đó mở**, sau đó truy cập:
- http://pcbm.local
- https://pcbm.local
- http://keycloak.pcbm.local

**Lưu ý:** Terminal `minikube tunnel` phải chạy liên tục!

---

### Cách 2: Dùng NodePort trực tiếp (Không cần tunnel)

Ingress controller đang là NodePort với ports:
- HTTP: 30769
- HTTPS: 30949

**Truy cập:**
```bash
MINIKUBE_IP=$(minikube ip)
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
MINIKUBE_IP=$(minikube ip)
echo "$MINIKUBE_IP:30769  pcbm.local" | sudo tee -a /etc/hosts
# Sau đó: http://pcbm.local:30769
```

---

### Cách 3: Port-forward Ingress Controller

```bash
# Port-forward ingress controller
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Sau đó truy cập:
# http://pcbm.local
# https://pcbm.local
```

---

## 🚀 Setup nhanh (Copy-paste)

### Option A: minikube tunnel

```bash
# Terminal 1: Chạy tunnel
minikube tunnel

# Terminal 2: Test
curl http://pcbm.local
```

### Option B: NodePort

```bash
# Get NodePort
HTTP_PORT=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.spec.ports[0].nodePort}')
HTTPS_PORT=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.spec.ports[1].nodePort}')
MINIKUBE_IP=$(minikube ip)

echo "Access via:"
echo "  HTTP:  http://$MINIKUBE_IP:$HTTP_PORT"
echo "  HTTPS: https://$MINIKUBE_IP:$HTTPS_PORT"
echo ""
echo "Or with Host header:"
echo "  curl -H 'Host: pcbm.local' http://$MINIKUBE_IP:$HTTP_PORT"
```

### Option C: Port-forward

```bash
# Port-forward
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Access
# http://pcbm.local
# https://pcbm.local
```

---

## 📝 Tại sao không hoạt động?

1. **Minikube không có LoadBalancer thật:**
   - Cloud có LoadBalancer tự động
   - Minikube local không có
   - Ingress controller là NodePort, không expose tự động

2. **minikube tunnel làm gì:**
   - Tạo route từ host → minikube VM
   - Cho ingress có LoadBalancer IP
   - Cho phép truy cập qua domain

3. **Tại sao curl không connect:**
   - 192.168.49.2 là IP của minikube VM
   - Nhưng ingress controller chưa expose ra ngoài
   - Cần tunnel hoặc port-forward

---

## ✅ Recommended: minikube tunnel

**Cách tốt nhất:**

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

**Vấn đề:** Minikube ingress không tự expose (bình thường).

**Giải pháp:**
- ✅ **minikube tunnel** (tốt nhất - cho phép dùng domain)
- ✅ **NodePort** (truy cập qua IP:port)
- ✅ **Port-forward** (tạm thời)

**Không phải do Docker!** Đây là behavior của Minikube.
