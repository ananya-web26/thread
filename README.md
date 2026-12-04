# Thread

Thread is a personal knowledge garden for saving notes, organizing them with tags, and connecting related ideas.

## Features

- Private accounts with email and password
- Create, edit, search, filter, and delete notes
- Connect related notes
- Browse notes as a list or interactive graph
- Assigns existing local notes to the first account registered

## Tech stack

- Client: React, TypeScript, Vite
- Server: Node.js, Express, TypeScript
- Database: MongoDB with Mongoose
- Authentication: password hashing and HTTP-only JWT cookies (Secure in production)
- Graph: `react-force-graph-2d`

## Run locally

Requirements: Node.js 22 and MongoDB running locally or a MongoDB connection URI.

Clone the repository:

```bash
git clone https://github.com/ananya-web26/thread.git
cd thread
```

### Start the server

```bash
cd server
npm install
cp -n .env.example .env
```

Generate a signing secret:

```bash
openssl rand -base64 32
```

Put the generated value in `server/.env` as `JWT_SECRET`. Then run:

```bash
npm run dev
```

### Start the client

In a second terminal, from the repository root:

```bash
cd client
npm install
cp -n .env.example .env
npm run dev
```

Vite prints the local client URL when it starts. To check the client:

```bash
npm run build
npm run lint
```

Keep `.env` files local; do not commit them.

## API

All endpoints are under `/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Sign in |
| GET | `/auth/me` | Get the signed-in account |
| POST | `/auth/logout` | Sign out |
| GET | `/health` | Check server health |
| GET | `/notes` | List your notes; optional `?tag=tag-name` filter |
| GET | `/notes/:id` | Get one of your notes |
| POST | `/notes` | Create a note |
| PATCH | `/notes/:id` | Update one of your notes |
| PATCH | `/notes/:id/links` | Set links between your notes |
| DELETE | `/notes/:id` | Delete one of your notes |
