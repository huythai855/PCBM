#!/bin/bash
# Log viewer script for Phố Chợ Ba Miền

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "=========================================="
echo "  Logs - Phố Chợ Ba Miền"
echo "=========================================="
echo ""

echo "Select component to view logs:"
echo "1) Backend"
echo "2) Frontend"
echo "3) PostgreSQL"
echo "4) Keycloak"
echo "5) All (phochobamien namespace)"
read -p "Enter choice [1-5]: " choice

case $choice in
    1)
        echo -e "${YELLOW}Backend logs (follow mode):${NC}"
        kubectl logs -f -l app=backend -n phochobamien --tail=100
        ;;
    2)
        echo -e "${YELLOW}Frontend logs (follow mode):${NC}"
        kubectl logs -f -l app=frontend -n phochobamien --tail=100
        ;;
    3)
        echo -e "${YELLOW}PostgreSQL logs (follow mode):${NC}"
        kubectl logs -f statefulset/postgres -n phochobamien --tail=100
        ;;
    4)
        echo -e "${YELLOW}Keycloak logs (follow mode):${NC}"
        kubectl logs -f -l app.kubernetes.io/name=keycloak -n phochobamien --tail=100
        ;;
    5)
        echo -e "${YELLOW}All pods in phochobamien namespace:${NC}"
        kubectl logs -f --all-containers=true -n phochobamien --tail=100
        ;;
    *)
        echo "Invalid choice"
        exit 1
        ;;
esac
