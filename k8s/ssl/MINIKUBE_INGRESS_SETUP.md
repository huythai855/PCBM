# Minikube Ingress Setup - Truy cập qua Domain

**Vấn đề:** Minikube ingress không tự động expose ra ngoài, phải dùng port-forward.

**Giải pháp:** Dùng `minikube tunnel` để expose ingress với LoadBalancer IP.

---

## 🔍 Vấn đề

Với Minikube, Ingress Controller không tự động có LoadBalancer IP. Kết quả:
- Ingress có ADDRESS nhưng không thể truy cập từ host
- Phải dùng `kubectl port-forward` để access

---

## ✅ Giải pháp: minikube tunnel

### Cách 1: minikube tunnel (Recommended) ⭐

**Tác dụng:** Tạo LoadBalancer IP cho ingress, cho phép truy cập qua domain.

**Cách dùng:**

1. **Chạy minikube tunnel (trong terminal riêng):**
```bash
minikube tunnel
```

**Lưu ý:** Terminal này phải chạy liên tục. Để chạy background:
```bash
minikube tunnel &
```

2. **Kiểm tra ingress có LoadBalancer IP:**
```bash
kubectl get ingress -n phochobamien
# ADDRESS sẽ có IP (ví dụ: 127.0.0.1 hoặc 192.168.49.2)
```

3. **Thêm vào /etc/hosts:**
```bash
# Lấy IP từ minikube
MINIKUBE_IP=$(minikube ip)

# Thêm vào /etc/hosts
echo "$MINIKUBE_IP  pcbm.local" | sudo tee -a /etc/hosts
echo "$MINIKUBE_IP  keycloak.pcbm.local" | sudo tee -a /etc/hosts
```

4. **Truy cập:**
```bash
# HTTP
http://pcbm.local
http://keycloak.pcbm.local

# HTTPS (sau khi setup SSL)
https://pcbm.local
https://keycloak.pcbm.local
```

---

### Cách 2: Port-forward (Hiện tại đang dùng)

**Ưu điểm:**
- ✅ Không cần setup gì thêm
- ✅ Hoạt động ngay

**Nhược điểm:**
- ⚠️ Phải chạy port-forward cho mỗi service
- ⚠️ Không thể dùng domain, phải dùng localhost:port

**Cách dùng:**
```bash
# Backend
kubectl port-forward svc/backend -n phochobamien 8000:8000

# Frontend
kubectl port-forward svc/frontend -n phochobamien 3000:80

# Keycloak
kubectl port-forward svc/keycloak -n phochobamien 8080:8080
```

---

### Cách 3: NodePort Service

**Cách dùng:**

1. **Tạo NodePort service:**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: ingress-nginx-nodeport
  namespace: ingress-nginx
spec:
  type: NodePort
  ports:
  - port: 80
    targetPort: 80
    nodePort: 30080
  - port: 443
    targetPort: 443
    nodePort: 30443
  selector:
    app.kubernetes.io/component: controller
```

2. **Truy cập:**
```bash
MINIKUBE_IP=$(minikube ip)
# http://$MINIKUBE_IP:30080
# https://$MINIKUBE_IP:30443
```

---

## 🚀 Quick Setup Script

Tạo script để setup tự động:

```bash
#!/bin/bash
# Setup minikube tunnel và /etc/hosts

echo "🔧 Setting up Minikube Ingress Access..."

# 1. Start minikube tunnel (background)
echo "Starting minikube tunnel..."
minikube tunnel > /tmp/minikube-tunnel.log 2>&1 &
TUNNEL_PID=$!
echo "Tunnel PID: $TUNNEL_PID"
echo "Logs: /tmp/minikube-tunnel.log"

# 2. Wait for tunnel
sleep 5

# 3. Get minikube IP
MINIKUBE_IP=$(minikube ip)
echo "Minikube IP: $MINIKUBE_IP"

# 4. Update /etc/hosts
echo ""
echo "Updating /etc/hosts..."
sudo sed -i.bak '/pcbm.local/d' /etc/hosts
sudo sed -i.bak '/keycloak.pcbm.local/d' /etc/hosts
echo "$MINIKUBE_IP  pcbm.local" | sudo tee -a /etc/hosts
echo "$MINIKUBE_IP  keycloak.pcbm.local" | sudo tee -a /etc/hosts

echo ""
echo "✅ Setup complete!"
echo ""
echo "Access:"
echo "  http://pcbm.local"
echo "  http://keycloak.pcbm.local"
echo ""
echo "To stop tunnel: kill $TUNNEL_PID"
```

---

## 📝 Troubleshooting

### Ingress không có ADDRESS

```bash
# Check ingress controller
kubectl get pods -n ingress-nginx

# Check ingress
kubectl describe ingress pcbm-ingress -n phochobamien

# Restart minikube tunnel
pkill -f "minikube tunnel"
minikube tunnel &
```

### Không thể truy cập qua domain

```bash
# Check /etc/hosts
cat /etc/hosts | grep pcbm

# Check DNS
nslookup pcbm.local

# Test với curl
curl -H "Host: pcbm.local" http://$(minikube ip)
```

### minikube tunnel bị lỗi

```bash
# Check tunnel logs
cat /tmp/minikube-tunnel.log

# Restart tunnel
pkill -f "minikube tunnel"
minikube tunnel &
```

---

## ✅ Recommended Setup

**Cho local development:**

1. **Dùng minikube tunnel:**
```bash
# Terminal 1: Keep running
minikube tunnel

# Terminal 2: Setup /etc/hosts
MINIKUBE_IP=$(minikube ip)
echo "$MINIKUBE_IP  pcbm.local" | sudo tee -a /etc/hosts
echo "$MINIKUBE_IP  keycloak.pcbm.local" | sudo tee -a /etc/hosts
```

2. **Truy cập:**
```bash
# HTTP
http://pcbm.local
http://keycloak.pcbm.local

# HTTPS (sau khi setup SSL)
https://pcbm.local
https://keycloak.pcbm.local
```

---

## 🎯 Kết luận

**Vấn đề:** Minikube ingress không tự expose, phải dùng port-forward.

**Giải pháp:** 
- ✅ Dùng `minikube tunnel` để có LoadBalancer IP
- ✅ Thêm domain vào /etc/hosts
- ✅ Truy cập qua domain (HTTP/HTTPS)

**Không phải do Docker!** Đây là behavior bình thường của Minikube. `minikube tunnel` sẽ giải quyết vấn đề này.
