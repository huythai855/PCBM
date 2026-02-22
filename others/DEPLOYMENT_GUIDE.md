# 🚀 Deployment Guide - Phố Chợ Ba Miền

Complete guide to deploy Phố Chợ Ba Miền on Kubernetes (Minikube)

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Step-by-Step Deployment](#step-by-step-deployment)
- [Post-Deployment Configuration](#post-deployment-configuration)
- [Monitoring Setup](#monitoring-setup)
- [Authentication Setup](#authentication-setup)
- [Troubleshooting](#troubleshooting)
- [Maintenance](#maintenance)

---

## Prerequisites

### Required Tools

| Tool | Version | Installation |
|------|---------|--------------|
| Docker | 20.10+ | [Get Docker](https://docs.docker.com/get-docker/) |
| Minikube | 1.30+ | [Get Minikube](https://minikube.sigs.k8s.io/docs/start/) |
| kubectl | 1.27+ | [Get kubectl](https://kubernetes.io/docs/tasks/tools/) |
| Helm | 3.12+ | [Get Helm](https://helm.sh/docs/intro/install/) |

### Verify Installation

```bash
docker version
minikube version
kubectl version --client
helm version
```

### System Requirements

- **CPU**: 4+ cores recommended
- **RAM**: 8GB+ minimum
- **Disk**: 20GB+ free space
- **OS**: macOS, Linux, or Windows with WSL2

---

## Quick Start

### 1. Start Minikube

```bash
# Start with enough resources
minikube start --cpus=4 --memory=8192 --disk-size=20g

# Verify it's running
minikube status
```

### 2. Run Automated Deployment

```bash
cd k8s
./deploy.sh
```

Select option `1` for full stack deployment.

### 3. Access Application

Add to `/etc/hosts`:
```bash
echo "$(minikube ip) pcbm.local grafana.pcbm.local keycloak.pcbm.local" | sudo tee -a /etc/hosts
```

Open in browser:
- **Frontend**: http://pcbm.local
- **Grafana**: http://grafana.pcbm.local
- **Keycloak**: http://keycloak.pcbm.local

---

## Step-by-Step Deployment

### Phase 1: Build Docker Images

#### Configure Docker Environment

```bash
# Use Minikube's Docker daemon (IMPORTANT!)
eval $(minikube docker-env)

# Verify you're using Minikube's Docker
docker context show  # Should show minikube or default with minikube host
```

#### Build Backend Image

```bash
cd PhoChoBaMien
docker build -t phochobamien-backend:latest .

# Verify image
docker images | grep phochobamien-backend
```

Expected output:
```
phochobamien-backend   latest   <image-id>   2 minutes ago   123MB
```

#### Build Frontend Image

```bash
cd ../PCBM-frontend
docker build -t phochobamien-frontend:latest .

# Verify image
docker images | grep phochobamien-frontend
```

Expected output:
```
phochobamien-frontend   latest   <image-id>   5 minutes ago   45MB
```

---

### Phase 2: Deploy Base Application

#### Create Namespace and Configuration

```bash
cd ../k8s

# Create namespace
kubectl apply -f base/00-namespace.yaml

# Apply secrets (⚠️ CHANGE IN PRODUCTION)
kubectl apply -f base/01-secrets.yaml

# Apply configuration
kubectl apply -f base/02-configmap.yaml
```

Verify:
```bash
kubectl get namespace phochobamien
kubectl get secrets -n phochobamien
kubectl get configmap -n phochobamien
```

#### Deploy PostgreSQL

```bash
# Apply PVC and StatefulSet
kubectl apply -f base/03-postgres-pvc.yaml
kubectl apply -f base/04-postgres-statefulset.yaml
kubectl apply -f base/05-postgres-service.yaml

# Wait for PostgreSQL to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n phochobamien --timeout=300s
```

Verify:
```bash
kubectl get pods -l app=postgres -n phochobamien
kubectl logs statefulset/postgres -n phochobamien --tail=20
```

Expected output:
```
NAME         READY   STATUS    RESTARTS   AGE
postgres-0   1/1     Running   0          2m
```

#### Deploy Backend

```bash
# Apply deployment and service
kubectl apply -f base/06-backend-deployment.yaml
kubectl apply -f base/07-backend-service.yaml

# Wait for backend to be ready
kubectl wait --for=condition=ready pod -l app=backend -n phochobamien --timeout=300s
```

Verify:
```bash
kubectl get pods -l app=backend -n phochobamien
kubectl logs deployment/backend -n phochobamien --tail=20
```

Expected output:
```
NAME                       READY   STATUS    RESTARTS   AGE
backend-xxxxxxxxxx-xxxxx   1/1     Running   0          1m
backend-xxxxxxxxxx-xxxxx   1/1     Running   0          1m
```

#### Deploy Frontend

```bash
# Apply deployment and service
kubectl apply -f base/08-frontend-deployment.yaml
kubectl apply -f base/09-frontend-service.yaml

# Wait for frontend to be ready
kubectl wait --for=condition=ready pod -l app=frontend -n phochobamien --timeout=300s
```

Verify:
```bash
kubectl get pods -l app=frontend -n phochobamien
```

---

### Phase 3: Setup Ingress

#### Enable Ingress Addon

```bash
minikube addons enable ingress

# Wait for ingress controller
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=300s
```

#### Deploy Ingress Resource

```bash
kubectl apply -f base/10-ingress.yaml

# Verify
kubectl get ingress -n phochobamien
```

Expected output:
```
NAME           CLASS   HOSTS        ADDRESS        PORTS   AGE
pcbm-ingress   nginx   pcbm.local   192.168.49.2   80      1m
```

#### Configure DNS

Add to `/etc/hosts`:
```bash
echo "$(minikube ip) pcbm.local" | sudo tee -a /etc/hosts
```

Test:
```bash
curl -I http://pcbm.local
```

Expected: HTTP 200 response

---

### Phase 4: Deploy Keycloak (Authentication)

#### Add Helm Repository

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
```

#### Install Keycloak

```bash
helm install keycloak bitnami/keycloak \
  -n phochobamien \
  -f keycloak/01-keycloak-values.yaml

# Wait for Keycloak
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=keycloak -n phochobamien --timeout=600s
```

#### Access Keycloak Admin Console

Option A: Port Forward
```bash
kubectl port-forward svc/keycloak -n phochobamien 8080:8080
```

Option B: Ingress
```bash
echo "$(minikube ip) keycloak.pcbm.local" | sudo tee -a /etc/hosts
```

Open: http://keycloak.pcbm.local (or http://localhost:8080)

**Login:**
- Username: `admin`
- Password: `admin123`

#### Import Realm Configuration

**Method 1: UI (Recommended)**

1. Login to Keycloak Admin Console
2. Click "Add Realm" dropdown (top-left)
3. Click "Select file"
4. Choose `k8s/keycloak/02-keycloak-realm-config.json`
5. Click "Create"

**Method 2: REST API**

```bash
# Get admin token
ADMIN_TOKEN=$(curl -X POST "http://keycloak.pcbm.local/realms/master/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin" \
  -d "password=admin123" \
  -d "grant_type=password" \
  -d "client_id=admin-cli" | jq -r '.access_token')

# Import realm
curl -X POST "http://keycloak.pcbm.local/admin/realms" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d @keycloak/02-keycloak-realm-config.json
```

#### Verify Test Users

Try logging in with:
- Admin: `admin@phochobamien.com` / `admin123`
- Player: `player1@phochobamien.com` / `player123`

---

### Phase 5: Deploy Monitoring Stack

#### Create Monitoring Namespace

```bash
kubectl create namespace monitoring
```

#### Add Helm Repositories

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
```

#### Install Prometheus + Grafana

```bash
helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring \
  -f monitoring/01-prometheus-values.yaml \
  --wait

# This may take 5-10 minutes
```

Verify:
```bash
kubectl get pods -n monitoring
```

#### Install Loki (Log Aggregation)

```bash
helm install loki grafana/loki-stack \
  -n monitoring \
  -f monitoring/02-loki-values.yaml \
  --wait
```

#### Deploy ServiceMonitor and Dashboards

```bash
# ServiceMonitor for backend metrics
kubectl apply -f monitoring/03-servicemonitor-backend.yaml

# Custom Grafana dashboards
kubectl apply -f monitoring/04-grafana-dashboards.yaml
```

#### Access Grafana

Option A: Port Forward
```bash
kubectl port-forward svc/monitoring-grafana -n monitoring 3000:80
```

Option B: Ingress
```bash
echo "$(minikube ip) grafana.pcbm.local" | sudo tee -a /etc/hosts
```

Open: http://grafana.pcbm.local (or http://localhost:3000)

**Login:**
- Username: `admin`
- Password: `admin123`

---

## Post-Deployment Configuration

### 1. Initialize Database

Database is automatically initialized by the backend init container. Verify:

```bash
kubectl logs -l app=backend -n phochobamien --tail=50 | grep -i "database"
```

### 2. Test API Endpoints

```bash
# Health check
curl http://pcbm.local/api/health

# Get API docs
curl http://pcbm.local/api/docs
```

### 3. Verify Frontend

Open http://pcbm.local in browser and check:
- [ ] Login page loads
- [ ] Can login with test credentials
- [ ] Dashboard displays

---

## Monitoring Setup

### Configure Backend Metrics

#### 1. Update Backend Dependencies

Add to `PhoChoBaMien/requirements.txt`:
```
prometheus-fastapi-instrumentator>=6.0.0
```

#### 2. Instrument FastAPI Application

Update `PhoChoBaMien/app/main.py`:

```python
from fastapi import FastAPI
from prometheus_fastapi_instrumentator import Instrumentator

app = FastAPI(title="Phố Chợ Ba Miền API")

# Prometheus instrumentation
instrumentator = Instrumentator(
    should_group_status_codes=False,
    should_ignore_untemplated=True,
    should_respect_env_var=True,
    should_instrument_requests_inprogress=True,
    excluded_handlers=["/metrics"],
    env_var_name="ENABLE_METRICS",
    inprogress_name="http_requests_inprogress",
    inprogress_labels=True,
)

instrumentator.instrument(app).expose(app)

@app.get("/health")
async def health():
    return {"status": "healthy"}
```

#### 3. Rebuild and Redeploy

```bash
eval $(minikube docker-env)
cd PhoChoBaMien
docker build -t phochobamien-backend:latest .

# Restart deployment
kubectl rollout restart deployment/backend -n phochobamien
kubectl rollout status deployment/backend -n phochobamien
```

#### 4. Verify Metrics Endpoint

```bash
kubectl port-forward svc/backend -n phochobamien 8000:8000
curl http://localhost:8000/metrics
```

Should see Prometheus metrics output.

### Access Grafana Dashboards

1. Open Grafana: http://grafana.pcbm.local
2. Go to Dashboards
3. Available dashboards:
   - **Kubernetes Cluster Monitoring** - Node and pod metrics
   - **PCBM Overview** - Application metrics
   - **Prometheus Stats** - Monitoring system health

### Query Logs with Loki

In Grafana:
1. Go to Explore
2. Select "Loki" data source
3. Try queries:

```logql
# All backend logs
{namespace="phochobamien", app="backend"}

# Error logs
{namespace="phochobamien", app="backend"} |= "ERROR"

# API requests
{namespace="phochobamien", app="backend"} |~ "POST|GET /api/"
```

---

## Authentication Setup

### Integrate Backend with Keycloak

#### 1. Install Dependencies

Add to `requirements.txt`:
```
python-keycloak>=3.0.0
```

#### 2. Create Keycloak Service

Create `PhoChoBaMien/app/keycloak_service.py`:

```python
from keycloak import KeycloakOpenID
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

keycloak_openid = KeycloakOpenID(
    server_url="http://keycloak:8080",
    client_id="phochobamien-backend",
    realm_name="phochobamien",
    client_secret_key="backend-client-secret-change-in-production"
)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        userinfo = keycloak_openid.userinfo(token)
        return userinfo
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid authentication")

def require_role(role: str):
    async def role_checker(user = Depends(get_current_user)):
        if role not in user.get("realm_access", {}).get("roles", []):
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return role_checker
```

#### 3. Update Protected Routes

```python
from app.keycloak_service import get_current_user, require_role

@router.get("/admin/users")
async def get_users(user = Depends(require_role("admin"))):
    # Only admins can access
    pass
```

### Integrate Frontend with Keycloak

#### 1. Install Dependencies

```bash
cd PCBM-frontend
npm install keycloak-js
```

#### 2. Configure Keycloak Client

Create `src/config/keycloak.ts`:

```typescript
import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://keycloak.pcbm.local',
  realm: 'phochobamien',
  clientId: 'phochobamien-frontend',
});

export default keycloak;
```

#### 3. Initialize in App

Update `src/main.tsx`:

```typescript
import keycloak from './config/keycloak';

keycloak.init({
  onLoad: 'login-required',
  checkLoginIframe: false,
}).then((authenticated) => {
  if (authenticated) {
    // Update axios headers
    axios.defaults.headers.common['Authorization'] = `Bearer ${keycloak.token}`;
    
    // Render app
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  }
});
```

---

## Troubleshooting

### Common Issues

#### 1. ImagePullBackOff

**Symptom**: Pods stuck in `ImagePullBackOff`

**Solution**:
```bash
# Ensure using Minikube's Docker
eval $(minikube docker-env)

# Rebuild images
docker build -t phochobamien-backend:latest ./PhoChoBaMien
docker build -t phochobamien-frontend:latest ./PCBM-frontend

# Verify images exist
docker images | grep phochobamien

# Restart deployments
kubectl rollout restart deployment/backend -n phochobamien
kubectl rollout restart deployment/frontend -n phochobamien
```

#### 2. Database Connection Failed

**Symptom**: Backend logs show database connection errors

**Solution**:
```bash
# Check PostgreSQL is running
kubectl get pods -l app=postgres -n phochobamien

# Check PostgreSQL logs
kubectl logs statefulset/postgres -n phochobamien

# Test connection
kubectl exec -it postgres-0 -n phochobamien -- psql -U username -d phochobamien -c "\dt"
```

#### 3. Ingress Not Working

**Symptom**: Cannot access http://pcbm.local

**Solution**:
```bash
# Check ingress controller
kubectl get pods -n ingress-nginx

# Check ingress resource
kubectl describe ingress pcbm-ingress -n phochobamien

# Verify /etc/hosts entry
cat /etc/hosts | grep pcbm.local

# Try minikube tunnel (if needed)
minikube tunnel
```

#### 4. Keycloak Not Starting

**Symptom**: Keycloak pod in `CrashLoopBackOff`

**Solution**:
```bash
# Check logs
kubectl logs -l app.kubernetes.io/name=keycloak -n phochobamien

# Check if PostgreSQL is accessible
kubectl exec -it deployment/keycloak -n phochobamien -- curl postgres:5432

# Reinstall if needed
helm uninstall keycloak -n phochobamien
helm install keycloak bitnami/keycloak -n phochobamien -f k8s/keycloak/01-keycloak-values.yaml
```

### Useful Commands

```bash
# Check all resources
./k8s/status.sh

# View logs
./k8s/logs.sh

# Cleanup everything
./k8s/cleanup.sh

# Get pod details
kubectl describe pod <pod-name> -n phochobamien

# Get events
kubectl get events -n phochobamien --sort-by='.lastTimestamp'

# Restart deployment
kubectl rollout restart deployment/<name> -n phochobamien
```

---

## Maintenance

### Update Application

```bash
# Make code changes
# ...

# Rebuild images
eval $(minikube docker-env)
docker build -t phochobamien-backend:latest ./PhoChoBaMien

# Restart deployment
kubectl rollout restart deployment/backend -n phochobamien

# Monitor rollout
kubectl rollout status deployment/backend -n phochobamien
```

### Scale Application

```bash
# Scale backend
kubectl scale deployment backend -n phochobamien --replicas=3

# Scale frontend
kubectl scale deployment frontend -n phochobamien --replicas=3

# Verify
kubectl get pods -n phochobamien
```

### Backup Database

```bash
# Create backup
kubectl exec postgres-0 -n phochobamien -- pg_dump -U username phochobamien > backup.sql

# Restore backup
kubectl exec -i postgres-0 -n phochobamien -- psql -U username phochobamien < backup.sql
```

### Update Configuration

```bash
# Edit secrets
kubectl edit secret pcbm-secrets -n phochobamien

# Edit configmap
kubectl edit configmap pcbm-config -n phochobamien

# Restart affected pods
kubectl rollout restart deployment/backend -n phochobamien
```

---

## Next Steps

After successful deployment:

1. **Test Features**: Run through testing checklist in `implementation-plan.md`
2. **Configure Monitoring**: Set up alerts in Grafana
3. **Security Hardening**: Update secrets, enable RBAC, add NetworkPolicies
4. **Performance Tuning**: Set up HPA, optimize resource limits
5. **Documentation**: Document any custom configurations

---

## Support Resources

- **Kubernetes Manifests**: `k8s/`
- **Implementation Plan**: `implementation-plan.md`
- **Project Documentation**: `projects/`
- **Monitoring Guide**: `k8s/monitoring/README.md`
- **Keycloak Guide**: `k8s/keycloak/README.md`

For issues, check logs and events:
```bash
./k8s/status.sh
./k8s/logs.sh
```
