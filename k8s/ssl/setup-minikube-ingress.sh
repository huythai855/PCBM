#!/bin/bash
# Setup Minikube Ingress Access với minikube tunnel
# Giải quyết vấn đề không thể truy cập qua domain .local

set -e

echo "🔧 Setting up Minikube Ingress Access..."
echo "========================================"
echo ""

# Check if minikube is running
if ! minikube status &> /dev/null; then
    echo "❌ Minikube is not running. Please start minikube first:"
    echo "   minikube start"
    exit 1
fi

# 1. Check if tunnel is already running
if pgrep -f "minikube tunnel" > /dev/null; then
    echo "⚠️  minikube tunnel is already running"
    read -p "Kill existing tunnel and restart? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        pkill -f "minikube tunnel"
        sleep 2
    else
        echo "Using existing tunnel..."
    fi
fi

# 2. Start minikube tunnel (background)
if ! pgrep -f "minikube tunnel" > /dev/null; then
    echo "1️⃣  Starting minikube tunnel..."
    minikube tunnel > /tmp/minikube-tunnel.log 2>&1 &
    TUNNEL_PID=$!
    echo "   Tunnel started (PID: $TUNNEL_PID)"
    echo "   Logs: /tmp/minikube-tunnel.log"
    
    # Wait for tunnel to be ready
    echo "   Waiting for tunnel to be ready..."
    sleep 5
else
    TUNNEL_PID=$(pgrep -f "minikube tunnel")
    echo "✅ minikube tunnel already running (PID: $TUNNEL_PID)"
fi

# 3. Get minikube IP
MINIKUBE_IP=$(minikube ip)
echo ""
echo "2️⃣  Minikube IP: $MINIKUBE_IP"

# 4. Check ingress status
echo ""
echo "3️⃣  Checking ingress status..."
kubectl get ingress -n phochobamien

# 5. Update /etc/hosts
echo ""
echo "4️⃣  Updating /etc/hosts..."

# Backup /etc/hosts
sudo cp /etc/hosts /etc/hosts.backup.$(date +%Y%m%d_%H%M%S)

# Remove old entries
sudo sed -i.bak '/pcbm.local/d' /etc/hosts
sudo sed -i.bak '/keycloak.pcbm.local/d' /etc/hosts

# Add new entries
echo "$MINIKUBE_IP  pcbm.local" | sudo tee -a /etc/hosts
echo "$MINIKUBE_IP  keycloak.pcbm.local" | sudo tee -a /etc/hosts

echo "   ✅ /etc/hosts updated"

# 6. Verify
echo ""
echo "5️⃣  Verifying setup..."
sleep 2

# Check ingress has address
INGRESS_ADDRESS=$(kubectl get ingress pcbm-ingress -n phochobamien -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || echo "")
if [ -n "$INGRESS_ADDRESS" ]; then
    echo "   ✅ Ingress has LoadBalancer IP: $INGRESS_ADDRESS"
else
    echo "   ⚠️  Ingress address not yet assigned (may take a few seconds)"
fi

# Test DNS
if nslookup pcbm.local &> /dev/null || getent hosts pcbm.local &> /dev/null; then
    echo "   ✅ DNS resolution working"
else
    echo "   ⚠️  DNS resolution may need a moment"
fi

echo ""
echo "🎉 Setup Complete!"
echo ""
echo "📝 Access URLs:"
echo "   HTTP:  http://pcbm.local"
echo "   HTTPS: https://pcbm.local"
echo "   Keycloak: http://keycloak.pcbm.local (or https://)"
echo ""
echo "💡 minikube tunnel is running in background (PID: $TUNNEL_PID)"
echo "   To stop: pkill -f 'minikube tunnel'"
echo "   To view logs: tail -f /tmp/minikube-tunnel.log"
echo ""
echo "⚠️  Note: Keep minikube tunnel running to access via domain!"
echo "   If you close it, you'll need to use port-forward again."
