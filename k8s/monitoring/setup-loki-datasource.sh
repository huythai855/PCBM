#!/bin/bash
# Script to add Loki datasource to Grafana
# This is needed because ConfigMap approach doesn't always work

set -e

echo "Adding Loki datasource to Grafana..."

GRAFANA_POD=$(kubectl get pod -n monitoring -l app.kubernetes.io/name=grafana -o jsonpath='{.items[0].metadata.name}')

if [ -z "$GRAFANA_POD" ]; then
    echo "Error: Grafana pod not found"
    exit 1
fi

echo "Found Grafana pod: $GRAFANA_POD"

# Wait for Grafana to be ready
echo "Waiting for Grafana to be ready..."
kubectl wait --for=condition=ready pod/$GRAFANA_POD -n monitoring --timeout=120s

# Add Loki datasource via API
echo "Adding Loki datasource..."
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
  }' 2>/dev/null | grep -q "Datasource added" && echo "✅ Loki datasource added successfully!" || echo "⚠️  Loki datasource may already exist or error occurred"

echo ""
echo "✅ Setup complete! Refresh Grafana UI to see Loki datasource."
echo "   URL: http://localhost:3001"
echo "   Username: admin"
echo "   Password: admin123"
