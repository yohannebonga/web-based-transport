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
- Local development only; the production deployment does not create this account.

## Chapa payments

Set `CHAPA_SECRET_KEY` and `CHAPA_WEBHOOK_SECRET` in the environment for live payments. Without `CHAPA_SECRET_KEY`, payment confirmation runs in demo mode.

## Deploy the online API

The GitHub Pages frontend uses `https://ethiogo-api-yohannebonga.onrender.com/api` for login, registration, bookings, and dashboard data. Deploy `render.yaml` from the repository using [Render's Blueprint deployment](https://render.com/deploy?repo=https://github.com/yohannebonga/web-based-transport). The blueprint uses Render's free web-service and PostgreSQL plans. Free services can sleep when idle, and Render's free PostgreSQL database expires after 30 days; export or migrate its data before expiration to avoid losing accounts and bookings. Free-tier usage and limits can change. Do not run `seed_demo` in production because it creates an administrator with a public demo password.

If Render assigns a different API hostname, set the frontend build variable `VITE_API_URL` to that service's HTTPS `/api` URL, rebuild with `npm run build`, and publish the resulting `dist/` contents to the `gh-pages` branch. For local frontend development, use `VITE_API_URL=http://localhost:8000/api` or the Vite `/api` proxy configured in `vite.config.js`.
