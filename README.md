# Thread 🧵

**A personal knowledge garden. Capture ideas, connect thoughts, build your own knowledge network.**

![Status](https://img.shields.io/badge/status-in%20development-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)

> Every thought has a thread. Find the connections.

---

## The Problem

Useful things end up scattered: browser bookmarks, notes apps, documents, and forgotten tabs. A single note is easy to lose, and the links between ideas are never saved at all.

## The Idea

Thread is one place to save what is worth remembering and connect it.

- Every piece of knowledge is a **Note**.
- Notes are organized with **Tags** and **Collections**.
- Related notes are joined by **Links**.
- Over time, the links grow into a personal **knowledge network**.

The goal is not only to remember things, but to discover how the things you have learned relate to each other.

## Current Status

Thread is a learning-first project, built step by step. Here is where it stands today.

| Area | Status |
|---|---|
| Project setup (Git, folders, TypeScript) | ✅ Done |
| Express server | ✅ Running |
| MongoDB + Mongoose connection | ✅ Connected |
| Note model | ✅ Created |
| CRUD API for notes | 🚧 In progress |
| Note-to-note links | ⏳ Planned |
| React frontend | 🚧 In progress |
| Authentication | ⏳ Planned |
| Docker and deployment | ⏳ Planned |

## MVP (Version 1)

The first usable version stays small on purpose:

1. Create a note (title, content, tags)
2. View all notes
3. Edit and delete notes
4. Link one note to another

Search, collections, the graph view, and AI features come after this works.

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB with Mongoose |
| API | REST |
| Tooling | Git, GitHub, tsx |
| Containers | Docker, Docker Compose (later) |
| Deployment | To be decided |

## API (Planned)

| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| POST | `/api/notes` | Create a note | 🚧 |
| GET | `/api/notes` | List all notes | ⏳ |
| GET | `/api/notes/:id` | Get one note | ⏳ |
| PUT | `/api/notes/:id` | Update a note | ⏳ |
| DELETE | `/api/notes/:id` | Delete a note | ⏳ |

### Note Shape

```ts
{
  title: string;     // required
  content: string;
  tags: string[];
  links: string[];   // ids of related notes (planned)
}
```

## Getting Started

The backend can be run locally. A React frontend is present and is currently based on the Vite starter.

### Prerequisites

- [Node.js](https://nodejs.org) 22 LTS
- MongoDB running locally or a MongoDB Atlas connection string

### Run the Server

```bash
git clone https://github.com/ananya-web26/thread.git
cd thread/server
npm install
```

Create a file named `.env` inside `server/`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/thread
PORT=5001
```

Then start the server:

```bash
npm run dev
```

You should see:

```text
Server running on port 5001
MongoDB connected
```

> `.env` is listed in `.gitignore` and must never be committed.

### Run the Frontend

In a separate terminal:

```bash
cd thread/client
npm install
npm run dev
```

Open the local URL printed by Vite.

## Project Structure

```text
thread/
├── client/                 # React + TypeScript frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── services/
│       └── types/
│
├── server/                 # Node.js + Express backend
│   ├── src/
│   │   ├── models/         # Mongoose schemas (Note)
│   │   ├── routes/         # API routes
│   │   └── index.ts        # Server entry point
│   ├── .env                # Not committed
│   └── package.json
│
├── .gitignore
└── README.md
```

The structure will grow as the app does, including controllers, middleware, services, and configuration.

## Roadmap

- [x] **Phase 1: Planning and setup**: scope, repository, environment
- [ ] **Phase 2: Backend and API**: Express with TypeScript, CRUD routes, validation, error handling
- [ ] **Phase 3: Database**: Mongoose schemas, persistent storage for notes and tags
- [ ] **Phase 4: Frontend**: React with TypeScript, Tailwind, layout, note editor, notes list
- [ ] **Phase 5: Authentication**: register, login, protected routes, users see only their own data
- [ ] **Phase 6: Knowledge features**: tags, collections, search, note links, backlinks
- [ ] **Phase 7: Docker**: Dockerfiles, Docker Compose, consistent development environment
- [ ] **Phase 8: Testing and deployment**: tests, production configuration, deploy, setup docs
- [ ] **Phase 9: Advanced**: knowledge graph view, better search, performance, optional AI features

## What I'm Learning

- TypeScript and type safety
- Client-server communication and REST design
- CRUD operations and database modeling
- Authentication and authorization
- Environment variables and configuration
- Docker and deployment
- Debugging and error handling
- Git workflows and documentation

## Development Notes

Thread is built to be understood, not just to work. Every feature is added in small steps, with the reasoning behind each decision.

Real problems are part of the process. For example, early on the MongoDB Atlas connection failed on Node 26 and was fixed by moving to Node 22 LTS.

---

**Thread: every thought has a thread.**
