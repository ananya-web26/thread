# Thread

Thread is a personal knowledge garden for saving notes, organizing them with tags, and connecting related ideas.

**Live demo:** [thread-ten-vert.vercel.app](https://thread-ten-vert.vercel.app)

## Screenshots

### Sign in

![Sign in page](docs/screenshots/sign-in.png)

### Knowledge graph

Explore the connections between your notes as an interactive graph.

![Knowledge graph view](docs/screenshots/graph.png)

### All notes

Browse, search, edit, tag, and link your notes in list view.

![All notes list view](docs/screenshots/notes-list.png)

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

## MongoDB Atlas setup

Thread uses `MONGO_URI`, so its local MongoDB and Atlas MongoDB use the same application code.

1. Create a free MongoDB Atlas account and organization/project.
2. Create a cluster and database user.
3. Allow network access from the server host. For setup and testing, use the deployment service’s network instructions or a temporary Atlas IP allow-list entry.
4. Copy the **Drivers** connection string and replace the username, password, and database name:

```text
mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/thread
```

URL-encode any reserved characters in the database password. Do not paste this URI into source code or commit it.

## Deployment environment variables

For the Vercel client, set `VITE_API_URL` to `/api`. The Vercel rewrite in `client/vercel.json` forwards API requests to the Render server, keeping the session cookie on the client’s origin.

For the Render server, set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` (at least 32 bytes), and `CLIENT_URL` to the deployed Vercel site URL. Render provides `PORT` automatically.

## API

All endpoints are under `/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Sign in |
| GET | `/auth/me` | Get the signed-in account |
| POST | `/auth/logout` | Sign out |
| PATCH | `/auth/password` | Change password while signed in |
| GET | `/health` | Check server health |
| GET | `/notes` | List your notes; optional `?tag=tag-name` filter |
| GET | `/notes/:id` | Get one of your notes |
| POST | `/notes` | Create a note |
| PATCH | `/notes/:id` | Update one of your notes |
| PATCH | `/notes/:id/links` | Set links between your notes |
| DELETE | `/notes/:id` | Delete one of your notes |
