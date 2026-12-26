# DevOps Capstone Project: Containerized 3-Tier App on AWS EC2

## Architecture
- **Frontend:** Nginx serving static UI and reverse-proxying `/api` traffic (`frontend-net`).
- **Backend:** Node.js & Express REST API with `/health` observability endpoint (`frontend-net` + `backend-net`).
- **Database:** PostgreSQL 16 with persistent named volume `pgdata` isolated on `backend-net`.

## Quick Start
1. Copy `.env.example` to `.env` and update credentials.
2. Run `docker compose up -d --build`.
3. Verify health status with `docker ps` and inspect logs with `docker compose logs -f`.
