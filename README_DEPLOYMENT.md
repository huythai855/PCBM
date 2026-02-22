# 🚀 PHỐ CHỢ BA MIỀN - DEPLOYMENT GUIDE

**Last Updated:** 2026-01-25  
**Status:** ✅ Production Ready

---

## 📋 QUICK START

### Automated Deployment (Recommended)
```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
# Select option 1 for full stack
```

### Manual Deployment
Follow the step-by-step guide in **DEPLOYMENT_CHECKLIST.md**

---

## 🎯 WHAT'S INCLUDED

### Core Application
- ✅ **PostgreSQL** - Database with persistent storage (10Gi)
- ✅ **Backend API** (FastAPI) - 2 replicas with Prometheus metrics
- ✅ **Frontend** (React) - 2 replicas with Nginx
- ✅ **Keycloak** - SSO authentication and authorization

### Monitoring & Logging
- ✅ **Prometheus** - Metrics collection
- ✅ **Grafana** - Visualization dashboards
- ✅ **Loki + Promtail** - Centralized logging
- ✅ **Backend Instrumentation** - FastAPI metrics endpoint

---

## 📦 PREREQUISITES

- Minikube installed and running
- kubectl configured
- Helm 3.x installed
- Docker installed

### Verify
```bash
minikube status
kubectl version --client
helm version
docker --version
```

---

## 🔧 DEPLOYMENT STEPS

### 1. Build Docker Images
```bash
eval $(minikube docker-env)
cd PhoChoBaMien && docker build -t pcbm-backend:latest .
cd ../PCBM-frontend && docker build -t pcbm-frontend:latest .
```

### 2. Deploy Base Application
```bash
kubectl apply -f k8s/base/
kubectl wait --for=condition=ready pod -l app=postgres -n phochobamien --timeout=300s
kubectl wait --for=condition=ready pod -l app=backend -n phochobamien --timeout=300s
kubectl wait --for=condition=ready pod -l app=frontend -n phochobamien --timeout=300s
```

### 3. Deploy Keycloak
```bash
kubectl apply -f k8s/keycloak/03-keycloak-direct.yaml
kubectl wait --for=condition=ready pod -l app=keycloak -n phochobamien --timeout=300s
```

### 4. Deploy Monitoring Stack
```bash
# Create namespace
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -

# Add Helm repos
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts --insecure-skip-tls-verify
helm repo add grafana https://grafana.github.io/helm-charts --insecure-skip-tls-verify
helm repo update

# Install Prometheus + Grafana
helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring \
  --set prometheus.prometheusSpec.serviceMonitorSelectorNilUsesHelmValues=false \
  --set grafana.adminPassword=admin123 \
  --set prometheus.prometheusSpec.retention=7d \
  --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.resources.requests.storage=10Gi

# Install Loki
helm install loki grafana/loki-stack \
  -n monitoring \
  --set promtail.enabled=true \
  --set loki.persistence.enabled=true \
  --set loki.persistence.size=10Gi \
  --set grafana.enabled=false

# Deploy ServiceMonitor
kubectl apply -f k8s/monitoring/01-backend-servicemonitor.yaml

# Add Loki datasource
cd k8s/monitoring
chmod +x setup-loki-datasource.sh
./setup-loki-datasource.sh
```

### 5. Setup Port-Forwarding
```bash
# Terminal 1: Frontend
kubectl port-forward svc/frontend -n phochobamien 3000:80

# Terminal 2: Backend
kubectl port-forward svc/backend -n phochobamien 8000:8000

# Terminal 3: Keycloak
kubectl port-forward svc/keycloak -n phochobamien 8080:8080

# Terminal 4: Grafana
kubectl port-forward -n monitoring svc/monitoring-grafana 3001:80
```

---

## 🌐 ACCESS URLS

| Service | URL | Credentials |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | - |
| **Backend API** | http://localhost:8000 | - |
| **API Docs** | http://localhost:8000/docs | - |
| **Keycloak** | http://localhost:8080 | admin/admin123 |
| **Grafana** | http://localhost:3001 | admin/admin123 |

---

## 👤 TEST ACCOUNTS

### Admin
- Email: `admin@phochobamien.com`
- Password: `admin123`

### Player
- Email: `player1@phochobamien.com`
- Password: `password123`

---

## ✅ VERIFICATION

### Check Pods
```bash
kubectl get pods -n phochobamien
kubectl get pods -n monitoring
```

All pods should be in `Running` state.

### Test Backend
```bash
curl http://localhost:8000/health
curl http://localhost:8000/metrics | head -20
```

### Test Frontend
```bash
curl http://localhost:3000
```

### Test Keycloak
- Open: http://localhost:8080
- Login: admin/admin123
- Verify realm "phochobamien" exists

### Test Grafana
- Open: http://localhost:3001
- Login: admin/admin123
- Verify Prometheus and Loki datasources exist

---

## 📁 PROJECT STRUCTURE

```
PCBM/
├── PhoChoBaMien/              # Backend (FastAPI)
│   ├── app/
│   │   ├── main.py            # ✅ Prometheus instrumentation
│   │   ├── auth.py            # ✅ Keycloak integration
│   │   └── routers/           # API endpoints
│   ├── requirements.txt        # ✅ All dependencies
│   └── Dockerfile
│
├── PCBM-frontend/             # Frontend (React)
│   ├── src/
│   ├── Dockerfile
│   └── nginx.conf
│
├── k8s/                       # Kubernetes manifests
│   ├── base/                  # Core application
│   ├── keycloak/              # Keycloak deployment
│   └── monitoring/            # Monitoring stack
│       ├── 01-backend-servicemonitor.yaml
│       └── setup-loki-datasource.sh  # ✅ Auto-add Loki
│
├── DEPLOYMENT_CHECKLIST.md    # ✅ Step-by-step checklist
├── MONITORING_GUIDE.md        # ✅ Monitoring usage guide
├── DEPLOYMENT_COMPLETE.md     # ✅ Full deployment summary
└── README_DEPLOYMENT.md       # 📄 This file
```

---

## 🔍 TROUBLESHOOTING

### Pods not starting
```bash
kubectl describe pod <pod-name> -n phochobamien
kubectl logs <pod-name> -n phochobamien
```

### Port-forward issues
```bash
# Kill existing port-forwards
lsof -ti:3000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
lsof -ti:8080 | xargs kill -9
lsof -ti:3001 | xargs kill -9

# Restart port-forwards
```

### Loki datasource not visible
```bash
cd k8s/monitoring
./setup-loki-datasource.sh
# Then refresh Grafana UI
```

### Backend metrics not showing
```bash
# Check ServiceMonitor
kubectl get servicemonitor -n monitoring backend-monitor

# Check metrics endpoint
curl http://localhost:8000/metrics

# In Grafana: Status → Targets → Check "backend-monitor"
```

---

## 📚 DOCUMENTATION

- **DEPLOYMENT_CHECKLIST.md** - Detailed step-by-step checklist
- **MONITORING_GUIDE.md** - Complete monitoring usage guide
- **DEPLOYMENT_COMPLETE.md** - Full deployment summary
- **K8S_QUICKSTART.md** - Kubernetes commands reference
- **implementation-plan.md** - Implementation progress

---

## 🎯 KEY FEATURES

### ✅ Authentication & Authorization
- Keycloak SSO integration
- Role-based access control (admin/player)
- Registration creates users in Keycloak

### ✅ Backend API
- 20+ REST API endpoints
- Prometheus metrics instrumentation
- Health check endpoints

### ✅ Observability
- Prometheus metrics collection
- Grafana dashboards
- Loki log aggregation
- Backend API metrics

---

## 🔄 REBUILD & REDEPLOY

### Update Backend
```bash
eval $(minikube docker-env)
cd PhoChoBaMien
docker build -t pcbm-backend:latest .
kubectl rollout restart deployment/backend -n phochobamien
```

### Update Frontend
```bash
eval $(minikube docker-env)
cd PCBM-frontend
docker build -t pcbm-frontend:latest .
kubectl rollout restart deployment/frontend -n phochobamien
```

---

## 🧹 CLEANUP

```bash
# Remove all resources
kubectl delete namespace phochobamien
kubectl delete namespace monitoring

# Remove Helm releases
helm uninstall monitoring -n monitoring
helm uninstall loki -n monitoring
```

---

## ✅ DEPLOYMENT COMPLETE

When all steps are completed:
- ✅ All pods running
- ✅ Services accessible via port-forward
- ✅ Authentication working
- ✅ Monitoring operational

**System is ready for use!** 🚀

---

**For detailed information, see:**
- `DEPLOYMENT_CHECKLIST.md` - Step-by-step guide
- `MONITORING_GUIDE.md` - Monitoring usage
- `DEPLOYMENT_COMPLETE.md` - Full summary
