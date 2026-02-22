# SSL/TLS Certificate Setup

Hướng dẫn setup SSL certificates cho local development và production.

---

## 🎯 Options

### Option 1: Self-Signed Certificate (Local - Không cần domain) ✅

**Ưu điểm:**
- ✅ Không cần domain
- ✅ Setup nhanh (5 phút)
- ✅ Hoạt động ngay với localhost

**Nhược điểm:**
- ⚠️ Browser sẽ hiện warning (phải click "Advanced" → "Proceed")
- ⚠️ Không phù hợp production

**Cách dùng:**
```bash
cd k8s/ssl
chmod +x generate-and-deploy.sh
./generate-and-deploy.sh
```

---

### Option 2: mkcert (Local - Browser tự trust) ⭐ Recommended cho Local

**Ưu điểm:**
- ✅ Browser tự động trust (không có warning)
- ✅ Không cần domain
- ✅ Setup đơn giản

**Nhược điểm:**
- ⚠️ Cần cài mkcert
- ⚠️ Chỉ hoạt động trên máy local

**Cách dùng:**

1. **Cài mkcert:**
```bash
# macOS
brew install mkcert
brew install nss  # for Firefox

# Linux
# See: https://github.com/FiloSottile/mkcert
```

2. **Setup local CA:**
```bash
mkcert -install
```

3. **Generate certificates:**
```bash
cd k8s/ssl
mkcert -key-file certs/server-key.pem -cert-file certs/server-cert.pem \
  pcbm.local "*.pcbm.local" keycloak.pcbm.local localhost 127.0.0.1 192.168.49.2
```

4. **Deploy to Kubernetes:**
```bash
# Encode and create secret
CERT_B64=$(cat certs/server-cert.pem | base64 | tr -d '\n')
KEY_B64=$(cat certs/server-key.pem | base64 | tr -d '\n')

kubectl create secret tls pcbm-tls-secret \
  --cert=certs/server-cert.pem \
  --key=certs/server-key.pem \
  -n phochobamien --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret tls keycloak-tls-secret \
  --cert=certs/server-cert.pem \
  --key=certs/server-key.pem \
  -n phochobamien --dry-run=client -o yaml | kubectl apply -f -

# Update ingress
kubectl patch ingress pcbm-ingress -n phochobamien --type merge -p '{
  "metadata": {
    "annotations": {
      "nginx.ingress.kubernetes.io/ssl-redirect": "true"
    }
  },
  "spec": {
    "tls": [{
      "hosts": ["pcbm.local"],
      "secretName": "pcbm-tls-secret"
    }]
  }
}'
```

---

### Option 3: cert-manager + Let's Encrypt (Production - Cần domain thật)

**Ưu điểm:**
- ✅ Certificate thật, browser trust hoàn toàn
- ✅ Tự động renew
- ✅ Phù hợp production

**Nhược điểm:**
- ⚠️ Cần domain thật (ví dụ: pcbm.example.com)
- ⚠️ Cần public IP và DNS setup
- ⚠️ Setup phức tạp hơn

**Cách dùng:**

1. **Cài cert-manager:**
```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
```

2. **Tạo ClusterIssuer:**
```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: your-email@example.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
```

3. **Update Ingress với cert-manager annotation:**
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
  - hosts:
    - pcbm.example.com
    secretName: pcbm-tls-secret
```

---

## 🚀 Quick Start (Self-Signed - Local)

```bash
# 1. Generate và deploy
cd k8s/ssl
chmod +x generate-and-deploy.sh
./generate-and-deploy.sh

# 2. Verify
kubectl get secret pcbm-tls-secret -n phochobamien
kubectl get ingress pcbm-ingress -n phochobamien

# 3. Access
# Add to /etc/hosts:
# 192.168.49.2  pcbm.local
# 192.168.49.2  keycloak.pcbm.local

# 4. Open browser
# https://pcbm.local
# (Click "Advanced" → "Proceed" for self-signed cert)
```

---

## 📝 Files

- `generate-self-signed-certs.sh` - Generate self-signed certificates
- `generate-and-deploy.sh` - Generate + Deploy to K8s (all-in-one)
- `01-tls-secret.yaml` - TLS Secret template
- `02-ingress-with-tls.yaml` - Ingress with TLS reference

---

## ⚠️ Notes

1. **Self-signed certs:** Browser sẽ hiện warning, phải click "Advanced" → "Proceed"
2. **mkcert:** Tốt nhất cho local development (không có warning)
3. **Let's Encrypt:** Chỉ dùng khi có domain thật và public IP
4. **Minikube:** Cần `minikube tunnel` để expose ingress với public IP

---

## 🔧 Troubleshooting

### Certificate not working
```bash
# Check secret exists
kubectl get secret pcbm-tls-secret -n phochobamien

# Check ingress TLS config
kubectl describe ingress pcbm-ingress -n phochobamien

# Check nginx ingress logs
kubectl logs -n ingress-nginx -l app.kubernetes.io/component=controller
```

### Browser shows "Not Secure"
- Self-signed cert: Normal, click "Advanced" → "Proceed"
- mkcert: Make sure mkcert CA is installed (`mkcert -install`)
- Let's Encrypt: Check DNS và public IP

---

**Recommendation:** Dùng **mkcert** cho local development (không có warning, setup đơn giản)
