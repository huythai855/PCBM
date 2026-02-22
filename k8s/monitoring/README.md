# Monitoring Setup for Phố Chợ Ba Miền

## Overview

This monitoring stack includes:
- **Prometheus**: Metrics collection and storage
- **Grafana**: Visualization and dashboards
- **Loki**: Log aggregation
- **Promtail**: Log collection agent
- **Alertmanager**: Alert management

## Prerequisites

1. Minikube running
2. Helm installed
3. Base application deployed

## Installation Steps

### 1. Add Helm Repositories

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
```

### 2. Create Monitoring Namespace

```bash
kubectl create namespace monitoring
```

### 3. Install Prometheus + Grafana Stack

```bash
helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring \
  -f k8s/monitoring/01-prometheus-values.yaml
```

Wait for pods to be ready:

```bash
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=grafana -n monitoring --timeout=300s
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=prometheus -n monitoring --timeout=300s
```

### 4. Install Loki Stack

```bash
helm install loki grafana/loki-stack \
  -n monitoring \
  -f k8s/monitoring/02-loki-values.yaml
```

Wait for Loki to be ready:

```bash
kubectl wait --for=condition=ready pod -l app=loki -n monitoring --timeout=300s
```

### 5. Deploy Backend Metrics ServiceMonitor

```bash
kubectl apply -f k8s/monitoring/03-servicemonitor-backend.yaml
```

### 6. Import Grafana Dashboards

```bash
kubectl apply -f k8s/monitoring/04-grafana-dashboards.yaml
```

## Access Services

### Grafana

#### Option A: Port Forward

```bash
kubectl port-forward svc/monitoring-grafana -n monitoring 3000:80
```

Open: http://localhost:3000

#### Option B: Ingress

Add to `/etc/hosts`:
```
<minikube-ip> grafana.pcbm.local
```

Open: http://grafana.pcbm.local

**Login:**
- Username: `admin`
- Password: `admin123`

### Prometheus

```bash
kubectl port-forward svc/monitoring-kube-prometheus-prometheus -n monitoring 9090:9090
```

Open: http://localhost:9090

### Alertmanager

```bash
kubectl port-forward svc/monitoring-kube-prometheus-alertmanager -n monitoring 9093:9093
```

Open: http://localhost:9093

## Backend Instrumentation

### 1. Install Dependencies

Add to `requirements.txt`:

```
prometheus-fastapi-instrumentator>=6.0.0
```

### 2. Update Backend Code

Add to `app/main.py`:

```python
from prometheus_fastapi_instrumentator import Instrumentator

app = FastAPI()

# Prometheus instrumentation
Instrumentator().instrument(app).expose(app)
```

### 3. Add Custom Metrics

Create `app/metrics.py`:

```python
from prometheus_client import Counter, Gauge, Histogram

# Counters
api_requests_total = Counter(
    'http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint', 'status']
)

# Gauges
active_users = Gauge('pcbm_active_users', 'Number of active users')
total_users = Gauge('pcbm_total_users', 'Total registered users')
global_net_worth = Gauge('pcbm_global_net_worth', 'Global player net worth')

# Histograms
request_duration = Histogram(
    'http_request_duration_seconds',
    'HTTP request duration in seconds',
    ['method', 'endpoint']
)
```

### 4. Update Endpoints to Record Metrics

Example in `app/routers/auth.py`:

```python
from app.metrics import api_requests_total, request_duration, active_users
import time

@router.post("/login")
async def login(credentials: LoginRequest):
    start_time = time.time()
    try:
        # ... login logic ...
        api_requests_total.labels(method='POST', endpoint='/auth/login', status='200').inc()
        active_users.inc()
        return response
    except Exception as e:
        api_requests_total.labels(method='POST', endpoint='/auth/login', status='500').inc()
        raise
    finally:
        request_duration.labels(method='POST', endpoint='/auth/login').observe(time.time() - start_time)
```

## Grafana Dashboards

### Pre-installed Dashboards

1. **Kubernetes Cluster Monitoring**
   - Node metrics
   - Pod metrics
   - Namespace metrics

2. **Prometheus Stats**
   - Scrape duration
   - Sample ingestion rate
   - Storage metrics

3. **PCBM Overview** (Custom)
   - Active users
   - API latency
   - Error rates
   - Business metrics

### Import Additional Dashboards

1. Go to Grafana → Dashboards → Import
2. Use dashboard ID or upload JSON:
   - FastAPI: `14280`
   - PostgreSQL: `9628`
   - Node Exporter: `1860`

## Querying Logs with Loki

### In Grafana

1. Go to Explore
2. Select "Loki" as data source
3. Example queries:

```logql
# All logs from backend
{namespace="phochobamien", app="backend"}

# Error logs only
{namespace="phochobamien", app="backend"} |= "ERROR"

# API request logs
{namespace="phochobamien", app="backend"} |= "POST /api/"

# Rate of errors
rate({namespace="phochobamien", app="backend"} |= "ERROR"[5m])
```

## Alerting

### Configure Alert Rules

Example alert for high error rate:

```yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: pcbm-alerts
  namespace: monitoring
spec:
  groups:
  - name: pcbm
    interval: 30s
    rules:
    - alert: HighErrorRate
      expr: rate(http_requests_total{status=~"5..", namespace="phochobamien"}[5m]) > 0.05
      for: 5m
      labels:
        severity: critical
      annotations:
        summary: "High error rate detected"
        description: "Error rate is above 5% for 5 minutes"
    
    - alert: HighAPILatency
      expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 0.5
      for: 5m
      labels:
        severity: warning
      annotations:
        summary: "High API latency detected"
        description: "P95 latency is above 500ms"
```

Apply:

```bash
kubectl apply -f k8s/monitoring/05-prometheus-rules.yaml
```

## Troubleshooting

### Prometheus not scraping metrics

Check ServiceMonitor:
```bash
kubectl get servicemonitor -n phochobamien
kubectl describe servicemonitor pcbm-backend -n phochobamien
```

Check targets in Prometheus UI: http://localhost:9090/targets

### Loki not receiving logs

Check Promtail pods:
```bash
kubectl get pods -n monitoring -l app=promtail
kubectl logs -n monitoring -l app=promtail
```

### Grafana dashboards not showing data

1. Check data sources: Configuration → Data Sources
2. Test connection to Prometheus and Loki
3. Verify queries in Explore tab

## Uninstall

```bash
helm uninstall monitoring -n monitoring
helm uninstall loki -n monitoring
kubectl delete namespace monitoring
```

## Performance Tuning

### Prometheus Retention

Adjust retention in values:
```yaml
prometheus:
  prometheusSpec:
    retention: 7d  # Change as needed
```

### Loki Retention

Adjust in values:
```yaml
loki:
  config:
    table_manager:
      retention_period: 168h  # 7 days
```

### Resource Limits

Monitor and adjust based on usage:

```bash
# Check current usage
kubectl top pods -n monitoring

# Adjust in values files as needed
```
