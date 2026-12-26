# DevOps Capstone Project: Containerized 3-Tier App on AWS EC2

A production-style 3-tier web application containerized with **Docker**, orchestrated with **Docker Compose**, and deployed on **AWS EC2** with network isolation, persistent storage, health checks, and structured logging.

## Architecture
```text
[ User Browser ]
       │  HTTP (Port 80)
       ▼
┌──────────────────────────────┐
│   Frontend (Nginx Reverse    │  <-- frontend-net
│   Proxy + Static Web UI)     │
└──────────────┬───────────────┘
               │  /api/*
               ▼
┌──────────────────────────────┐
│   Backend (Node.js / Express │  <-- frontend-net + backend-net
│   REST API + /health check)  │
└──────────────┬───────────────┘
               │  TCP 5432
               ▼
┌──────────────────────────────┐
│   Database (PostgreSQL 16)   │  <-- backend-net (Isolated)
│   Volume: pgdata             │
└──────────────────────────────┘
```

## Key DevOps Features
- **Network Segmentation:** Database is isolated on `backend-net` and unreachable directly from external traffic.
- **Data Persistence & Resilience:** Named volume `pgdata` and `unless-stopped` restart policies ensure zero data loss across container restarts.
- **Health Checks & Observability:** Automated `/health` probes manage startup dependencies (`service_healthy`), paired with JSON log rotation.

## Quick Start
1. Copy `.env.example` to `.env` and set your database credentials.
2. Build and start all services:
   ```bash
   docker compose up -d --build
   ```
3. Verify container health and logs:
   ```bash
   docker ps
   docker compose logs -f
   ```

## Deployment Screenshots

### 1. Live Application on AWS EC2
![Live Application](screenshots/LiveBrowserApp.png)

### 2. Container Health & Restart Resilience (`docker ps`)
![Docker Container Health](screenshots/DockercontainerHealth.png)

### 3. Observability & Structured Logs (`docker compose logs`)
![Docker Logs](screenshots/Dockercomposelogs.png)

### 4. AWS EC2 Instance & Security Group Rules
![AWS EC2 Infrastructure](screenshots/EC2SecurityGroups.png)
