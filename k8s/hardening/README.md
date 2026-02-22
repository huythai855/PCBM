# Phase 5: Hardening & Optimization

This directory contains security, performance, and reliability configurations for the Phố Chợ Ba Miền Kubernetes deployment.

## 📋 Contents

### Security (5.1)

1. **01-network-policies.yaml** - Network Policies
   - Restricts pod-to-pod traffic
   - Backend: Only accepts traffic from frontend, monitoring, and ingress
   - Frontend: Only accepts traffic from ingress
   - PostgreSQL: Only accepts traffic from backend and Keycloak
   - Keycloak: Only accepts traffic from ingress and backend

2. **02-rbac.yaml** - RBAC (Role-Based Access Control)
   - ServiceAccounts for each component
   - Minimal permissions (least privilege principle)
   - Roles and RoleBindings for each service

3. **06-rate-limiting.yaml** - Enhanced Rate Limiting
   - Per-IP rate limiting
   - Backend API rate limiting (20 RPS, 200 RPM)
   - Security headers
   - Timeout configurations

4. **07-security-scan.sh** - Security Scanning Script
   - Uses Trivy to scan Docker images
   - Scans all images for HIGH and CRITICAL vulnerabilities

### Performance (5.2)

1. **03-hpa.yaml** - Horizontal Pod Autoscaler
   - Backend: Scales 2-10 replicas based on CPU (70%) and Memory (80%)
   - Frontend: Scales 2-10 replicas based on CPU (70%) and Memory (80%)
   - Configurable scale-up/down policies

### Reliability (5.3)

1. **04-pod-disruption-budget.yaml** - Pod Disruption Budget
   - Ensures minimum 1 pod available during disruptions
   - Applied to backend, frontend, postgres, and keycloak

2. **05-postgres-backup.yaml** - PostgreSQL Backup Strategy
   - CronJob for daily backups at 2 AM
   - Manual backup job for on-demand backups
   - Retains last 7 days of backups
   - 5Gi PVC for backup storage

## 🚀 Deployment

### Apply All Hardening Configurations

```bash
# Apply all hardening configurations
kubectl apply -f k8s/hardening/

# Verify Network Policies
kubectl get networkpolicies -n phochobamien

# Verify RBAC
kubectl get serviceaccounts,roles,rolebindings -n phochobamien

# Verify HPA
kubectl get hpa -n phochobamien

# Verify PDB
kubectl get pdb -n phochobamien

# Verify Backup CronJob
kubectl get cronjob -n phochobamien
```

### Update Existing Deployments

After applying RBAC, you need to update deployments to use ServiceAccounts:

```bash
# Update backend deployment
kubectl patch deployment backend -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"backend-service-account"}}}}'

# Update frontend deployment
kubectl patch deployment frontend -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"frontend-service-account"}}}}'

# Update postgres statefulset
kubectl patch statefulset postgres -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"postgres-service-account"}}}}'

# Update keycloak deployment (if using direct manifest)
kubectl patch deployment keycloak -n phochobamien -p '{"spec":{"template":{"spec":{"serviceAccountName":"keycloak-service-account"}}}}'
```

### Run Security Scan

```bash
# Make script executable
chmod +x k8s/hardening/07-security-scan.sh

# Run security scan
./k8s/hardening/07-security-scan.sh
```

### Manual Backup

```bash
# Trigger manual backup
kubectl create job --from=cronjob/postgres-backup postgres-backup-manual-$(date +%s) -n phochobamien

# Check backup status
kubectl get jobs -n phochobamien

# List backups
kubectl exec -it deployment/postgres-backup -n phochobamien -- ls -lh /backup
```

## ⚠️ Important Notes

### Network Policies

- Network Policies require a CNI plugin that supports NetworkPolicy (e.g., Calico, Cilium)
- Minikube with default CNI may not support NetworkPolicy
- To enable NetworkPolicy in Minikube:
  ```bash
  minikube start --network-plugin=cni --cni=calico
  ```

### Secrets Encryption

- For production, enable encryption at rest for etcd
- Consider using external secret management (e.g., HashiCorp Vault, AWS Secrets Manager)
- Rotate secrets regularly

### Connection Pooling

- PostgreSQL connection pooling should be configured in the backend application
- Consider using PgBouncer for connection pooling at the database level

### Redis Cache (Optional)

- Redis can be added for caching frequently accessed data
- Reduces database load and improves response times
- Not included in this phase but can be added later

## 📊 Monitoring

After applying HPA, monitor scaling behavior:

```bash
# Watch HPA status
kubectl get hpa -n phochobamien -w

# Describe HPA to see scaling events
kubectl describe hpa backend-hpa -n phochobamien
kubectl describe hpa frontend-hpa -n phochobamien
```

## 🔧 Troubleshooting

### Network Policies Blocking Traffic

If Network Policies are too restrictive:

```bash
# Temporarily disable Network Policies
kubectl delete networkpolicies --all -n phochobamien

# Or adjust policies to be less restrictive
```

### HPA Not Scaling

Check if metrics-server is installed:

```bash
kubectl get deployment metrics-server -n kube-system
```

If not installed in Minikube:

```bash
minikube addons enable metrics-server
```

### Backup Failures

Check backup job logs:

```bash
kubectl logs -l job-name=postgres-backup-manual -n phochobamien
```

## ✅ Checklist

- [ ] Network Policies applied and tested
- [ ] RBAC configured and ServiceAccounts assigned
- [ ] HPA working and scaling correctly
- [ ] Pod Disruption Budgets applied
- [ ] Backup CronJob running successfully
- [ ] Security scan completed (no critical vulnerabilities)
- [ ] Rate limiting tested
- [ ] All deployments updated with ServiceAccounts
