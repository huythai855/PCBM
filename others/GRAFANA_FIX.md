# Grafana Fix - Datasource Configuration Conflict

**Date:** 2026-01-25  
**Issue:** Grafana pod in CrashLoopBackOff  
**Status:** ✅ **FIXED**

---

## 🔍 Problem

Grafana pod was failing to start with error:
```
Datasource provisioning error: datasource.yaml config is invalid. 
Only one datasource per organization can be marked as default
```

## 🔎 Root Cause

There were **2 ConfigMaps** with label `grafana_datasource=1`, both having datasources marked as `isDefault: true`:

1. **`monitoring-kube-prometheus-grafana-datasource`**
   - Prometheus: `isDefault: true` ✅
   - Alertmanager: `isDefault: false`

2. **`loki-loki-stack`**
   - Loki: `isDefault: true` ❌ (This was the problem!)

Grafana was reading both ConfigMaps and found multiple datasources marked as default, which is not allowed.

## ✅ Solution

### 1. Removed Duplicate ConfigMap
```bash
kubectl delete configmap grafana-datasources -n monitoring
```

### 2. Updated Loki ConfigMap
Changed `loki-loki-stack` ConfigMap to set `isDefault: false`:
```bash
kubectl patch configmap loki-loki-stack -n monitoring --type merge \
  -p '{"data":{"loki-stack-datasource.yaml":"apiVersion: 1\ndatasources:\n- name: Loki\n  type: loki\n  access: proxy\n  url: \"http://loki:3100\"\n  version: 1\n  isDefault: false\n  jsonData:\n    {}\n"}}'
```

### 3. Merged Loki into Prometheus ConfigMap
Updated `monitoring-kube-prometheus-grafana-datasource` to include Loki:
```bash
kubectl patch configmap monitoring-kube-prometheus-grafana-datasource -n monitoring \
  --type merge -p '{"data":{"datasource.yaml":"..."}}'
```

### 4. Restarted Grafana Pod
```bash
kubectl delete pod -l app.kubernetes.io/name=grafana -n monitoring
```

## ✅ Result

Grafana pod is now **Running** successfully:
```
monitoring-grafana-869d567d-cm2t8    3/3     Running   0
```

## 📊 Final Datasource Configuration

After fix, Grafana has:
- **Prometheus**: `isDefault: true` ✅
- **Alertmanager**: `isDefault: false`
- **Loki**: `isDefault: false` ✅

## 🚀 Access Grafana

### Port Forward
```bash
kubectl port-forward svc/monitoring-grafana -n monitoring 3001:80
```

Then open: http://localhost:3001

**Login:**
- Username: `admin`
- Password: `admin123`

### Verify Datasources

All datasources should be available:
- ✅ Prometheus (default)
- ✅ Alertmanager
- ✅ Loki

---

## 📝 Prevention

To avoid this issue in the future:

1. **Only one datasource should be marked as `isDefault: true`**
2. **Use a single ConfigMap for datasource provisioning** (or ensure all ConfigMaps with `grafana_datasource=1` label have only one default)
3. **When adding new datasources**, check existing ConfigMaps first

---

**Status:** ✅ **RESOLVED**  
**Grafana:** ✅ **Running and Operational**
