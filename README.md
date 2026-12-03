# Thread 🧵

**A personal knowledge garden. Capture ideas, connect thoughts, build your own knowledge network.**

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Node](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

> Every thought has a thread. Find the connections.

---

## Table of Contents

1. [About](#about)
2. [The Core Idea](#the-core-idea)
3. [Key Concepts](#key-concepts)
4. [How a User Uses Thread](#how-a-user-uses-thread)
5. [Features](#features)
6. [How It Works](#how-it-works)
7. [Data Model](#data-model)
8. [API Overview](#api-overview)
9. [Tech Stack](#tech-stack)
10. [Project Structure](#project-structure)
11. [Getting Started](#getting-started)
12. [Roadmap](#roadmap)
13. [Learning Goals](#learning-goals)
14. [Development Philosophy](#development-philosophy)

---

## About

We consume information every day: articles, videos, tutorials, documentation, conversations and random ideas. That information usually ends up scattered across browser bookmarks, notes apps, documents and forgotten tabs.

**Thread** is a single space to capture, organize, revisit and connect everything worth remembering.

It is a personal knowledge management app built on one idea: **a piece of information becomes more valuable when it is connected to others.** Instead of just storing notes, Thread helps you grow a network of knowledge.

## The Core Idea

Every note, idea, article or discovery is one piece of knowledge. In Thread:

- Each piece of information is saved as a **Note**.
- Notes are organized with **Tags** and **Collections**.
- Related notes are joined by **Links**.
- Over time, the links form a personal **knowledge network**.

The goal is not only to remember things, but to discover how the things you have learned relate to each other.

## Key Concepts

| Concept | What it is | Example |
|---|---|---|
| **Note** | One saved piece of knowledge | "How Mongoose schemas work" |
| **Tag** | A label that groups notes by topic | `mongodb`, `backend`, `idea` |
| **Collection** | A folder-like group of notes | "Learning MERN" |
| **Link** | A connection from one note to another | "Mongoose" is linked to "MongoDB" |
| **Backlink** | The reverse of a link: notes that point to this one | Open "MongoDB" and see "Mongoose" listed |
| **Knowledge graph** | A visual map of all notes (dots) and links (lines) | See your whole network at a glance |

## How a User Uses Thread

1. **Capture.** Something interesting comes up. The user quickly saves it as a note with a title, some content and a few tags.
2. **Organize.** The note is placed in a collection and tagged so it is easy to find again.
3. **Connect.** The user links the note to related ones, for example a new React note to an older JavaScript note.
4. **Revisit.** From the dashboard, the user finds recent notes, filters by tag, or searches.
5. **Discover.** Following links and backlinks, and later the graph view, shows relationships the user had not noticed.

## Features

### Knowledge capture
- Create, edit and delete notes
- Save useful links and resources
- Store ideas and personal observations

### Organization
- Tags on notes
- Collections to group notes
- Filter and search saved content

### Knowledge connections
- Link related notes together
- Navigate between connected ideas
- Backlinks and related notes

### Knowledge visualization
- Notes shown as nodes in a graph
- Relationships shown as lines between them
- Interactive exploration of the network

### Personal workspace
- Dashboard with recently created and updated notes
- Quick access to saved content
- Accounts, so each user sees only their own notes

Features are added step by step, starting with a small, usable core (create, view, edit, delete and link notes).

## How It Works

Thread is a classic full-stack application with three layers:

```text
┌──────────────────┐   HTTP / JSON   ┌──────────────────┐   Mongoose   ┌──────────────┐
│  Client (React)  │ ──────────────▶ │  Server (Express)│ ───────────▶ │   MongoDB    │
│  what you see    │ ◀────────────── │  logic + API     │ ◀─────────── │  stored data │
└──────────────────┘                 └──────────────────┘              └──────────────┘
```

- The **client** is what the user sees and clicks. It never talks to the database directly.
- The **server** receives requests, applies the rules (validation, authentication) and reads or writes data.
- The **database** stores notes, tags, collections and users permanently.

Example: when the user saves a note, the client sends `POST /api/notes` with the note as JSON. The server validates it, saves it in MongoDB and returns the saved note, which the client then shows.

## Data Model

The main model is the **Note**:

```ts
Note {
  _id: string;          // created by MongoDB
  title: string;        // required
  content: string;
  tags: string[];
  links: string[];      // ids of related notes
  createdAt: Date;
  updatedAt: Date;
}
```

Planned models as the app grows:

- **User**: account details and a securely hashed password
- **Collection**: a named group of notes

Notes will belong to a user, so people only ever see their own data.

## API Overview

REST API under `/api`:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/notes` | Create a note |
| GET | `/api/notes` | List notes |
| GET | `/api/notes/:id` | Get one note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |

Authentication, collections, search and links will add more endpoints.

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB |
| ODM | Mongoose |
| API style | REST |
| Version control | Git, GitHub |
| Containers | Docker, Docker Compose |
| Deployment | To be decided |

## Project Structure

```text
thread/
├── client/                 # React + TypeScript frontend
│   └── src/
│       ├── components/     # Reusable UI pieces
│       ├── pages/          # Screens
│       ├── hooks/          # Reusable logic
│       ├── services/       # API calls
│       └── types/          # Shared TypeScript types
│
├── server/                 # Node.js + Express backend
│   └── src/
│       ├── config/         # Settings and database connection
│       ├── controllers/    # Handle requests
│       ├── middleware/     # Auth, validation, errors
│       ├── models/         # Mongoose schemas
│       ├── routes/         # API endpoints
│       ├── services/       # Business logic
│       └── utils/          # Helpers
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

The structure will evolve as the application grows.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 22 LTS
- MongoDB running locally, or a MongoDB Atlas connection string
- Git

### Run the backend

```bash
git clone <your-repo-url>
cd thread/server
npm install
```

Create a file named `.env` inside `server/`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/thread
PORT=5001
```

Start the development server:

```bash
npm run dev
```

> `.env` holds private settings and must never be committed to Git.

Frontend setup instructions will be added once the client is created.

## Roadmap

Thread is built in phases. Each phase adds new concepts on top of the previous one.

1. **Planning and setup**: define the MVP, set up the repository and development environment.
2. **Backend and API**: Express with TypeScript, middleware, REST endpoints, CRUD, validation and error handling.
3. **Database**: MongoDB and Mongoose, schemas, persistent storage for notes, tags and collections.
4. **Frontend**: React with TypeScript, Tailwind CSS, layout and navigation, reusable components, note editor, dashboard.
5. **Authentication**: registration and login, secure password storage, protected routes, per-user data.
6. **Knowledge features**: tags, collections, search and filtering, note-to-note links, backlinks and related notes.
7. **Docker**: images, containers and volumes, Dockerfiles, Docker Compose.
8. **Testing and deployment**: tests, edge cases, production configuration, deployment, setup documentation.
9. **Advanced**: interactive knowledge graph, better search, performance and UI polish, optional AI-powered features.

## Learning Goals

Thread is also a practical learning journey:

- Component-based architecture with React
- TypeScript and type safety
- Client-server communication
- HTTP methods and REST API design
- CRUD operations
- Database modeling and indexing
- Authentication and authorization
- Environment variables and configuration
- Docker and containerization
- Deployment
- Error handling and debugging
- Git workflows and documentation

## Development Philosophy

Thread is a learning-first, full-stack project. The focus is not only on making it work, but on understanding the decisions behind the architecture, technologies and code.

Features are built incrementally, with clean, maintainable code and a clear understanding of how each part of a real-world application fits together.

---

**Thread: every thought has a thread. Find the connections.**
