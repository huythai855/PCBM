#!/bin/bash
# Port-forward Ingress Controller để truy cập qua domain
# Giải pháp chắc chắn hoạt động với Minikube

set -e

echo "🔀 Starting Ingress Port-Forward..."
echo "===================================="
echo ""
echo "⚠️  Keep this terminal open!"
echo ""
echo "This will forward:"
echo "  localhost:80  → ingress-nginx:80"
echo "  localhost:443 → ingress-nginx:443"
echo ""
echo "After this starts, you can access:"
echo "  http://pcbm.local"
echo "  https://pcbm.local"
echo "  http://keycloak.pcbm.local"
echo ""
echo "Press Ctrl+C to stop"
echo ""

kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443
