# Keycloak Setup for Phố Chợ Ba Miền

## Prerequisites

1. Helm installed
2. Minikube running
3. Base application deployed (PostgreSQL, Backend, Frontend)

## Installation Steps

### 1. Add Bitnami Helm Repository

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
```

### 2. Install Keycloak

```bash
helm install keycloak bitnami/keycloak \
  -n phochobamien \
  -f k8s/keycloak/01-keycloak-values.yaml
```

### 3. Wait for Keycloak to be Ready

```bash
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=keycloak -n phochobamien --timeout=300s
```

### 4. Access Keycloak Admin Console

#### Option A: Port Forward

```bash
kubectl port-forward svc/keycloak -n phochobamien 8080:8080
```

Then open: http://localhost:8080

#### Option B: Ingress (if enabled)

Add to `/etc/hosts`:
```
<minikube-ip> keycloak.pcbm.local
```

Then open: http://keycloak.pcbm.local

### 5. Login to Admin Console

- Username: `admin`
- Password: `admin123`

### 6. Import Realm Configuration

1. In Keycloak Admin Console, click on "Add Realm"
2. Click "Select file" and choose `k8s/keycloak/02-keycloak-realm-config.json`
3. Click "Create"

Alternatively, use REST API:

```bash
# Get admin token
ADMIN_TOKEN=$(curl -X POST "http://localhost:8080/realms/master/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin" \
  -d "password=admin123" \
  -d "grant_type=password" \
  -d "client_id=admin-cli" | jq -r '.access_token')

# Import realm
curl -X POST "http://localhost:8080/admin/realms" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d @k8s/keycloak/02-keycloak-realm-config.json
```

## Test Users

After realm import, these users are available:

### Admin User
- Email: `admin@phochobamien.com`
- Password: `admin123`
- Role: `admin`

### Player User
- Email: `player1@phochobamien.com`
- Password: `player123`
- Role: `player`

## Integration with Backend

### 1. Install Python Dependencies

Add to `requirements.txt`:
```
python-keycloak>=3.0.0
```

### 2. Configure Backend

Update environment variables in ConfigMap:

```yaml
KEYCLOAK_SERVER_URL: "http://keycloak:8080"
KEYCLOAK_REALM: "phochobamien"
KEYCLOAK_CLIENT_ID: "phochobamien-backend"
KEYCLOAK_CLIENT_SECRET: "backend-client-secret-change-in-production"
```

### 3. Update Backend Code

See implementation guide in backend documentation.

## Integration with Frontend

### 1. Install Dependencies

```bash
cd PCBM-frontend
npm install keycloak-js
```

### 2. Configure Frontend

Update `src/config/keycloak.ts` with:

```typescript
export const keycloakConfig = {
  url: 'http://keycloak.pcbm.local',
  realm: 'phochobamien',
  clientId: 'phochobamien-frontend',
};
```

## Troubleshooting

### Keycloak not starting

Check logs:
```bash
kubectl logs -f -l app.kubernetes.io/name=keycloak -n phochobamien
```

### Cannot access Keycloak

Check service:
```bash
kubectl get svc keycloak -n phochobamien
kubectl describe ingress pcbm-ingress -n phochobamien
```

### Database connection issues

Check PostgreSQL is running:
```bash
kubectl get pods -l app=postgres -n phochobamien
```

## Uninstall

```bash
helm uninstall keycloak -n phochobamien
```
