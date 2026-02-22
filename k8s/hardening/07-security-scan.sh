#!/bin/bash
# Security Scanning Script using Trivy
# Scans Docker images for vulnerabilities

set -e

echo "🔍 Security Scanning with Trivy"
echo "================================"

# Check if Trivy is installed
if ! command -v trivy &> /dev/null; then
    echo "❌ Trivy is not installed. Installing..."
    # Install Trivy (macOS)
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install trivy
    else
        echo "Please install Trivy manually: https://github.com/aquasecurity/trivy"
        exit 1
    fi
fi

echo ""
echo "📦 Scanning Backend Image..."
trivy image phochobamien-backend:latest --severity HIGH,CRITICAL --exit-code 0 --format table

echo ""
echo "📦 Scanning Frontend Image..."
trivy image phochobamien-frontend:latest --severity HIGH,CRITICAL --exit-code 0 --format table

echo ""
echo "📦 Scanning PostgreSQL Image..."
trivy image postgres:15-alpine --severity HIGH,CRITICAL --exit-code 0 --format table

echo ""
echo "📦 Scanning Keycloak Image..."
trivy image keycloak/keycloak:latest --severity HIGH,CRITICAL --exit-code 0 --format table

echo ""
echo "✅ Security scan completed!"
echo ""
echo "💡 Tip: Review HIGH and CRITICAL vulnerabilities and update base images if needed."
