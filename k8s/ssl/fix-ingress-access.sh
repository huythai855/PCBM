#!/bin/bash
# Fix Ingress Access - Multiple methods

set -e

echo "🔧 Fixing Ingress Access..."
echo "============================"
echo ""

# Method 1: Try minikube tunnel
echo "Method 1: Starting minikube tunnel..."
echo "⚠️  Keep this terminal open!"
echo ""

# Check if tunnel is already running
if pgrep -f "minikube tunnel" > /dev/null; then
    echo "✅ minikube tunnel is already running"
    TUNNEL_PID=$(pgrep -f "minikube tunnel")
    echo "   PID: $TUNNEL_PID"
else
    echo "Starting minikube tunnel..."
    minikube tunnel &
    TUNNEL_PID=$!
    echo "   Tunnel started (PID: $TUNNEL_PID)"
    sleep 5
fi

# Wait for LoadBalancer IP
echo ""
echo "Waiting for LoadBalancer IP..."
for i in {1..10}; do
    LB_IP=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || echo "")
    if [ -n "$LB_IP" ]; then
        echo "✅ LoadBalancer IP: $LB_IP"
        break
    fi
    echo "   Attempt $i/10..."
    sleep 2
done

# Update /etc/hosts
echo ""
echo "Updating /etc/hosts..."
MINIKUBE_IP=$(minikube ip)
sudo sed -i.bak '/pcbm.local/d' /etc/hosts
sudo sed -i.bak '/keycloak.pcbm.local/d' /etc/hosts
echo "$MINIKUBE_IP  pcbm.local" | sudo tee -a /etc/hosts
echo "$MINIKUBE_IP  keycloak.pcbm.local" | sudo tee -a /etc/hosts

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Access URLs:"
echo "   http://pcbm.local"
echo "   https://pcbm.local"
echo ""
echo "⚠️  Keep minikube tunnel running!"
echo "   PID: $TUNNEL_PID"
echo "   To stop: pkill -f 'minikube tunnel'"
