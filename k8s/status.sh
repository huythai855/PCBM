#!/bin/bash
# Status check script for Phố Chợ Ba Miền

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "=========================================="
echo "  Status - Phố Chợ Ba Miền"
echo "=========================================="
echo ""

# Check Minikube
echo -e "${YELLOW}Minikube Status:${NC}"
if minikube status &> /dev/null; then
    echo -e "${GREEN}✓ Minikube is running${NC}"
    echo "  IP: $(minikube ip)"
else
    echo -e "${RED}✗ Minikube is not running${NC}"
    exit 1
fi
echo ""

# Check Base Application
echo -e "${YELLOW}Base Application (namespace: phochobamien):${NC}"
if kubectl get namespace phochobamien &> /dev/null; then
    kubectl get pods -n phochobamien -o wide
    echo ""
    echo "Services:"
    kubectl get svc -n phochobamien
else
    echo -e "${RED}✗ Namespace phochobamien not found${NC}"
fi
echo ""

# Check Ingress
echo -e "${YELLOW}Ingress:${NC}"
if kubectl get ingress -n phochobamien &> /dev/null; then
    kubectl get ingress -n phochobamien
else
    echo -e "${RED}✗ No ingress found${NC}"
fi
echo ""

# Check Keycloak
echo -e "${YELLOW}Keycloak:${NC}"
if helm list -n phochobamien | grep -q keycloak; then
    kubectl get pods -l app.kubernetes.io/name=keycloak -n phochobamien
else
    echo -e "${RED}✗ Keycloak not installed${NC}"
fi
echo ""

# Check Monitoring
echo -e "${YELLOW}Monitoring (namespace: monitoring):${NC}"
if kubectl get namespace monitoring &> /dev/null; then
    echo "Prometheus Stack:"
    kubectl get pods -n monitoring -l app.kubernetes.io/part-of=kube-prometheus-stack
    echo ""
    echo "Loki Stack:"
    kubectl get pods -n monitoring -l app=loki
else
    echo -e "${RED}✗ Namespace monitoring not found${NC}"
fi
echo ""

# Resource Usage
echo -e "${YELLOW}Resource Usage:${NC}"
echo "Nodes:"
kubectl top nodes 2>/dev/null || echo "Metrics not available (install metrics-server)"
echo ""
echo "Pods (phochobamien):"
kubectl top pods -n phochobamien 2>/dev/null || echo "Metrics not available"
echo ""

# URLs
echo "=========================================="
echo -e "${GREEN}Access URLs:${NC}"
MINIKUBE_IP=$(minikube ip)
echo "Add to /etc/hosts:"
echo "  $MINIKUBE_IP pcbm.local"
echo "  $MINIKUBE_IP grafana.pcbm.local"
echo "  $MINIKUBE_IP keycloak.pcbm.local"
echo ""
echo "URLs:"
echo "  Frontend:  http://pcbm.local"
echo "  Backend:   http://pcbm.local/api"
echo "  Grafana:   http://grafana.pcbm.local"
echo "  Keycloak:  http://keycloak.pcbm.local"
echo "=========================================="
