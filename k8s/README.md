# Kubernetes Deployment Guide - Phố Chợ Ba Miền

## 📋 Overview

This directory contains Kubernetes manifests and Helm values for deploying the full Phố Chợ Ba Miền application stack on Minikube, including:

- **Base Application**: PostgreSQL, Backend (FastAPI), Frontend (React)
- **Authentication**: Keycloak SSO
- **Monitoring**: Prometheus, Grafana, Loki, Promtail
- **Networking**: Nginx Ingress Controller

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      NGINX INGRESS                          │
│  - /           → Frontend                                   │
│  - /api        → Backend                                    │
│  - /auth       → Keycloak                                   │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   FRONTEND   │    │   BACKEND    │    │  KEYCLOAK    │
│  (2 replicas)│    │  (2 replicas)│    │  (1 replica) │
└──────────────┘    └──────┬───────┘    └──────┬───────┘
                           │                   │
                           └────────┬──────────┘
                                    │
                            ┌───────▼────────┐
                            │   POSTGRESQL   │
                            │  (StatefulSet) │
                            └────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              MONITORING (namespace: monitoring)              │
│  Prometheus + Grafana + Loki + Promtail                     │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Directory Structure

```
k8s/
├── base/                    # Base application manifests
│   ├── 00-namespace.yaml
│   ├── 01-secrets.yaml
│   ├── 02-configmap.yaml
│   ├── 03-postgres-pvc.yaml
│   ├── 04-postgres-statefulset.yaml
│   ├── 05-postgres-service.yaml
│   ├── 06-backend-deployment.yaml
│   ├── 07-backend-service.yaml
│   ├── 08-frontend-deployment.yaml
│   ├── 09-frontend-service.yaml
│   └── 10-ingress.yaml
├── keycloak/                # Keycloak authentication
│   ├── 01-keycloak-values.yaml
│   ├── 02-keycloak-realm-config.json
│   └── README.md
├── monitoring/              # Monitoring stack
│   ├── 01-prometheus-values.yaml
│   ├── 02-loki-values.yaml
│   ├── 03-servicemonitor-backend.yaml
│   ├── 04-grafana-dashboards.yaml
│   └── README.md
├── deploy.sh               # Automated deployment script
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

1. **Minikube** installed and running
   ```bash
   minikube start
   ```

2. **kubectl** configured
   ```bash
   kubectl cluster-info
   ```

3. **Helm** installed (v3+)
   ```bash
   helm version
   ```

4. **Docker** installed
   ```bash
   docker version
   ```

### Automated Deployment

Use the deployment script for easy setup:

```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
```

Select option:
- `1` - Full stack (recommended)
- `2` - Base only
- `3` - Keycloak only
- `4` - Monitoring only
- `5` - Build images only

### Manual Deployment

#### Step 1: Build Docker Images

```bash
# Use Minikube's Docker daemon
eval $(minikube docker-env)

# Build backend
cd PhoChoBaMien
docker build -t phochobamien-backend:latest .

# Build frontend
cd ../PCBM-frontend
docker build -t phochobamien-frontend:latest .
```

#### Step 2: Deploy Base Application

```bash
# Create namespace and secrets
kubectl apply -f k8s/base/00-namespace.yaml
kubectl apply -f k8s/base/01-secrets.yaml
kubectl apply -f k8s/base/02-configmap.yaml

# Deploy PostgreSQL
kubectl apply -f k8s/base/03-postgres-pvc.yaml
kubectl apply -f k8s/base/04-postgres-statefulset.yaml
kubectl apply -f k8s/base/05-postgres-service.yaml

# Wait for PostgreSQL
kubectl wait --for=condition=ready pod -l app=postgres -n phochobamien --timeout=300s

# Deploy Backend
kubectl apply -f k8s/base/06-backend-deployment.yaml
kubectl apply -f k8s/base/07-backend-service.yaml

# Deploy Frontend
kubectl apply -f k8s/base/08-frontend-deployment.yaml
kubectl apply -f k8s/base/09-frontend-service.yaml
```

#### Step 3: Enable Ingress

```bash
# Enable Minikube ingress addon
minikube addons enable ingress

# Wait for ingress controller
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=300s

# Deploy ingress
kubectl apply -f k8s/base/10-ingress.yaml
```

#### Step 4: Deploy Keycloak (Optional)

```bash
# Add Helm repo
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

# Install Keycloak
helm install keycloak bitnami/keycloak \
  -n phochobamien \
  -f k8s/keycloak/01-keycloak-values.yaml

# Wait for Keycloak
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=keycloak -n phochobamien --timeout=300s
```

See [keycloak/README.md](keycloak/README.md) for realm configuration.

#### Step 5: Deploy Monitoring (Optional)

```bash
# Create monitoring namespace
kubectl create namespace monitoring

# Add Helm repos
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

# Install Prometheus + Grafana
helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring \
  -f k8s/monitoring/01-prometheus-values.yaml

# Install Loki
helm install loki grafana/loki-stack \
  -n monitoring \
  -f k8s/monitoring/02-loki-values.yaml

# Deploy ServiceMonitor
kubectl apply -f k8s/monitoring/03-servicemonitor-backend.yaml
kubectl apply -f k8s/monitoring/04-grafana-dashboards.yaml
```

See [monitoring/README.md](monitoring/README.md) for details.

## 🌐 Access Applications

### Option A: Using Ingress (Recommended)

1. Get Minikube IP:
   ```bash
   minikube ip
   ```

2. Add to `/etc/hosts`:
   ```
   <minikube-ip> pcbm.local
   <minikube-ip> grafana.pcbm.local
   <minikube-ip> keycloak.pcbm.local
   ```

3. Access URLs:
   - Frontend: http://pcbm.local
   - Backend API: http://pcbm.local/api
   - Grafana: http://grafana.pcbm.local
   - Keycloak: http://keycloak.pcbm.local

### Option B: Using Port Forward

```bash
# Frontend
kubectl port-forward svc/frontend -n phochobamien 3000:80
# Access: http://localhost:3000

# Backend
kubectl port-forward svc/backend -n phochobamien 8000:8000
# Access: http://localhost:8000

# Grafana
kubectl port-forward svc/monitoring-grafana -n monitoring 3001:80
# Access: http://localhost:3001

# Keycloak
kubectl port-forward svc/keycloak -n phochobamien 8080:8080
# Access: http://localhost:8080
```

## 🔐 Default Credentials

| Service   | Username | Password  |
|-----------|----------|-----------|
| Grafana   | admin    | admin123  |
| Keycloak  | admin    | admin123  |
| PostgreSQL| username | password123|

**⚠️ Change these in production!**

## 📊 Monitoring

### View Logs

```bash
# Backend logs
kubectl logs -f deployment/backend -n phochobamien

# Frontend logs
kubectl logs -f deployment/frontend -n phochobamien

# PostgreSQL logs
kubectl logs -f statefulset/postgres -n phochobamien

# All pods in namespace
kubectl logs -f -l app=backend -n phochobamien
```

### Check Pod Status

```bash
# All pods
kubectl get pods -n phochobamien

# With more details
kubectl get pods -n phochobamien -o wide

# Describe a pod
kubectl describe pod <pod-name> -n phochobamien
```

### Check Services

```bash
kubectl get svc -n phochobamien
kubectl get ingress -n phochobamien
```

### Resource Usage

```bash
# Pod resource usage
kubectl top pods -n phochobamien

# Node resource usage
kubectl top nodes
```

## 🔧 Troubleshooting

### Pods not starting

```bash
# Check events
kubectl get events -n phochobamien --sort-by='.lastTimestamp'

# Check pod logs
kubectl logs <pod-name> -n phochobamien

# Describe pod for details
kubectl describe pod <pod-name> -n phochobamien
```

### ImagePullBackOff error

```bash
# Make sure to use Minikube's Docker daemon
eval $(minikube docker-env)

# Rebuild images
docker build -t phochobamien-backend:latest ./PhoChoBaMien
docker build -t phochobamien-frontend:latest ./PCBM-frontend

# Verify images exist
docker images | grep phochobamien
```

### Database connection issues

```bash
# Check PostgreSQL is running
kubectl get pods -l app=postgres -n phochobamien

# Check PostgreSQL logs
kubectl logs statefulset/postgres -n phochobamien

# Connect to PostgreSQL
kubectl exec -it postgres-0 -n phochobamien -- psql -U username -d phochobamien
```

### Ingress not working

```bash
# Check ingress controller
kubectl get pods -n ingress-nginx

# Check ingress resource
kubectl describe ingress pcbm-ingress -n phochobamien

# Check if minikube tunnel is needed
minikube tunnel
```

## 🗑️ Cleanup

### Remove Base Application

```bash
kubectl delete namespace phochobamien
```

### Remove Monitoring

```bash
helm uninstall monitoring -n monitoring
helm uninstall loki -n monitoring
kubectl delete namespace monitoring
```

### Remove Keycloak

```bash
helm uninstall keycloak -n phochobamien
```

### Remove All

```bash
kubectl delete namespace phochobamien
kubectl delete namespace monitoring
minikube addons disable ingress
```

## 📝 Configuration

### Update Secrets

```bash
# Edit secrets
kubectl edit secret pcbm-secrets -n phochobamien

# Or apply new secrets
kubectl apply -f k8s/base/01-secrets.yaml
```

### Update ConfigMap

```bash
# Edit configmap
kubectl edit configmap pcbm-config -n phochobamien

# Or apply new configmap
kubectl apply -f k8s/base/02-configmap.yaml
```

### Scale Deployments

```bash
# Scale backend
kubectl scale deployment backend -n phochobamien --replicas=3

# Scale frontend
kubectl scale deployment frontend -n phochobamien --replicas=3
```

## 🔄 Updates and Rollouts

### Update Application

```bash
# Rebuild images
eval $(minikube docker-env)
docker build -t phochobamien-backend:latest ./PhoChoBaMien

# Restart deployment to use new image
kubectl rollout restart deployment/backend -n phochobamien

# Check rollout status
kubectl rollout status deployment/backend -n phochobamien
```

### Rollback Deployment

```bash
# View rollout history
kubectl rollout history deployment/backend -n phochobamien

# Rollback to previous version
kubectl rollout undo deployment/backend -n phochobamien

# Rollback to specific revision
kubectl rollout undo deployment/backend -n phochobamien --to-revision=2
```

## 📚 Additional Resources

- [Keycloak Setup Guide](keycloak/README.md)
- [Monitoring Setup Guide](monitoring/README.md)
- [Main Implementation Plan](../implementation-plan.md)
- [Project Documentation](../projects/)

## 🤝 Support

For issues or questions:
1. Check logs: `kubectl logs <pod-name> -n phochobamien`
2. Check events: `kubectl get events -n phochobamien`
3. Review implementation plan: `../implementation-plan.md`
