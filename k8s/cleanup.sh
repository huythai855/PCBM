#!/bin/bash
# Cleanup script for Phở Chợ Ba Miền Kubernetes deployment

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "=========================================="
echo "  Cleanup - Phố Chợ Ba Miền"
echo "=========================================="

echo -e "${YELLOW}WARNING: This will delete all deployed resources!${NC}"
read -p "Are you sure? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Cleanup cancelled."
    exit 0
fi

echo ""
echo "What would you like to cleanup?"
echo "1) Everything (Base + Keycloak + Monitoring)"
echo "2) Base application only"
echo "3) Keycloak only"
echo "4) Monitoring only"
read -p "Enter choice [1-4]: " choice

case $choice in
    1)
        echo -e "${YELLOW}Removing all resources...${NC}"
        helm uninstall keycloak -n phochobamien 2>/dev/null || true
        helm uninstall monitoring -n monitoring 2>/dev/null || true
        helm uninstall loki -n monitoring 2>/dev/null || true
        kubectl delete namespace phochobamien --timeout=60s 2>/dev/null || true
        kubectl delete namespace monitoring --timeout=60s 2>/dev/null || true
        minikube addons disable ingress 2>/dev/null || true
        echo -e "${GREEN}All resources removed.${NC}"
        ;;
    2)
        echo -e "${YELLOW}Removing base application...${NC}"
        kubectl delete namespace phochobamien --timeout=60s 2>/dev/null || true
        echo -e "${GREEN}Base application removed.${NC}"
        ;;
    3)
        echo -e "${YELLOW}Removing Keycloak...${NC}"
        helm uninstall keycloak -n phochobamien 2>/dev/null || true
        echo -e "${GREEN}Keycloak removed.${NC}"
        ;;
    4)
        echo -e "${YELLOW}Removing monitoring stack...${NC}"
        helm uninstall monitoring -n monitoring 2>/dev/null || true
        helm uninstall loki -n monitoring 2>/dev/null || true
        kubectl delete namespace monitoring --timeout=60s 2>/dev/null || true
        echo -e "${GREEN}Monitoring stack removed.${NC}"
        ;;
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}Cleanup complete!${NC}"
