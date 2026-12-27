# Web Order in Restaurant

A full-stack web application that allows restaurant customers
to browse the menu and place orders from their table,
while staff manage incoming orders through an admin dashboard.

Built as a course project for Web Technologies & e-Services (IT4409) at HUST.

## Features

**Customer side**
- Browse menu by category
- Add items to cart and place order
- Track order status in real time

**Admin side**
- View and manage incoming orders
- Update order status (pending → preparing → ready)
- Manage menu items

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, pure CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Runtime | Node.js |

## Architecture
```
client/
  customer/   ← React app for customers
  admin/      ← React app for staff
server/       ← Express.js REST API + MongoDB
```

## Run Locally
```bash
# Install dependencies
npm install

# Start server
node server/index.js

# Start frontend (in separate terminal)
cd customer && npm start
```

Or on Windows:
```bash
run.bat
```

## Docker / deploy (server)

`server/Dockerfile` builds the API image (Node 20 alpine, non-root, port **4000**,
health check `GET /api` → 200 "API is working!"). GitHub Actions
(`.github/workflows/server-image.yml`) builds and pushes it on every push to `main`
that touches `server/**` (or by hand via "Run workflow"):
`ghcr.io/sengathitbannavong/website-order-restaurant-server:latest` and `:sha-<first 7 of the commit>`.

Environment variables the server reads:

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string. The server exits if it is missing or the DB is unreachable. |
| `JWT_SECRET` | yes | Secret for signing login tokens, e.g. `openssl rand -hex 32`. The server exits if it is missing. |
| `PORT` | no | Defaults to `4000`; leave it, the image exposes 4000. |

The workflows log in to GHCR with the built-in `GITHUB_TOKEN`, so no repository secret is needed.
After the first run, check that each package is **public** (package page → Package settings →
Change visibility): minipaas pulls without logging in.

Run locally:
```bash
docker build -t restaurant-server ./server
docker run -p 4000:4000 -e MONGODB_URI=... -e JWT_SECRET=... restaurant-server
```

Frontends (`admin/`, `customer/`): the API address comes from `VITE_API_URL`
(default `http://localhost:4000`, see `.env.example`). Vite bakes it in at build time,
so changing the API address means rebuilding; set it in `admin/.env` / `customer/.env`
or in the build environment, e.g. `VITE_API_URL=https://api.example.com npm run build`.

Each frontend also has a Dockerfile (build with Node, serve `dist` with nginx on port **80**,
health path `/`). GitHub Actions (`admin-image.yml`, `customer-image.yml`) push
`ghcr.io/sengathitbannavong/website-order-restaurant-admin` / `-customer` (`:latest` and `:sha-<first 7 of the commit>`)
when `admin/**` / `customer/**` change. They bake in the repository **variable** `VITE_API_URL`
(Settings → Secrets and variables → Actions → Variables), the public URL of the API, so
create it before the first run. Locally:
`docker build --build-arg VITE_API_URL=http://api.localhost:3000 -t restaurant-customer ./customer`.

### Deploy on a server with minipaas

Put `MONGODB_URI` and `JWT_SECRET` in a file on the server (`chmod 600 server.env`; plain
`NAME=value` lines, no quotes), then:

```bash
IMG=ghcr.io/sengathitbannavong/website-order-restaurant
minipaas deploy api.example.com      $IMG-server:latest   --port 4000 --health /api --env-file server.env
minipaas deploy order.example.com    $IMG-customer:latest --port 80
minipaas deploy admin.example.com    $IMG-admin:latest    --port 80
```

The host given to the server must be the one in `VITE_API_URL`. The frontends need no env file.

**Known limit:** uploaded food images are stored on the container's disk
(`multer.diskStorage` into `uploads/`), so they are lost on every redeploy and not
shared between replicas. Run **1 replica** until uploads move to object storage
(e.g. Cloudinary).

## What I Learned

- Building a REST API with Express.js and MongoDB
- Managing state across multiple React components
- Designing separate frontend views for different user roles
- Full-stack project structure and deployment basics

## Status

Archived — completed as a university course project.
