# ✅ DEPLOYMENT CHECKLIST - PHỐ CHỢ BA MIỀN

**Last Updated:** 2026-01-25  
**Use this checklist when deploying to a new environment**

---

## 📋 PRE-DEPLOYMENT CHECKLIST

### Prerequisites
- [ ] Minikube installed and running
- [ ] kubectl configured
- [ ] Helm 3.x installed
- [ ] Docker installed (for building images)
- [ ] Git repository cloned

### Verify Prerequisites
```bash
minikube status
kubectl version --client
helm version
docker --version
```

---

## 🚀 DEPLOYMENT STEPS

### Step 1: Build Docker Images
- [ ] Build backend image in Minikube Docker
  ```bash
  eval $(minikube docker-env)
  cd PhoChoBaMien
  docker build -t pcbm-backend:latest .
  ```
- [ ] Build frontend image in Minikube Docker
  ```bash
  cd PCBM-frontend
  docker build -t pcbm-frontend:latest .
  ```

### Step 2: Deploy Base Application
- [ ] Create namespace
  ```bash
  kubectl apply -f k8s/base/00-namespace.yaml
  ```
- [ ] Apply secrets
  ```bash
  kubectl apply -f k8s/base/01-secrets.yaml
  ```
- [ ] Apply configmaps
  ```bash
  kubectl apply -f k8s/base/02-configmap.yaml
  ```
- [ ] Deploy PostgreSQL
  ```bash
  kubectl apply -f k8s/base/03-postgres-pvc.yaml
  kubectl apply -f k8s/base/04-postgres-statefulset.yaml
  kubectl apply -f k8s/base/05-postgres-service.yaml
  ```
- [ ] Wait for PostgreSQL to be ready
  ```bash
  kubectl wait --for=condition=ready pod -l app=postgres -n phochobamien --timeout=300s
  ```
- [ ] Deploy Backend
  ```bash
  kubectl apply -f k8s/base/06-backend-deployment.yaml
  kubectl apply -f k8s/base/07-backend-service.yaml
  ```
- [ ] Wait for Backend to be ready
  ```bash
  kubectl wait --for=condition=ready pod -l app=backend -n phochobamien --timeout=300s
  ```
- [ ] Deploy Frontend
  ```bash
  kubectl apply -f k8s/base/08-frontend-deployment.yaml
  kubectl apply -f k8s/base/09-frontend-service.yaml
  ```
- [ ] Wait for Frontend to be ready
  ```bash
  kubectl wait --for=condition=ready pod -l app=frontend -n phochobamien --timeout=300s
  ```

### Step 3: Deploy Keycloak
- [ ] Deploy Keycloak
  ```bash
  kubectl apply -f k8s/keycloak/03-keycloak-direct.yaml
  ```
- [ ] Wait for Keycloak to be ready
  ```bash
  kubectl wait --for=condition=ready pod -l app=keycloak -n phochobamien --timeout=300s
  ```
- [ ] Verify Keycloak realm imported
  - Access: http://localhost:8080 (after port-forward)
  - Login: admin/admin123
  - Check realm "phochobamien" exists

### Step 4: Deploy Monitoring Stack
- [ ] Create monitoring namespace
  ```bash
  kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -
  ```
- [ ] Add Helm repositories
  ```bash
  helm repo add prometheus-community https://prometheus-community.github.io/helm-charts --insecure-skip-tls-verify
  helm repo add grafana https://grafana.github.io/helm-charts --insecure-skip-tls-verify
  helm repo update
  ```
- [ ] Install Prometheus + Grafana
  ```bash
  helm install monitoring prometheus-community/kube-prometheus-stack \
    -n monitoring \
    --set prometheus.prometheusSpec.serviceMonitorSelectorNilUsesHelmValues=false \
    --set grafana.adminPassword=admin123 \
    --set prometheus.prometheusSpec.retention=7d \
    --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.resources.requests.storage=10Gi
  ```
- [ ] Wait for Grafana to be ready
  ```bash
  kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=grafana -n monitoring --timeout=300s
  ```
- [ ] Install Loki
  ```bash
  helm install loki grafana/loki-stack \
    -n monitoring \
    --set promtail.enabled=true \
    --set loki.persistence.enabled=true \
    --set loki.persistence.size=10Gi \
    --set grafana.enabled=false
  ```
- [ ] Deploy Backend ServiceMonitor
  ```bash
  kubectl apply -f k8s/monitoring/01-backend-servicemonitor.yaml
  ```
- [ ] Add Loki datasource to Grafana
  ```bash
  cd k8s/monitoring
  chmod +x setup-loki-datasource.sh
  ./setup-loki-datasource.sh
  ```

### Step 5: Deploy Hardening & Optimization (Phase 5)
- [ ] Deploy RBAC (ServiceAccounts, Roles, RoleBindings)
  ```bash
  kubectl apply -f k8s/hardening/02-rbac.yaml
  ```
- [ ] Update deployments with ServiceAccounts
  ```bash
  kubectl patch deployment backend -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"backend-service-account"}}}}'
  kubectl patch deployment frontend -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"frontend-service-account"}}}}'
  kubectl patch statefulset postgres -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"postgres-service-account"}}}}'
  kubectl patch statefulset keycloak -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"keycloak-service-account"}}}}'
  ```
- [ ] Deploy Network Policies (optional - requires CNI support)
  ```bash
  kubectl apply -f k8s/hardening/01-network-policies.yaml
  ```
- [ ] Deploy HPA (requires metrics-server)
  ```bash
  # Enable metrics-server in Minikube
  minikube addons enable metrics-server
  # Deploy HPA
  kubectl apply -f k8s/hardening/03-hpa.yaml
  ```
- [ ] Deploy Pod Disruption Budgets
  ```bash
  kubectl apply -f k8s/hardening/04-pod-disruption-budget.yaml
  ```
- [ ] Deploy PostgreSQL Backup Strategy
  ```bash
  kubectl apply -f k8s/hardening/05-postgres-backup.yaml
  ```
- [ ] Update Ingress with Rate Limiting
  ```bash
  kubectl apply -f k8s/hardening/06-rate-limiting.yaml
  ```
- [ ] **Or use automated script:**
  ```bash
  cd k8s/hardening
  chmod +x deploy.sh
  ./deploy.sh
  ```

### Step 6: Setup SSL/TLS (Optional)
- [ ] Generate self-signed certificates
  ```bash
  cd k8s/ssl
  chmod +x generate-and-deploy.sh
  ./generate-and-deploy.sh
  ```
- [ ] Or use mkcert for local development (no browser warnings)
  ```bash
  brew install mkcert
  mkcert -install
  mkcert -key-file certs/server-key.pem -cert-file certs/server-cert.pem \
    pcbm.local "*.pcbm.local" keycloak.pcbm.local localhost 127.0.0.1
  kubectl create secret tls pcbm-tls-secret \
    --cert=certs/server-cert.pem --key=certs/server-key.pem -n phochobamien
  ```

### Step 7: Setup Port-Forwarding
- [ ] Frontend port-forward
  ```bash
  kubectl port-forward svc/frontend -n phochobamien 3000:80
  ```
- [ ] Backend port-forward
  ```bash
  kubectl port-forward svc/backend -n phochobamien 8000:8000
  ```
- [ ] Keycloak port-forward
  ```bash
  kubectl port-forward svc/keycloak -n phochobamien 8080:8080
  ```
- [ ] Grafana port-forward
  ```bash
  kubectl port-forward -n monitoring svc/monitoring-grafana 3001:80
  ```
- [ ] **Or port-forward Ingress Controller (for domain access):**
  ```bash
  kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443
  # Then access: http://pcbm.local
  ```

---

## ✅ VERIFICATION CHECKLIST

### Application Health
- [ ] All pods running
  ```bash
  kubectl get pods -n phochobamien
  kubectl get pods -n monitoring
  ```
- [ ] Backend health check
  ```bash
  curl http://localhost:8000/health
  ```
- [ ] Backend metrics endpoint
  ```bash
  curl http://localhost:8000/metrics | head -20
  ```
- [ ] Frontend accessible
  ```bash
  curl http://localhost:3000
  ```

### Authentication
- [ ] Keycloak admin console accessible
  - URL: http://localhost:8080
  - Login: admin/admin123
- [ ] Admin login works
  - Email: admin@phochobamien.com
  - Password: admin123
- [ ] Player login works
  - Email: player1@phochobamien.com
  - Password: password123
- [ ] Registration creates user in Keycloak

### Monitoring
- [ ] Grafana accessible
  - URL: http://localhost:3001
  - Login: admin/admin123
- [ ] Prometheus datasource working
  - In Grafana: Explore → Prometheus → Test query
- [ ] Loki datasource visible
  - In Grafana: Explore → Should see "Loki" option
- [ ] Backend metrics visible in Prometheus
  - In Grafana: Explore → Prometheus → Query: `rate(http_requests_total{job="backend-monitor"}[5m])`
- [ ] Logs visible in Loki
  - In Grafana: Explore → Loki → Query: `{namespace="phochobamien"}`

---

## 📝 POST-DEPLOYMENT NOTES

### Important URLs
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Backend Docs: http://localhost:8000/docs
- Keycloak: http://localhost:8080
- Grafana: http://localhost:3001

### Default Credentials
- **Grafana**: admin / admin123
- **Keycloak Admin**: admin / admin123
- **Admin User**: admin@phochobamien.com / admin123
- **Player User**: player1@phochobamien.com / password123

### Key Files Location
- Kubernetes manifests: `k8s/base/`
- Keycloak config: `k8s/keycloak/`
- Monitoring config: `k8s/monitoring/`
- Hardening config: `k8s/hardening/`
- SSL/TLS config: `k8s/ssl/`
- Backend code: `PhoChoBaMien/`
- Frontend code: `PCBM-frontend/`

### Troubleshooting Commands
```bash
# Check pod logs
kubectl logs -f -n phochobamien deployment/backend
kubectl logs -f -n phochobamien deployment/frontend

# Check service endpoints
kubectl get endpoints -n phochobamien

# Check persistent volumes
kubectl get pvc -n phochobamien

# Restart deployments
kubectl rollout restart deployment/backend -n phochobamien
kubectl rollout restart deployment/frontend -n phochobamien
```

---

## 🔄 QUICK DEPLOYMENT SCRIPT

For automated deployment, use:
```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
```

Select option **1** for full stack deployment.

---

## 📚 DOCUMENTATION

- **MONITORING_GUIDE.md**: Complete monitoring setup and usage
- **K8S_QUICKSTART.md**: Kubernetes commands and troubleshooting
- **DEPLOYMENT_COMPLETE.md**: Full deployment summary
- **implementation-plan.md**: Detailed implementation progress

---

**✅ Deployment Complete when all items are checked!**
