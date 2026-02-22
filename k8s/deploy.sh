#!/bin/bash
# Deployment script for Phố Chợ Ba Miền on Kubernetes

set -e

echo "=========================================="
echo "  Phố Chợ Ba Miền - K8s Deployment"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
check_prerequisites() {
    echo -e "${YELLOW}Checking prerequisites...${NC}"
    
    if ! command -v kubectl &> /dev/null; then
        echo -e "${RED}kubectl not found. Please install kubectl.${NC}"
        exit 1
    fi
    
    if ! command -v helm &> /dev/null; then
        echo -e "${RED}helm not found. Please install helm.${NC}"
        exit 1
    fi
    
    if ! command -v minikube &> /dev/null; then
        echo -e "${RED}minikube not found. Please install minikube.${NC}"
        exit 1
    fi
    
    if ! minikube status &> /dev/null; then
        echo -e "${RED}Minikube is not running. Please start minikube first.${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}All prerequisites met.${NC}"
}

# Build Docker images
build_images() {
    echo -e "${YELLOW}Building Docker images...${NC}"
    
    # Use minikube's Docker daemon
    eval $(minikube docker-env)
    
    # Get the project root directory (parent of k8s/)
    PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
    
    # Build backend
    echo "Building backend image..."
    docker build -t phochobamien-backend:latest "$PROJECT_ROOT/PhoChoBaMien"
    
    # Build frontend
    echo "Building frontend image..."
    docker build -t phochobamien-frontend:latest "$PROJECT_ROOT/PCBM-frontend"
    
    echo -e "${GREEN}Docker images built successfully.${NC}"
}

# Deploy base application
deploy_base() {
    echo -e "${YELLOW}Deploying base application...${NC}"
    
    # Get the k8s directory
    K8S_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    
    # Create namespace
    kubectl apply -f "$K8S_DIR/base/00-namespace.yaml"
    
    # Apply secrets and configmaps
    kubectl apply -f "$K8S_DIR/base/01-secrets.yaml"
    kubectl apply -f "$K8S_DIR/base/02-configmap.yaml"
    
    # Deploy PostgreSQL
    kubectl apply -f "$K8S_DIR/base/03-postgres-pvc.yaml"
    kubectl apply -f "$K8S_DIR/base/04-postgres-statefulset.yaml"
    kubectl apply -f "$K8S_DIR/base/05-postgres-service.yaml"
    
    echo "Waiting for PostgreSQL to be ready..."
    kubectl wait --for=condition=ready pod -l app=postgres -n phochobamien --timeout=300s
    
    # Deploy Backend
    kubectl apply -f "$K8S_DIR/base/06-backend-deployment.yaml"
    kubectl apply -f "$K8S_DIR/base/07-backend-service.yaml"
    
    echo "Waiting for backend to be ready..."
    kubectl wait --for=condition=ready pod -l app=backend -n phochobamien --timeout=300s
    
    # Deploy Frontend
    kubectl apply -f "$K8S_DIR/base/08-frontend-deployment.yaml"
    kubectl apply -f "$K8S_DIR/base/09-frontend-service.yaml"
    
    echo "Waiting for frontend to be ready..."
    kubectl wait --for=condition=ready pod -l app=frontend -n phochobamien --timeout=300s
    
    echo -e "${GREEN}Base application deployed successfully.${NC}"
}

# Deploy Ingress
deploy_ingress() {
    echo -e "${YELLOW}Deploying Ingress...${NC}"
    
    # Get the k8s directory
    K8S_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    
    # Enable ingress addon
    minikube addons enable ingress
    
    # Wait for ingress controller
    kubectl wait --namespace ingress-nginx \
      --for=condition=ready pod \
      --selector=app.kubernetes.io/component=controller \
      --timeout=300s
    
    # Deploy ingress
    kubectl apply -f "$K8S_DIR/base/10-ingress.yaml"
    
    echo -e "${GREEN}Ingress deployed successfully.${NC}"
}

# Deploy Keycloak
deploy_keycloak() {
    echo -e "${YELLOW}Deploying Keycloak...${NC}"
    
    # Get the k8s directory
    K8S_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    
    # Keycloak is deployed via direct manifest, not Helm
    # Skip Helm repo setup for Keycloak
    
    # Deploy Keycloak using direct manifest (more reliable than Helm)
    kubectl apply -f "$K8S_DIR/keycloak/03-keycloak-direct.yaml"
    
    echo "Waiting for Keycloak to be ready..."
    kubectl wait --for=condition=ready pod -l app=keycloak -n phochobamien --timeout=300s
    
    echo -e "${GREEN}Keycloak deployed successfully.${NC}"
    echo -e "${YELLOW}Note: Realm config is auto-imported from $K8S_DIR/keycloak/02-keycloak-realm-config.json${NC}"
}

# Deploy Monitoring
deploy_monitoring() {
    echo -e "${YELLOW}Deploying Monitoring stack...${NC}"
    
    # Get the k8s directory
    K8S_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    
    # Create monitoring namespace
    kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -
    
    # Add helm repos (with TLS skip if needed)
    helm repo add prometheus-community https://prometheus-community.github.io/helm-charts --insecure-skip-tls-verify 2>/dev/null || \
    helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
    helm repo add grafana https://grafana.github.io/helm-charts --insecure-skip-tls-verify 2>/dev/null || \
    helm repo add grafana https://grafana.github.io/helm-charts
    helm repo update
    
    # Install Prometheus + Grafana
    if [ -f "$K8S_DIR/monitoring/01-prometheus-values.yaml" ]; then
        helm upgrade --install monitoring prometheus-community/kube-prometheus-stack \
          -n monitoring \
          -f "$K8S_DIR/monitoring/01-prometheus-values.yaml" \
          --set prometheus.prometheusSpec.serviceMonitorSelectorNilUsesHelmValues=false \
          --set grafana.adminPassword=admin123 \
          --set prometheus.prometheusSpec.retention=7d \
          --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.resources.requests.storage=10Gi \
          --wait
    else
        helm upgrade --install monitoring prometheus-community/kube-prometheus-stack \
          -n monitoring \
          --set prometheus.prometheusSpec.serviceMonitorSelectorNilUsesHelmValues=false \
          --set grafana.adminPassword=admin123 \
          --set prometheus.prometheusSpec.retention=7d \
          --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.resources.requests.storage=10Gi \
          --wait
    fi
    
    # Install Loki
    helm upgrade --install loki grafana/loki-stack \
      -n monitoring \
      --set promtail.enabled=true \
      --set loki.persistence.enabled=true \
      --set loki.persistence.size=10Gi \
      --set grafana.enabled=false \
      --wait
    
    # Deploy ServiceMonitor for backend metrics
    kubectl apply -f "$K8S_DIR/monitoring/01-backend-servicemonitor.yaml"
    
    # Wait for Grafana to be ready before adding datasource
    echo "Waiting for Grafana to be ready..."
    kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=grafana -n monitoring --timeout=300s
    
    # Add Loki datasource to Grafana
    echo "Adding Loki datasource to Grafana..."
    if [ -f "$K8S_DIR/monitoring/setup-loki-datasource.sh" ]; then
        chmod +x "$K8S_DIR/monitoring/setup-loki-datasource.sh"
        "$K8S_DIR/monitoring/setup-loki-datasource.sh"
    else
        echo -e "${YELLOW}Warning: setup-loki-datasource.sh not found. Add Loki datasource manually.${NC}"
    fi
    
    echo -e "${GREEN}Monitoring stack deployed successfully.${NC}"
}

# Show access information
show_info() {
    echo ""
    echo "=========================================="
    echo "  Deployment Complete!"
    echo "=========================================="
    echo ""
    
    MINIKUBE_IP=$(minikube ip)
    
    echo -e "${GREEN}Application Access:${NC}"
    echo "1. Add to /etc/hosts:"
    echo "   $MINIKUBE_IP pcbm.local"
    echo "   $MINIKUBE_IP grafana.pcbm.local"
    echo "   $MINIKUBE_IP keycloak.pcbm.local"
    echo ""
    echo "2. Access URLs:"
    echo "   Frontend:  http://pcbm.local"
    echo "   Backend:   http://pcbm.local/api"
    echo "   Keycloak:  http://keycloak.pcbm.local"
    echo "   Grafana:   http://grafana.pcbm.local"
    echo ""
    echo -e "${YELLOW}Or use port-forward:${NC}"
    echo "   kubectl port-forward svc/frontend -n phochobamien 3000:80"
    echo "   kubectl port-forward svc/backend -n phochobamien 8000:8000"
    echo "   kubectl port-forward svc/keycloak -n phochobamien 8080:8080"
    echo "   kubectl port-forward -n monitoring svc/monitoring-grafana 3001:80"
    echo ""
    echo -e "${YELLOW}Note: After deployment, run this to add Loki datasource:${NC}"
    echo "   ./k8s/monitoring/setup-loki-datasource.sh"
    echo ""
    echo -e "${GREEN}Default Credentials:${NC}"
    echo "   Grafana:  admin / admin123"
    echo "   Keycloak: admin / admin123"
    echo ""
    echo "=========================================="
}

# Deploy Hardening & Optimization
deploy_hardening() {
    echo -e "${YELLOW}Deploying Hardening & Optimization (Phase 5)...${NC}"
    
    # Get the k8s directory
    K8S_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    
    # Check if hardening directory exists
    if [ ! -d "$K8S_DIR/hardening" ]; then
        echo -e "${RED}Hardening directory not found. Skipping...${NC}"
        return
    fi
    
    # Use hardening deploy script if available
    if [ -f "$K8S_DIR/hardening/deploy.sh" ]; then
        echo "Using hardening deployment script..."
        bash "$K8S_DIR/hardening/deploy.sh"
    else
        echo "Applying hardening configurations manually..."
        kubectl apply -f "$K8S_DIR/hardening/"
    fi
    
    echo -e "${GREEN}Hardening & Optimization deployed successfully.${NC}"
}

# Main deployment flow
main() {
    echo "What would you like to deploy?"
    echo "1) Full stack (Base + Keycloak + Monitoring + Hardening)"
    echo "2) Base only (PostgreSQL + Backend + Frontend + Ingress)"
    echo "3) Keycloak only"
    echo "4) Monitoring only"
    echo "5) Hardening & Optimization (Phase 5)"
    echo "6) Build Docker images only"
    read -p "Enter choice [1-6]: " choice
    
    check_prerequisites
    
    case $choice in
        1)
            build_images
            deploy_base
            deploy_ingress
            deploy_keycloak
            deploy_monitoring
            deploy_hardening
            ;;
        2)
            build_images
            deploy_base
            deploy_ingress
            ;;
        3)
            deploy_keycloak
            ;;
        4)
            deploy_monitoring
            ;;
        5)
            deploy_hardening
            ;;
        6)
            build_images
            ;;
        *)
            echo -e "${RED}Invalid choice${NC}"
            exit 1
            ;;
    esac
    
    show_info
}

main
