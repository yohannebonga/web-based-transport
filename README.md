# OPBTMS

Responsive React frontend and Django REST backend for the Online Public Bus Transport Management System.

## Requirements

- Node.js 20+
- Python 3.10+
- Docker
- PostgreSQL/PostGIS and Redis containers

## Start the frontend

```bash
cd /root/web-based-transport
npm install
npm run dev -- --host 0.0.0.0
```

The frontend runs at `http://localhost:5173`. To open it from a phone on the same Wi-Fi network, use the computer's LAN IP and port `5173` (for example, `http://192.168.1.20:5173`); keep the backend running on the computer so the Vite `/api` proxy can reach it.

## Start the backend

```bash
cd /root/web-based-transport/backend
python3 -m venv ../.venv
../.venv/bin/pip install -r requirements.txt
../.venv/bin/python manage.py migrate
../.venv/bin/python manage.py seed_demo
../.venv/bin/python manage.py runserver 0.0.0.0:8000
```

The API runs at `http://localhost:8000/api/`.

## Start PostgreSQL/PostGIS and Redis

```bash
docker run -d --name opbtms-postgres \
  -e POSTGRES_DB=opbtms \
  -e POSTGRES_USER=opbtms \
  -e POSTGRES_PASSWORD=opbtms \
  -p 5432:5432 \
  postgis/postgis:16-3.4

docker run -d --name opbtms-redis -p 6379:6379 redis:7-alpine
```

Run Django with PostgreSQL and Redis:

```bash
DATABASE_URL=postgres://opbtms:opbtms@127.0.0.1:5432/opbtms \
REDIS_URL=redis://127.0.0.1:6379/0 \
../.venv/bin/python manage.py runserver 0.0.0.0:8000
```

## Demo account

- Username: `admin`
- Password: `Admin@123`

## Chapa payments

Set `CHAPA_SECRET_KEY` and `CHAPA_WEBHOOK_SECRET` in the environment for live payments. Without `CHAPA_SECRET_KEY`, payment confirmation runs in demo mode.
