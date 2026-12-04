# Thread

Thread is a personal knowledge garden for saving notes, organizing them with tags, and connecting related ideas.

## Features

- Create, edit, search, filter, and delete notes
- Connect related notes
- Browse notes as a list or interactive graph

## Tech stack

- Client: React, TypeScript, Vite
- Server: Node.js, Express, TypeScript
- Database: MongoDB with Mongoose
- Graph: `react-force-graph-2d`

## Run locally

Requirements: Node.js 22 and MongoDB running locally or a MongoDB connection URI.

Clone the repository:

```bash
git clone https://github.com/ananya-web26/thread.git
cd thread
```

In the first terminal, install and start the server:

```bash
cd server
npm install
```

Create `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/thread
PORT=5001
```

Then run:

```bash
npm run dev
```

In a second terminal, install and start the client:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5001/api
```

Then run:

```bash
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
| GET | `/health` | Check server health |
| GET | `/notes` | List notes; optional `?tag=tag-name` filter |
| GET | `/notes/:id` | Get a note |
| POST | `/notes` | Create a note |
| PATCH | `/notes/:id` | Update a note |
| PATCH | `/notes/:id/links` | Set reciprocal note links |
| DELETE | `/notes/:id` | Delete a note |
