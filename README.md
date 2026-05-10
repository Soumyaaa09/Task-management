# TaskFlow — Task Management App

A full-stack task management application built with React, Node.js, Express, and MongoDB.

## Features

- **Auth** — Register & login with JWT; protected routes
- **Tasks CRUD** — Create, read, update, delete tasks
- **Filters** — Filter by status, priority, and search
- **Real-time** — Socket.io updates tasks across tabs instantly
- **Due dates** — Overdue and due-soon indicators
- **Tags** — Comma-separated tags per task
- **Responsive** — Works on mobile and desktop

## Tech Stack

| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | React 18, React Router v6, Vite   |
| Backend  | Node.js, Express 4, Socket.io     |
| Database | MongoDB with Mongoose             |
| Auth     | JWT (jsonwebtoken + bcryptjs)     |
| Styling  | CSS custom properties (no framework) |

## Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (or a MongoDB Atlas URI)

### Install & Run

```bash
# 1. Clone the repo and install root deps
npm install

# 2. Install all workspace deps at once
npm run install-all

# 3. Configure environment variables
#    server/.env  — set MONGO_URI and JWT_SECRET
#    client/.env  — set VITE_API_URL and VITE_SOCKET_URL

# 4. Run both client and server concurrently
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000
- API health check: http://localhost:5000/api/health

### Environment Variables

**server/.env**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=your_super_secret_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## API Endpoints

### Auth
| Method | Endpoint             | Description     | Auth |
|--------|----------------------|-----------------|------|
| POST   | /api/auth/register   | Register user   | No   |
| POST   | /api/auth/login      | Login user      | No   |
| GET    | /api/auth/me         | Get profile     | Yes  |

### Tasks
| Method | Endpoint         | Description          | Auth |
|--------|------------------|----------------------|------|
| GET    | /api/tasks       | Get all user tasks   | Yes  |
| POST   | /api/tasks       | Create task          | Yes  |
| GET    | /api/tasks/:id   | Get task by ID       | Yes  |
| PUT    | /api/tasks/:id   | Update task          | Yes  |
| DELETE | /api/tasks/:id   | Delete task          | Yes  |

**GET /api/tasks query params:**
- `status` — todo | in-progress | done
- `priority` — low | medium | high
- `search` — text search on title and description
- `sortBy` — field to sort by (default: createdAt)
- `order` — asc | desc (default: desc)

## Project Structure

```
task-management-app/
├── client/              # React frontend (Vite)
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── pages/       # Route-level pages
│       ├── context/     # AuthContext (global state)
│       ├── services/    # Axios API calls
│       ├── routes/      # React Router config
│       ├── utils/       # Helper functions
│       └── styles/      # Global CSS variables
└── server/              # Express backend
    ├── config/          # MongoDB connection
    ├── controllers/     # Route handlers
    ├── middleware/       # Auth + error handling
    ├── models/          # Mongoose schemas
    ├── routes/          # Express routes
    ├── socket/          # Socket.io setup
    └── utils/           # JWT generator
```

## Next Steps / Improvements

- [ ] Drag-and-drop Kanban board (react-beautiful-dnd)
- [ ] Task comments / activity log
- [ ] Email notifications for due dates
- [ ] Dark/light mode toggle
- [ ] Deploy: Vercel (client) + Render (server) + MongoDB Atlas
