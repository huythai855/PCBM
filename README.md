# 🏮 Phố Chợ Ba Miền - Vietnamese Handicraft Trading Game

A cultural preservation game where players trade traditional Vietnamese handicrafts from different regions, featuring authentic crafts like Bát Tràng pottery, Huế conical hats, and Southern glass paintings.

## 🎮 About the Game

Phố Chợ Ba Miền (Three Regions Market Town) is an educational trading game that:
- **Preserves Culture**: Showcases Vietnamese traditional crafts from all regions
- **Teaches Economics**: Players learn trading, crafting, and market dynamics
- **Encourages Competition**: Leaderboards for levels and net worth
- **Promotes Heritage**: Each item has cultural and historical significance

### Game Features

- 🏺 **Craft Workshops**: Order crafts with varying rarity levels
- 🏪 **Market Trading**: Buy and sell items with dynamic pricing
- 🤝 **Merchant Trading**: Exchange items with mysterious merchants
- 📊 **Leveling System**: Gain experience through transactions
- 🏆 **Rankings**: Compete on level and wealth leaderboards
- 👥 **User Roles**: Admin management panel and player features

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- React 18 + TypeScript
- Material-UI (MUI) v5
- Vite build tool
- Axios for API calls
- Zustand for state management

**Backend:**
- FastAPI (Python)
- PostgreSQL database
- JWT authentication
- RESTful API design

**Infrastructure:**
- Kubernetes (Minikube)
- Docker containers
- Nginx Ingress
- Keycloak (SSO)
- Prometheus + Grafana (Monitoring)
- Loki + Promtail (Logging)

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      NGINX INGRESS                          │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   FRONTEND   │    │   BACKEND    │    │  KEYCLOAK    │
│  React + TS  │───▶│   FastAPI    │───▶│     Auth     │
└──────────────┘    └──────┬───────┘    └──────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │  PostgreSQL  │
                    └──────────────┘

┌─────────────────────────────────────────────────────────────┐
│              MONITORING & LOGGING                            │
│  Prometheus │ Grafana │ Loki │ Promtail                     │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Option 1: Kubernetes Deployment (Recommended)

**Prerequisites:** Docker, Minikube, kubectl, Helm

```bash
# 1. Start Minikube
minikube start --cpus=4 --memory=8192

# 2. Run automated deployment
cd k8s
./deploy.sh

# 3. Configure DNS
echo "$(minikube ip) pcbm.local" | sudo tee -a /etc/hosts

# 4. Access application
open http://pcbm.local
```

📖 **Full Guide**: [K8S_QUICKSTART.md](K8S_QUICKSTART.md)

### Option 2: Docker Compose (Local Development)

```bash
# 1. Build and run
docker-compose up -d

# 2. Access application
open http://localhost
```

### Option 3: Local Development

**Backend:**
```bash
cd PhoChoBaMien
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python init_db.py
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd PCBM-frontend
npm install
npm run dev
```

## 📚 Documentation

### Getting Started
- [**Quick Start Guide**](K8S_QUICKSTART.md) - Get running in 15 minutes
- [**Deployment Guide**](DEPLOYMENT_GUIDE.md) - Complete deployment instructions
- [**Implementation Plan**](implementation-plan.md) - Project roadmap and status

### Infrastructure
- [**Kubernetes Setup**](k8s/README.md) - K8s manifests and configuration
- [**Monitoring Guide**](k8s/monitoring/README.md) - Prometheus, Grafana, Loki
- [**Authentication Guide**](k8s/keycloak/README.md) - Keycloak SSO setup

### Project Documentation
- [**Project Idea**](projects/idea.md) - Game concept and features
- [**Database Design**](projects/database_design.md) - Schema and relationships
- [**API Design (Admin)**](projects/api_design(admin).md) - Admin endpoints
- [**API Design (Player)**](projects/api_design(player).md) - Player endpoints

## 🎯 Features

### For Players
- ✅ Register and login
- ✅ View and update profile
- ✅ Craft items at workshops (Bát Tràng, Huế, etc.)
- ✅ Buy and sell on marketplace
- ✅ Trade with mysterious merchants
- ✅ Track level and experience
- ✅ View rankings (level & wealth)

### For Admins
- ✅ Manage users (view, ban, unban)
- ✅ Manage items (CRUD operations)
- ✅ View system logs and events
- ✅ Monitor analytics (DAU, MAU, net worth)
- ✅ Detect suspicious activities
- ✅ Handle support tickets
- ✅ Configure game parameters

### System Features
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ RESTful API
- ✅ Responsive UI
- ✅ Real-time updates
- ✅ Monitoring and logging
- ✅ Kubernetes orchestration

## 🔐 Default Credentials

### Admin Account
- Email: `admin@phochobamien.com`
- Password: `admin123`

### Test Player
- Email: `player1@phochobamien.com`
- Password: `player123`

### Infrastructure
- **Grafana**: admin / admin123
- **Keycloak**: admin / admin123
- **PostgreSQL**: username / password123

⚠️ **Change these in production!**

## 🛠️ Development

### Project Structure

```
PCBM/
├── PhoChoBaMien/          # Backend (FastAPI)
│   ├── app/
│   │   ├── routers/       # API endpoints
│   │   ├── models.py      # Database models
│   │   ├── auth.py        # Authentication
│   │   └── main.py        # FastAPI app
│   ├── Dockerfile
│   └── requirements.txt
├── PCBM-frontend/         # Frontend (React)
│   ├── src/
│   │   ├── api/          # API client
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   └── store/        # State management
│   ├── Dockerfile
│   └── package.json
├── k8s/                   # Kubernetes manifests
│   ├── base/             # Base application
│   ├── keycloak/         # Authentication
│   ├── monitoring/       # Observability
│   └── deploy.sh         # Deployment script
├── docker-compose.yml     # Local development
└── README.md             # This file
```

### Available Scripts

**Kubernetes:**
```bash
./k8s/deploy.sh    # Deploy full stack
./k8s/status.sh    # Check deployment status
./k8s/logs.sh      # View application logs
./k8s/cleanup.sh   # Remove all resources
```

**Backend:**
```bash
uvicorn app.main:app --reload  # Development server
python init_db.py              # Initialize database
python -m pytest               # Run tests
```

**Frontend:**
```bash
npm run dev        # Development server
npm run build      # Production build
npm run preview    # Preview production build
npm run lint       # Lint code
```

## 📊 Monitoring

### Access Grafana

```bash
# Port forward
kubectl port-forward svc/monitoring-grafana -n monitoring 3000:80

# Or use Ingress
open http://grafana.pcbm.local
```

**Available Dashboards:**
- Kubernetes Cluster Monitoring
- Application Metrics (PCBM Overview)
- PostgreSQL Database
- Log Aggregation (Loki)

### View Logs

```bash
# Using script
./k8s/logs.sh

# Or directly
kubectl logs -f -l app=backend -n phochobamien
kubectl logs -f -l app=frontend -n phochobamien
```

## 🧪 Testing

### API Testing

```bash
# Backend tests
cd PhoChoBaMien
python -m pytest

# Manual API testing
curl http://localhost:8000/health
curl http://localhost:8000/docs  # Swagger UI
```

### Frontend Testing

```bash
cd PCBM-frontend
npm run test
```

### E2E Testing

Test checklist available in [implementation-plan.md](implementation-plan.md#testing-checklist)

## 🚧 Current Status

**Phase 1: Containerization & K8s Setup** ✅ **COMPLETE**

- ✅ Backend & Frontend Dockerfiles
- ✅ Docker Compose configuration
- ✅ Kubernetes manifests
- ✅ Keycloak authentication setup
- ✅ Monitoring stack (Prometheus, Grafana, Loki)
- ✅ Deployment automation scripts

**Next Phase: Integration & Testing**
- Backend Prometheus instrumentation
- Keycloak integration with backend/frontend
- End-to-end feature testing
- Performance optimization

See [implementation-plan.md](implementation-plan.md) for detailed status.

## 🤝 Contributing

This is a personal/educational project, but suggestions are welcome!

1. Check [implementation-plan.md](implementation-plan.md) for current tasks
2. Review [projects/](projects/) for design documentation
3. Test locally before submitting changes

## 📝 License

This project is for educational purposes.

## 🙏 Acknowledgments

- Vietnamese traditional crafts and artisans
- FastAPI and React communities
- Kubernetes and Cloud Native ecosystem

## 📞 Support

For issues or questions:
1. Check documentation in [docs/](docs/)
2. Review [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
3. Check deployment status: `./k8s/status.sh`
4. View logs: `./k8s/logs.sh`

---

**Made with ❤️ to preserve Vietnamese cultural heritage**
