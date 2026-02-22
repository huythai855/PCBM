# 🚀 Complete Deployment Guide - Phố Chợ Ba Miền

**Last Updated:** 2026-01-25  
**Status:** ✅ **Ready for Production Deployment**

---

## 📋 Overview

Hướng dẫn đầy đủ để deploy Phố Chợ Ba Miền lên Kubernetes cluster (Minikube hoặc production).

---

## ✅ Prerequisites

### Required Tools
- ✅ Kubernetes cluster (Minikube, GKE, EKS, AKS, etc.)
- ✅ kubectl configured
- ✅ Helm 3.x installed
- ✅ Docker installed (for building images)

### Verify Prerequisites
```bash
kubectl version --client
helm version
docker --version
```

---

## 🚀 Quick Deployment

### Automated Deployment (Recommended)

```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
```

**Select option 1** for full stack deployment:
- Base application (PostgreSQL, Backend, Frontend)
- Keycloak authentication
- Monitoring stack (Prometheus, Grafana, Loki)
- Hardening & Optimization (Phase 5)

---

## 📝 Manual Deployment Steps

### Step 1: Build Docker Images

```bash
# For Minikube
eval $(minikube docker-env)

# For other clusters, build and push to registry
# docker build -t <registry>/phochobamien-backend:latest ./PhoChoBaMien
# docker build -t <registry>/phochobamien-frontend:latest ./PCBM-frontend
# docker push <registry>/phochobamien-backend:latest
# docker push <registry>/phochobamien-frontend:latest

# Build images
cd PhoChoBaMien
docker build -t phochobamien-backend:latest .

cd ../PCBM-frontend
docker build -t phochobamien-frontend:latest .
```

---

### Step 2: Deploy Base Application

```bash
cd k8s

# Create namespace
kubectl apply -f base/00-namespace.yaml

# Apply secrets (⚠️ Update with production values!)
kubectl apply -f base/01-secrets.yaml

# Apply configmaps
kubectl apply -f base/02-configmap.yaml

# Deploy PostgreSQL
kubectl apply -f base/03-postgres-pvc.yaml
kubectl apply -f base/04-postgres-statefulset.yaml
kubectl apply -f base/05-postgres-service.yaml

# Wait for PostgreSQL
kubectl wait --for=condition=ready pod -l app=postgres -n phochobamien --timeout=300s

# Deploy Backend
kubectl apply -f base/06-backend-deployment.yaml
kubectl apply -f base/07-backend-service.yaml

# Deploy Frontend
kubectl apply -f base/08-frontend-deployment.yaml
kubectl apply -f base/09-frontend-service.yaml

# Wait for pods
kubectl wait --for=condition=ready pod -l app=backend -n phochobamien --timeout=300s
kubectl wait --for=condition=ready pod -l app=frontend -n phochobamien --timeout=300s
```

---

### Step 3: Deploy Keycloak

```bash
# Deploy Keycloak
kubectl apply -f keycloak/03-keycloak-direct.yaml

# Wait for Keycloak
kubectl wait --for=condition=ready pod -l app=keycloak -n phochobamien --timeout=300s
```

**Access Keycloak:**
```bash
kubectl port-forward svc/keycloak -n phochobamien 8080:8080
# http://localhost:8080 (admin/admin123)
```

---

### Step 4: Deploy Monitoring Stack

```bash
# Create namespace
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -

# Add Helm repositories
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

# Install Prometheus + Grafana
helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring \
  -f monitoring/01-prometheus-values.yaml

# Install Loki
helm install loki grafana/loki-stack \
  -n monitoring \
  -f monitoring/02-loki-values.yaml

# Deploy Backend ServiceMonitor
kubectl apply -f monitoring/03-servicemonitor-backend.yaml

# Wait for monitoring stack
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=grafana -n monitoring --timeout=300s
```

**Access Grafana:**
```bash
kubectl port-forward -n monitoring svc/monitoring-grafana 3001:80
# http://localhost:3001 (admin/admin123)
```

---

### Step 5: Deploy Hardening & Optimization

```bash
cd k8s/hardening

# Option A: Use automated script
chmod +x deploy.sh
./deploy.sh

# Option B: Manual deployment
kubectl apply -f 02-rbac.yaml
kubectl apply -f 03-hpa.yaml
kubectl apply -f 04-pod-disruption-budget.yaml
kubectl apply -f 05-postgres-backup.yaml
kubectl apply -f 06-rate-limiting.yaml

# Update deployments with ServiceAccounts
kubectl patch deployment backend -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"backend-service-account"}}}}'
kubectl patch deployment frontend -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"frontend-service-account"}}}}'
kubectl patch statefulset postgres -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"postgres-service-account"}}}}'
kubectl patch statefulset keycloak -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"keycloak-service-account"}}}}'

# Network Policies (optional - requires CNI support)
kubectl apply -f 01-network-policies.yaml
```

---

### Step 6: Setup SSL/TLS (Optional)

#### Option A: Self-Signed (Local Development)

```bash
cd k8s/ssl
chmod +x generate-and-deploy.sh
./generate-and-deploy.sh
```

#### Option B: mkcert (Local - No Browser Warnings)

```bash
# Install mkcert
brew install mkcert
mkcert -install

# Generate certificates
cd k8s/ssl
mkcert -key-file certs/server-key.pem -cert-file certs/server-cert.pem \
  pcbm.local "*.pcbm.local" keycloak.pcbm.local localhost 127.0.0.1

# Create secrets
kubectl create secret tls pcbm-tls-secret \
  --cert=certs/server-cert.pem --key=certs/server-key.pem -n phochobamien

kubectl create secret tls keycloak-tls-secret \
  --cert=certs/server-cert.pem --key=certs/server-key.pem -n phochobamien

# Update ingress
kubectl patch ingress pcbm-ingress -n phochobamien --type merge -p '{
  "spec": {
    "tls": [{"hosts": ["pcbm.local"], "secretName": "pcbm-tls-secret"}]
  }
}'
```

#### Option C: cert-manager + Let's Encrypt (Production)

```bash
# Install cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Create ClusterIssuer
# (See k8s/ssl/README.md for details)

# Update ingress with cert-manager annotation
kubectl patch ingress pcbm-ingress -n phochobamien --type merge -p '{
  "metadata": {
    "annotations": {
      "cert-manager.io/cluster-issuer": "letsencrypt-prod"
    }
  }
}'
```

---

### Step 7: Access Application

#### Option A: Port-Forward (Recommended for Local)

```bash
# Frontend
kubectl port-forward svc/frontend -n phochobamien 3000:80

# Backend
kubectl port-forward svc/backend -n phochobamien 8000:8000

# Keycloak
kubectl port-forward svc/keycloak -n phochobamien 8080:8080

# Grafana
kubectl port-forward -n monitoring svc/monitoring-grafana 3001:80
```

**Access:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Backend Docs: http://localhost:8000/docs
- Keycloak: http://localhost:8080
- Grafana: http://localhost:3001

#### Option B: Ingress (Requires LoadBalancer or minikube tunnel)

```bash
# For Minikube: Port-forward ingress controller
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443

# Then access:
# http://pcbm.local
# https://pcbm.local
```

---

## 🔧 Configuration Updates for Production

### 1. Update Secrets

**File:** `k8s/base/01-secrets.yaml`

**⚠️ IMPORTANT:** Update these values for production:
- `POSTGRES_PASSWORD`: Strong password
- `SECRET_KEY`: Random JWT secret
- `KEYCLOAK_CLIENT_SECRET`: Strong client secret

```bash
# Generate secure secrets
openssl rand -base64 32  # For passwords
openssl rand -hex 32     # For JWT secrets
```

### 2. Update ConfigMaps

**File:** `k8s/base/02-configmap.yaml`

Update:
- `VITE_API_BASE_URL`: Production API URL
- `KEYCLOAK_SERVER_URL`: Production Keycloak URL

### 3. Update Image Pull Policy

For production, use image registry:

```yaml
# In deployments, change:
imagePullPolicy: Always
# And update image to:
image: <registry>/phochobamien-backend:latest
```

### 4. Update Resource Limits

Adjust based on production requirements:
- Backend: Increase memory/CPU if needed
- Frontend: Usually fine as is
- PostgreSQL: Increase for production load

---

## 📊 Verification

### Check All Pods Running

```bash
kubectl get pods -n phochobamien
kubectl get pods -n monitoring

# Should see:
# - backend: 2/2 Running
# - frontend: 2/2 Running
# - postgres: 1/1 Running
# - keycloak: 1/1 Running
# - prometheus: 2/2 Running
# - grafana: 3/3 Running
# - loki: 1/1 Running
```

### Check Services

```bash
kubectl get svc -n phochobamien
kubectl get svc -n monitoring
```

### Check Hardening Features

```bash
# RBAC
kubectl get serviceaccounts,roles,rolebindings -n phochobamien

# HPA
kubectl get hpa -n phochobamien

# PDB
kubectl get pdb -n phochobamien

# Network Policies
kubectl get networkpolicies -n phochobamien

# Backups
kubectl get cronjob -n phochobamien
```

---

## 🔐 Default Credentials

### Application
- **Admin**: admin@phochobamien.com / admin123
- **Player**: player1@phochobamien.com / password123

### Infrastructure
- **Grafana**: admin / admin123
- **Keycloak Admin**: admin / admin123

**⚠️ Change these in production!**

---

## 📁 Project Structure

```
PCBM/
├── k8s/
│   ├── base/              # Base application manifests
│   ├── keycloak/          # Keycloak configuration
│   ├── monitoring/        # Monitoring stack configs
│   ├── hardening/         # Phase 5: Security & Optimization
│   ├── ssl/               # SSL/TLS certificates
│   ├── deploy.sh          # Automated deployment script
│   └── README.md          # Kubernetes deployment guide
├── PhoChoBaMien/          # Backend (FastAPI)
├── PCBM-frontend/         # Frontend (React)
└── DEPLOYMENT_GUIDE_COMPLETE.md  # This file
```

---

## 🚨 Important Notes

### For Production Deployment

1. **Secrets Management:**
   - Use external secret management (HashiCorp Vault, AWS Secrets Manager)
   - Rotate secrets regularly
   - Never commit secrets to Git

2. **Image Registry:**
   - Push images to container registry
   - Use image tags (not `latest`)
   - Enable image scanning

3. **SSL Certificates:**
   - Use cert-manager with Let's Encrypt
   - Configure DNS properly
   - Enable HTTPS redirect

4. **Monitoring:**
   - Set up alerting rules
   - Configure notification channels
   - Set up log retention policies

5. **Backups:**
   - Configure external backup storage (S3, GCS)
   - Test backup restoration
   - Set up backup monitoring

---

## 📚 Documentation Files

- `DEPLOYMENT_CHECKLIST.md` - Step-by-step checklist
- `DEPLOYMENT_GUIDE_COMPLETE.md` - This file (complete guide)
- `K8S_QUICKSTART.md` - Quick start commands
- `MONITORING_GUIDE.md` - Monitoring setup and usage
- `implementation-plan.md` - Detailed implementation progress
- `REQUIREMENTS_COMPLIANCE_REPORT.md` - Requirements compliance
- `k8s/README.md` - Kubernetes deployment guide
- `k8s/hardening/README.md` - Hardening features guide
- `k8s/ssl/README.md` - SSL/TLS setup guide

---

## ✅ Deployment Complete Checklist

- [ ] All pods running
- [ ] Services accessible
- [ ] Keycloak configured
- [ ] Monitoring stack operational
- [ ] Hardening features deployed
- [ ] SSL/TLS configured (if needed)
- [ ] Backups scheduled
- [ ] Health checks passing
- [ ] Default credentials changed (production)

---

## 🎯 Quick Reference

### Access URLs (with port-forward)

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Backend Docs: http://localhost:8000/docs
- Keycloak: http://localhost:8080
- Grafana: http://localhost:3001

### Useful Commands

```bash
# Check status
kubectl get all -n phochobamien
kubectl get all -n monitoring

# View logs
kubectl logs -f deployment/backend -n phochobamien
kubectl logs -f deployment/frontend -n phochobamien

# Restart deployments
kubectl rollout restart deployment/backend -n phochobamien

# Check HPA
kubectl get hpa -n phochobamien

# Check backups
kubectl get cronjob,jobs -n phochobamien | grep backup
```

---

**✅ System is ready for deployment to any Kubernetes cluster!**
