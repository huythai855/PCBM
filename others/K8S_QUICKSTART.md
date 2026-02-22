# 🚀 Kubernetes Quick Start - Phố Chợ Ba Miền

Fast deployment guide to get Phố Chợ Ba Miền running on Kubernetes in under 15 minutes.

## Prerequisites Check

```bash
# Verify all tools are installed
docker version && minikube version && kubectl version --client && helm version
```

If any command fails, see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#prerequisites) for installation.

## 1-Minute Setup

### Start Minikube

```bash
minikube start --cpus=4 --memory=8192
```

### Run Automated Deployment

```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
```

Select option **1** (Full stack)

### Configure DNS

```bash
echo "$(minikube ip) pcbm.local grafana.pcbm.local keycloak.pcbm.local" | sudo tee -a /etc/hosts
```

### Access Application

- **Frontend**: http://pcbm.local
- **Grafana**: http://grafana.pcbm.local (admin/admin123)
- **Keycloak**: http://keycloak.pcbm.local (admin/admin123)

## Test Login

### Admin Account
- Email: `admin@phochobamien.com`
- Password: `admin123`

### Player Account
- Email: `player1@phochobamien.com`
- Password: `player123`

## Useful Commands

### Check Status
```bash
./k8s/status.sh
```

### View Logs
```bash
./k8s/logs.sh
```

### Port Forward (Alternative Access)
```bash
# Frontend
kubectl port-forward svc/frontend -n phochobamien 3000:80

# Backend
kubectl port-forward svc/backend -n phochobamien 8000:8000

# Grafana
kubectl port-forward svc/monitoring-grafana -n monitoring 3001:80
```

### Cleanup
```bash
./k8s/cleanup.sh
```

## Troubleshooting

### Pods not starting?

```bash
# Check pod status
kubectl get pods -n phochobamien

# View logs
kubectl logs -l app=backend -n phochobamien

# Check events
kubectl get events -n phochobamien --sort-by='.lastTimestamp'
```

### Can't access website?

```bash
# Verify Ingress
kubectl get ingress -n phochobamien

# Check /etc/hosts
cat /etc/hosts | grep pcbm.local

# Try minikube tunnel
minikube tunnel
```

### Images not found?

```bash
# Use Minikube's Docker
eval $(minikube docker-env)

# Rebuild images
cd PhoChoBaMien
docker build -t phochobamien-backend:latest .

cd ../PCBM-frontend
docker build -t phochobamien-frontend:latest .

# Restart pods
kubectl rollout restart deployment/backend -n phochobamien
kubectl rollout restart deployment/frontend -n phochobamien
```

## What's Deployed?

| Component | Replicas | Resources |
|-----------|----------|-----------|
| PostgreSQL | 1 (StatefulSet) | 10Gi storage |
| Backend API | 2 | 256Mi RAM, 250m CPU |
| Frontend | 2 | 128Mi RAM, 100m CPU |
| Keycloak | 1 | 512Mi RAM, 500m CPU |
| Prometheus | 1 | 1Gi RAM, 500m CPU |
| Grafana | 1 | 256Mi RAM, 250m CPU |
| Loki | 1 | 10Gi storage |

## Architecture Overview

```
Internet
   │
   ▼
Nginx Ingress
   │
   ├─► Frontend (React) ─► Backend (FastAPI) ─► PostgreSQL
   │                            │
   ├─► Keycloak (Auth) ─────────┤
   │
   └─► Grafana (Monitoring)
        │
        ├─► Prometheus (Metrics)
        └─► Loki (Logs)
```

## Next Steps

1. **Configure Keycloak**: Import realm from `k8s/keycloak/02-keycloak-realm-config.json`
2. **View Metrics**: Open Grafana and explore dashboards
3. **Test Features**: Login and test game features
4. **Check Logs**: Use Loki in Grafana to view application logs

## Full Documentation

- **Complete Deployment Guide**: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- **Implementation Plan**: [implementation-plan.md](implementation-plan.md)
- **Kubernetes Details**: [k8s/README.md](k8s/README.md)
- **Monitoring Setup**: [k8s/monitoring/README.md](k8s/monitoring/README.md)
- **Keycloak Setup**: [k8s/keycloak/README.md](k8s/keycloak/README.md)

## Support

Having issues? Check:
1. Logs: `./k8s/logs.sh`
2. Status: `./k8s/status.sh`
3. Events: `kubectl get events -n phochobamien`
4. Full troubleshooting: [DEPLOYMENT_GUIDE.md#troubleshooting](DEPLOYMENT_GUIDE.md#troubleshooting)
