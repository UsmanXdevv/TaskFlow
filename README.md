# TaskFlow

A modern full-stack productivity platform for managing
tasks, organizing projects, and tracking progress.

## Key Features

- Secure user authentication
- Personalized productivity dashboard
- Task and project management
- Interactive Kanban board
- Global search
- Productivity analytics
- Notification center
- Persistent user preferences
- Responsive user interface
- Route-based lazy loading

## Technology Stack

Frontend:
- React, Vite, Tailwind CSS
- Redux Toolkit and RTK Query
- React Router
- React Hook Form and Zod
- Recharts, Motion, Lucide React

Backend:
- Node.js and Express.js
- MongoDB Atlas and Mongoose
- JWT and bcryptjs
- Helmet, CORS and Rate Limiting

## Getting Started

Requirements:
- Node.js 24 recommended
- npm
- MongoDB Atlas

### Backend

    cd server
    npm ci

Copy .env.example to .env and configure your credentials.

    npm run dev

### Frontend

    cd client
    npm ci

Copy .env.example to .env.

    npm run dev

Frontend: http://localhost:5173
Backend: http://localhost:5000

## API Endpoints

| Module | Endpoint |
|---|---|
| Authentication | /api/v1/auth |
| Tasks | /api/v1/tasks |
| Projects | /api/v1/projects |
| Notifications | /api/v1/notifications |
| Health | /api/v1/health |

## Production Build

    cd client
    npm run lint
    npm run build

Production assets are generated in client/dist.

## Quality Assurance

Previous local audit results:
- 98 reported functional and regression checks passed
- Zero ESLint errors and warnings
- Zero known npm dependency vulnerabilities
- Successful production build
- Resource ownership and authorization tested

Final authentication UI verification and live deployment
remain pending.

## Developer

Muhammad Usman

GitHub: https://github.com/UsmanXdevv

## Status

Core functionality implemented and locally tested.
Production deployment pending.
