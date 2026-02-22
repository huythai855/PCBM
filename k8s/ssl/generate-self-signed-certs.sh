#!/bin/bash
# Generate self-signed SSL certificates for local development
# No domain required - works with localhost and custom hosts

set -e

CERT_DIR="$(dirname "$0")/certs"
mkdir -p "$CERT_DIR"

echo "🔐 Generating self-signed SSL certificates..."

# Generate CA private key
openssl genrsa -out "$CERT_DIR/ca-key.pem" 2048

# Generate CA certificate
openssl req -new -x509 -nodes -days 365 \
  -key "$CERT_DIR/ca-key.pem" \
  -out "$CERT_DIR/ca-cert.pem" \
  -subj "/C=VN/ST=HCM/L=HCM/O=PCBM/OU=Dev/CN=PCBM-CA"

# Generate server private key
openssl genrsa -out "$CERT_DIR/server-key.pem" 2048

# Generate server certificate signing request
openssl req -new -key "$CERT_DIR/server-key.pem" \
  -out "$CERT_DIR/server.csr" \
  -subj "/C=VN/ST=HCM/L=HCM/O=PCBM/OU=Dev/CN=pcbm.local" \
  -config <(cat <<EOF
[req]
distinguished_name = req_distinguished_name
req_extensions = v3_req

[req_distinguished_name]

[v3_req]
basicConstraints = CA:FALSE
keyUsage = nonRepudiation, digitalSignature, keyEncipherment
subjectAltName = @alt_names

[alt_names]
DNS.1 = pcbm.local
DNS.2 = *.pcbm.local
DNS.3 = keycloak.pcbm.local
DNS.4 = grafana.pcbm.local
DNS.5 = localhost
IP.1 = 127.0.0.1
IP.2 = 192.168.49.2
EOF
)

# Sign server certificate with CA
openssl x509 -req -days 365 \
  -in "$CERT_DIR/server.csr" \
  -CA "$CERT_DIR/ca-cert.pem" \
  -CAkey "$CERT_DIR/ca-key.pem" \
  -CAcreateserial \
  -out "$CERT_DIR/server-cert.pem" \
  -extensions v3_req \
  -extfile <(cat <<EOF
[v3_req]
basicConstraints = CA:FALSE
keyUsage = nonRepudiation, digitalSignature, keyEncipherment
subjectAltName = @alt_names

[alt_names]
DNS.1 = pcbm.local
DNS.2 = *.pcbm.local
DNS.3 = keycloak.pcbm.local
DNS.4 = grafana.pcbm.local
DNS.5 = localhost
IP.1 = 127.0.0.1
IP.2 = 192.168.49.2
EOF
)

# Clean up CSR
rm "$CERT_DIR/server.csr"

echo "✅ Certificates generated successfully!"
echo ""
echo "📁 Certificates location: $CERT_DIR"
echo "   - ca-cert.pem (CA certificate)"
echo "   - server-cert.pem (Server certificate)"
echo "   - server-key.pem (Server private key)"
echo ""
echo "⚠️  Note: Browsers will show security warning for self-signed certs."
echo "   Click 'Advanced' → 'Proceed to pcbm.local' to continue."
echo ""
echo "💡 For production, use cert-manager with Let's Encrypt (requires real domain)."
