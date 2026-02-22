#!/bin/bash
# Quick script to start ingress access
# Choose method: tunnel, nodeport, or port-forward

set -e

METHOD=${1:-tunnel}

case $METHOD in
  tunnel)
    echo "🚇 Starting minikube tunnel..."
    echo "Keep this terminal open!"
    echo ""
    echo "Access URLs:"
    echo "  http://pcbm.local"
    echo "  https://pcbm.local"
    echo "  http://keycloak.pcbm.local"
    echo ""
    echo "Press Ctrl+C to stop"
    echo ""
    minikube tunnel
    ;;
    
  nodeport)
    echo "🔌 Using NodePort access..."
    HTTP_PORT=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.spec.ports[0].nodePort}')
    HTTPS_PORT=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.spec.ports[1].nodePort}')
    MINIKUBE_IP=$(minikube ip)
    
    echo ""
    echo "Access URLs:"
    echo "  HTTP:  http://$MINIKUBE_IP:$HTTP_PORT"
    echo "  HTTPS: https://$MINIKUBE_IP:$HTTPS_PORT"
    echo ""
    echo "Or with Host header:"
    echo "  curl -H 'Host: pcbm.local' http://$MINIKUBE_IP:$HTTP_PORT"
    echo "  curl -k -H 'Host: pcbm.local' https://$MINIKUBE_IP:$HTTPS_PORT"
    ;;
    
  port-forward)
    echo "🔀 Starting port-forward..."
    echo "Keep this terminal open!"
    echo ""
    echo "Access URLs:"
    echo "  http://pcbm.local"
    echo "  https://pcbm.local"
    echo ""
    echo "Press Ctrl+C to stop"
    echo ""
    kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443
    ;;
    
  *)
    echo "Usage: $0 [tunnel|nodeport|port-forward]"
    echo ""
    echo "Methods:"
    echo "  tunnel        - minikube tunnel (recommended, allows domain access)"
    echo "  nodeport      - Show NodePort URLs"
    echo "  port-forward  - kubectl port-forward"
    exit 1
    ;;
esac
