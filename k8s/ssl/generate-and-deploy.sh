#!/bin/bash
# Generate self-signed certificates and deploy to Kubernetes
# This script does everything: generate certs → create secrets → update ingress

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CERT_DIR="$SCRIPT_DIR/certs"
NAMESPACE="phochobamien"

echo "🔐 SSL Certificate Setup for Local Development"
echo "=============================================="
echo ""

# Step 1: Generate certificates
echo "1️⃣  Generating self-signed certificates..."
bash "$SCRIPT_DIR/generate-self-signed-certs.sh"

# Step 2: Create Kubernetes secrets
echo ""
echo "2️⃣  Creating Kubernetes TLS secrets..."

# Encode certificates to base64
CERT_B64=$(cat "$CERT_DIR/server-cert.pem" | base64 | tr -d '\n')
KEY_B64=$(cat "$CERT_DIR/server-key.pem" | base64 | tr -d '\n')

# Create secret YAML
cat > "$SCRIPT_DIR/01-tls-secret-generated.yaml" <<EOF
apiVersion: v1
kind: Secret
metadata:
  name: pcbm-tls-secret
  namespace: $NAMESPACE
type: kubernetes.io/tls
data:
  tls.crt: $CERT_B64
  tls.key: $KEY_B64
---
apiVersion: v1
kind: Secret
metadata:
  name: keycloak-tls-secret
  namespace: $NAMESPACE
type: kubernetes.io/tls
data:
  tls.crt: $CERT_B64
  tls.key: $KEY_B64
EOF

# Apply secrets
kubectl apply -f "$SCRIPT_DIR/01-tls-secret-generated.yaml"

echo "✅ TLS secrets created successfully!"
echo ""

# Step 3: Update Ingress to use TLS
echo "3️⃣  Updating Ingress to use TLS..."

# Update main ingress
kubectl patch ingress pcbm-ingress -n "$NAMESPACE" --type merge -p '{
  "metadata": {
    "annotations": {
      "nginx.ingress.kubernetes.io/ssl-redirect": "true",
      "nginx.ingress.kubernetes.io/force-ssl-redirect": "true"
    }
  },
  "spec": {
    "tls": [{
      "hosts": ["pcbm.local"],
      "secretName": "pcbm-tls-secret"
    }]
  }
}'

# Update Keycloak ingress
kubectl patch ingress keycloak -n "$NAMESPACE" --type merge -p '{
  "metadata": {
    "annotations": {
      "nginx.ingress.kubernetes.io/ssl-redirect": "true",
      "nginx.ingress.kubernetes.io/force-ssl-redirect": "true"
    }
  },
  "spec": {
    "tls": [{
      "hosts": ["keycloak.pcbm.local"],
      "secretName": "keycloak-tls-secret"
    }]
  }
}'

echo "✅ Ingress updated to use TLS!"
echo ""

echo "🎉 SSL Setup Complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Add to /etc/hosts (if not already):"
echo "      192.168.49.2  pcbm.local"
echo "      192.168.49.2  keycloak.pcbm.local"
echo ""
echo "   2. Access via HTTPS:"
echo "      https://pcbm.local"
echo "      https://keycloak.pcbm.local"
echo ""
echo "   3. Browser will show security warning (self-signed cert)"
echo "      Click 'Advanced' → 'Proceed to pcbm.local'"
echo ""
echo "💡 For production, use cert-manager with Let's Encrypt (see README.md)"
