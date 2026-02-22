#!/bin/bash
# Deploy Phase 5: Hardening & Optimization configurations

set -e

echo "🛡️  Deploying Phase 5: Hardening & Optimization"
echo "================================================"

NAMESPACE="phochobamien"
HARDENING_DIR="$(dirname "$0")"

# Check if namespace exists
if ! kubectl get namespace "$NAMESPACE" &> /dev/null; then
    echo "❌ Namespace $NAMESPACE does not exist. Please deploy base application first."
    exit 1
fi

echo ""
echo "1️⃣  Deploying RBAC (ServiceAccounts, Roles, RoleBindings)..."
kubectl apply -f "$HARDENING_DIR/02-rbac.yaml"
echo "✅ RBAC deployed"

echo ""
echo "2️⃣  Updating deployments to use ServiceAccounts..."
kubectl patch deployment backend -n "$NAMESPACE" -p '{"spec":{"template":{"spec":{"serviceAccountName":"backend-service-account","terminationGracePeriodSeconds":30}}}}' || echo "⚠️  Backend deployment update skipped (may already be updated)"
kubectl patch deployment frontend -n "$NAMESPACE" -p '{"spec":{"template":{"spec":{"serviceAccountName":"frontend-service-account","terminationGracePeriodSeconds":30}}}}' || echo "⚠️  Frontend deployment update skipped (may already be updated)"
kubectl patch statefulset postgres -n "$NAMESPACE" -p '{"spec":{"template":{"spec":{"serviceAccountName":"postgres-service-account","terminationGracePeriodSeconds":30}}}}' || echo "⚠️  Postgres statefulset update skipped (may already be updated)"

# Check if keycloak deployment exists
if kubectl get deployment keycloak -n "$NAMESPACE" &> /dev/null; then
    kubectl patch deployment keycloak -n "$NAMESPACE" -p '{"spec":{"template":{"spec":{"serviceAccountName":"keycloak-service-account","terminationGracePeriodSeconds":30}}}}' || echo "⚠️  Keycloak deployment update skipped"
fi

echo "✅ Deployments updated"

echo ""
echo "3️⃣  Deploying Network Policies..."
echo "⚠️  Note: Network Policies require a CNI plugin that supports NetworkPolicy (e.g., Calico, Cilium)"
echo "⚠️  Minikube with default CNI may not support NetworkPolicy"
read -p "Continue with Network Policies? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    kubectl apply -f "$HARDENING_DIR/01-network-policies.yaml"
    echo "✅ Network Policies deployed"
else
    echo "⏭️  Network Policies skipped"
fi

echo ""
echo "4️⃣  Deploying Horizontal Pod Autoscaler (HPA)..."
# Check if metrics-server is available
if kubectl get deployment metrics-server -n kube-system &> /dev/null || kubectl get apiservice v1beta1.metrics.k8s.io &> /dev/null; then
    kubectl apply -f "$HARDENING_DIR/03-hpa.yaml"
    echo "✅ HPA deployed"
else
    echo "⚠️  Metrics-server not found. HPA requires metrics-server."
    echo "   To enable in Minikube: minikube addons enable metrics-server"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        kubectl apply -f "$HARDENING_DIR/03-hpa.yaml"
        echo "✅ HPA deployed (will work after metrics-server is enabled)"
    else
        echo "⏭️  HPA skipped"
    fi
fi

echo ""
echo "5️⃣  Deploying Pod Disruption Budgets (PDB)..."
kubectl apply -f "$HARDENING_DIR/04-pod-disruption-budget.yaml"
echo "✅ PDB deployed"

echo ""
echo "6️⃣  Deploying PostgreSQL Backup Strategy..."
kubectl apply -f "$HARDENING_DIR/05-postgres-backup.yaml"
echo "✅ Backup strategy deployed"

echo ""
echo "7️⃣  Updating Ingress with Rate Limiting..."
kubectl apply -f "$HARDENING_DIR/06-rate-limiting.yaml"
echo "✅ Rate limiting configured"

echo ""
echo "📊 Verifying deployment..."
echo ""
echo "ServiceAccounts:"
kubectl get serviceaccounts -n "$NAMESPACE" | grep -E "backend|frontend|postgres|keycloak" || echo "None found"

echo ""
echo "Network Policies:"
kubectl get networkpolicies -n "$NAMESPACE" 2>/dev/null || echo "None found or not supported"

echo ""
echo "HPA:"
kubectl get hpa -n "$NAMESPACE" 2>/dev/null || echo "None found"

echo ""
echo "PDB:"
kubectl get pdb -n "$NAMESPACE" 2>/dev/null || echo "None found"

echo ""
echo "Backup CronJob:"
kubectl get cronjob -n "$NAMESPACE" 2>/dev/null || echo "None found"

echo ""
echo "✅ Phase 5: Hardening & Optimization deployment completed!"
echo ""
echo "📝 Next steps:"
echo "   1. Run security scan: ./k8s/hardening/07-security-scan.sh"
echo "   2. Monitor HPA: kubectl get hpa -n $NAMESPACE -w"
echo "   3. Test rate limiting by making multiple requests"
echo "   4. Verify backups: kubectl get cronjob postgres-backup -n $NAMESPACE"
