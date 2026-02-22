# ✅ SSL/TLS Setup Complete

**Date:** 2026-01-25  
**Status:** ✅ **SSL Certificates Deployed**

---

## 🎉 Kết quả

SSL certificates đã được tạo và deploy thành công!

### ✅ Đã hoàn thành:

1. **Self-signed certificates generated**
   - CA certificate
   - Server certificate (cho pcbm.local, keycloak.pcbm.local)
   - Server private key

2. **Kubernetes TLS Secrets created**
   - `pcbm-tls-secret` - cho main ingress
   - `keycloak-tls-secret` - cho Keycloak ingress

3. **Ingress updated với TLS**
   - `pcbm-ingress` - HTTPS enabled
   - `keycloak` - HTTPS enabled
   - SSL redirect enabled

---

## 📊 Status

```bash
# TLS Secrets
kubectl get secret -n phochobamien | grep tls
# pcbm-tls-secret       ✅
# keycloak-tls-secret   ✅

# Ingress với TLS
kubectl get ingress -n phochobamien
# pcbm-ingress   80, 443  ✅
# keycloak       80, 443  ✅
```

---

## 🚀 Cách sử dụng

### 1. Setup /etc/hosts (nếu chưa có)

```bash
# Thêm vào /etc/hosts
192.168.49.2  pcbm.local
192.168.49.2  keycloak.pcbm.local
```

### 2. Access via HTTPS

```bash
# Main application
https://pcbm.local

# Keycloak
https://keycloak.pcbm.local
```

### 3. Browser Warning (Self-signed cert)

Browser sẽ hiện warning vì đây là self-signed certificate:
- Chrome/Safari: Click "Advanced" → "Proceed to pcbm.local (unsafe)"
- Firefox: Click "Advanced" → "Accept the Risk and Continue"

**Đây là bình thường với self-signed certs!**

---

## 📝 Options

### Option 1: Self-Signed (Đã setup) ✅

**Ưu điểm:**
- ✅ Không cần domain
- ✅ Setup nhanh
- ✅ Hoạt động ngay

**Nhược điểm:**
- ⚠️ Browser warning (phải click "Advanced")

**Status:** ✅ **Đã deploy**

---

### Option 2: mkcert (Recommended cho Local) ⭐

**Ưu điểm:**
- ✅ Browser tự động trust (không có warning)
- ✅ Không cần domain

**Cách setup:**

```bash
# 1. Cài mkcert
brew install mkcert
brew install nss  # for Firefox

# 2. Install local CA
mkcert -install

# 3. Generate certificates
cd k8s/ssl
mkcert -key-file certs/server-key.pem -cert-file certs/server-cert.pem \
  pcbm.local "*.pcbm.local" keycloak.pcbm.local localhost 127.0.0.1 192.168.49.2

# 4. Update secrets
kubectl create secret tls pcbm-tls-secret \
  --cert=certs/server-cert.pem \
  --key=certs/server-key.pem \
  -n phochobamien --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret tls keycloak-tls-secret \
  --cert=certs/server-cert.pem \
  --key=certs/server-key.pem \
  -n phochobamien --dry-run=client -o yaml | kubectl apply -f -
```

---

### Option 3: cert-manager + Let's Encrypt (Production)

**Cần:**
- Domain thật (ví dụ: pcbm.example.com)
- Public IP
- DNS records

**Cách setup:** Xem `k8s/ssl/README.md`

---

## 🔧 Files Created

```
k8s/ssl/
├── generate-self-signed-certs.sh    # Generate certificates
├── generate-and-deploy.sh           # All-in-one script
├── 01-tls-secret.yaml               # Secret template
├── 02-ingress-with-tls.yaml         # Ingress reference
├── README.md                        # Full documentation
└── certs/                           # Generated certificates
    ├── ca-cert.pem
    ├── server-cert.pem
    └── server-key.pem
```

---

## ✅ Verification

```bash
# Check secrets
kubectl get secret pcbm-tls-secret keycloak-tls-secret -n phochobamien

# Check ingress TLS
kubectl describe ingress pcbm-ingress -n phochobamien | grep TLS

# Test HTTPS
curl -k https://pcbm.local
# (flag -k để ignore self-signed cert warning)
```

---

## 🎯 Kết luận

**SSL đã được setup thành công!**

- ✅ Self-signed certificates generated
- ✅ TLS secrets created
- ✅ Ingress updated với HTTPS
- ✅ SSL redirect enabled

**Access:**
- https://pcbm.local
- https://keycloak.pcbm.local

**Note:** Browser sẽ hiện warning với self-signed cert (bình thường). Click "Advanced" → "Proceed" để tiếp tục.

**Để không có warning:** Dùng mkcert (xem Option 2 ở trên)

---

**Next:** Test HTTPS access và verify SSL working!
