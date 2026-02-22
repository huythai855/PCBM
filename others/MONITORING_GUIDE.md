# 📊 MONITORING & LOGGING QUICKSTART

**Last Updated:** 2026-01-25

---

## OVERVIEW

Hệ thống monitoring và logging đã được triển khai đầy đủ với:
- ✅ **Prometheus**: Metrics collection
- ✅ **Grafana**: Visualization dashboards
- ✅ **Loki**: Log aggregation
- ✅ **Promtail**: Log shipping
- ✅ **Backend Metrics**: FastAPI instrumentation

---

## ACCESS URLS

### Grafana Dashboard
```
URL: http://localhost:3001
Username: admin
Password: admin123
```

### Backend Metrics Endpoint
```
URL: http://localhost:8000/metrics
Format: Prometheus text format
```

---

## DEPLOYED COMPONENTS

### Monitoring Namespace
```bash
kubectl get pods -n monitoring
```

Expected pods:
- `monitoring-grafana-xxx`: Grafana dashboard (3/3 Running)
- `prometheus-monitoring-kube-prometheus-prometheus-0`: Prometheus server (2/2 Running)
- `alertmanager-monitoring-kube-prometheus-alertmanager-0`: Alertmanager (2/2 Running)
- `monitoring-kube-prometheus-operator-xxx`: Prometheus Operator (1/1 Running)
- `monitoring-kube-state-metrics-xxx`: Kubernetes state metrics (1/1 Running)
- `monitoring-prometheus-node-exporter-xxx`: Node exporter (1/1 Running)
- `loki-0`: Loki log aggregator (1/1 Running)
- `loki-promtail-xxx`: Promtail log shipper (1/1 Running)

---

## USAGE GUIDE

### 1. Access Grafana

```bash
# Port-forward is already running at localhost:3001
# If not, run:
kubectl port-forward -n monitoring svc/monitoring-grafana 3001:80
```

Open browser: http://localhost:3001
- Login: `admin` / `admin123`

### 2. View Kubernetes Metrics

In Grafana:
1. Navigate to **Dashboards** (left sidebar)
2. Browse **Default** folder
3. Pre-installed dashboards:
   - Kubernetes / Compute Resources / Cluster
   - Kubernetes / Compute Resources / Namespace (Pods)
   - Kubernetes / Compute Resources / Node (Pods)
   - Kubernetes / Networking / Cluster
   - And many more...

### 3. View Backend API Metrics

1. In Grafana, click **Explore** (compass icon)
2. Select **Prometheus** datasource
3. Try these queries:

#### Request Rate (requests per second)
```promql
rate(http_requests_total{job="backend-monitor"}[5m])
```

#### Request Duration (p95)
```promql
histogram_quantile(0.95, 
  rate(http_request_duration_seconds_bucket{job="backend-monitor"}[5m])
)
```

#### Error Rate
```promql
rate(http_requests_total{job="backend-monitor",status=~"5.."}[5m])
```

#### Total Requests by Endpoint
```promql
sum by (handler) (http_requests_total{job="backend-monitor"})
```

### 4. Add Loki Datasource (If Not Visible)

**Loki datasource có thể chưa tự động xuất hiện sau khi deploy. Để add:**

#### Option A: Automatic Script (Recommended)
```bash
cd k8s/monitoring
chmod +x setup-loki-datasource.sh
./setup-loki-datasource.sh
```

#### Option B: Manual via Grafana UI
1. In Grafana, go to **Configuration** (⚙️ icon) → **Data sources**
2. Click **Add data source**
3. Select **Loki**
4. URL: `http://loki:3100`
5. Click **Save & test**

#### Option C: Via API
```bash
GRAFANA_POD=$(kubectl get pod -n monitoring -l app.kubernetes.io/name=grafana -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n monitoring $GRAFANA_POD -c grafana -- \
  curl -X POST http://admin:admin123@localhost:3000/api/datasources \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Loki",
    "type": "loki",
    "access": "proxy",
    "url": "http://loki:3100",
    "isDefault": false,
    "jsonData": {}
  }'
```

**Sau đó refresh Grafana UI (F5) để thấy Loki datasource.**

### 5. View Application Logs

1. In Grafana, click **Explore**
2. Select **Loki** datasource (should now be visible)
3. Try these queries:

#### All logs from backend
```logql
{namespace="phochobamien", app="backend"}
```

#### Error logs only
```logql
{namespace="phochobamien", app="backend"} |= "ERROR"
```

#### Logs from specific pod
```logql
{namespace="phochobamien", pod=~"backend-.*"}
```

#### Recent authentication logs
```logql
{namespace="phochobamien", app="backend"} |= "auth" | json
```

### 5. Create Custom Dashboard

1. In Grafana, click **Dashboards** → **New** → **New Dashboard**
2. Click **Add visualization**
3. Select **Prometheus** datasource
4. Enter a query (see examples above)
5. Customize visualization (Graph, Gauge, Stat, etc.)
6. Click **Save dashboard**

---

## MONITORING METRICS AVAILABLE

### Backend API Metrics (via /metrics endpoint)

Automatically collected by `prometheus-fastapi-instrumentator`:

- `http_requests_total`: Total HTTP requests
  - Labels: `method`, `handler`, `status`
- `http_request_duration_seconds`: Request duration histogram
  - Labels: `method`, `handler`
- `http_request_size_bytes`: Request size histogram
- `http_response_size_bytes`: Response size histogram
- `http_requests_created`: Timestamp of metric creation

### Kubernetes Metrics (via kube-state-metrics)

- Pod status, restarts, resource usage
- Deployment status
- Node metrics (CPU, memory, disk, network)
- Persistent Volume usage
- Service endpoints

### System Metrics (via node-exporter)

- CPU usage per core
- Memory usage and availability
- Disk I/O
- Network traffic
- Load average

---

## ALERTING (OPTIONAL)

Alertmanager is deployed but not configured. To set up alerts:

1. Create PrometheusRule CRD with alert definitions
2. Configure Alertmanager receivers (email, Slack, etc.)

Example alert (High CPU usage):

```yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: backend-alerts
  namespace: monitoring
spec:
  groups:
  - name: backend
    rules:
    - alert: HighCPUUsage
      expr: |
        rate(container_cpu_usage_seconds_total{
          namespace="phochobamien",
          pod=~"backend-.*"
        }[5m]) > 0.8
      for: 5m
      labels:
        severity: warning
      annotations:
        summary: "High CPU usage on backend pod"
```

---

## TROUBLESHOOTING

### Grafana not accessible
```bash
# Check Grafana pod
kubectl get pods -n monitoring | grep grafana

# Check port-forward
lsof -ti:3001

# Restart port-forward
kubectl port-forward -n monitoring svc/monitoring-grafana 3001:80
```

### Backend metrics not showing
```bash
# Check backend metrics endpoint
curl http://localhost:8000/metrics

# Check ServiceMonitor
kubectl get servicemonitor -n monitoring backend-monitor -o yaml

# Check Prometheus targets
# In Grafana: Status → Targets → Search for "backend"
```

### Loki not receiving logs
```bash
# Check Loki pod
kubectl get pods -n monitoring | grep loki

# Check Promtail pod
kubectl get pods -n monitoring | grep promtail

# Check Promtail logs
kubectl logs -n monitoring -l app=promtail
```

### No data in Prometheus
```bash
# Check Prometheus pod
kubectl get pods -n monitoring | grep prometheus

# Access Prometheus UI (optional)
kubectl port-forward -n monitoring svc/monitoring-kube-prometheus-prometheus 9090:9090
# Open http://localhost:9090
```

---

## RESOURCE USAGE

Current monitoring stack resource usage:

| Component | CPU Request | Memory Request | Storage |
|-----------|-------------|----------------|---------|
| Prometheus | ~500m | ~2Gi | 10Gi |
| Grafana | ~100m | ~200Mi | - |
| Alertmanager | ~100m | ~200Mi | - |
| Loki | ~200m | ~256Mi | 10Gi |
| Promtail | ~100m | ~128Mi | - |
| Node Exporter | ~50m | ~64Mi | - |
| Kube State Metrics | ~50m | ~64Mi | - |
| **Total** | **~1.1 CPU** | **~3Gi RAM** | **20Gi** |

---

## CLEANUP (IF NEEDED)

```bash
# Remove monitoring stack
helm uninstall monitoring -n monitoring
helm uninstall loki -n monitoring

# Remove ServiceMonitor
kubectl delete -f k8s/monitoring/01-backend-servicemonitor.yaml

# Remove namespace
kubectl delete namespace monitoring
```

---

## NEXT STEPS

1. ✅ Monitoring stack deployed
2. ✅ Backend instrumented with metrics
3. ✅ Logs aggregated by Loki
4. 📊 **Create custom dashboards** in Grafana for your use case
5. 🔔 **Set up alerts** for critical events (optional)
6. 📈 **Monitor performance** over time

---

## USEFUL COMMANDS

```bash
# Check all monitoring pods
kubectl get pods -n monitoring

# View Prometheus config
kubectl get prometheus -n monitoring

# View ServiceMonitors
kubectl get servicemonitor -n monitoring

# View Grafana service
kubectl get svc -n monitoring monitoring-grafana

# Restart Grafana
kubectl rollout restart deployment/monitoring-grafana -n monitoring

# View Loki logs
kubectl logs -n monitoring loki-0

# View Promtail logs
kubectl logs -n monitoring -l app=promtail --tail=50
```

---

## SUMMARY

✅ **Prometheus** đang thu thập metrics từ:
- Kubernetes cluster (nodes, pods, services)
- Backend API (/metrics endpoint)

✅ **Grafana** đang hiển thị:
- Default Kubernetes dashboards
- Custom queries từ Prometheus và Loki

✅ **Loki** đang thu thập logs từ:
- Tất cả pods trong cluster
- Có thể query theo namespace, app, pod

✅ **Backend** đã được instrument với:
- Request count, duration, size
- Error rate tracking
- Endpoint-level metrics

**Access:** http://localhost:3001 (admin/admin123)
