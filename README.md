# SkillSwap

A full-stack **peer-to-peer skill exchange platform** built with the **MERN Stack** (MongoDB, Express.js, React 19, Node.js) and **Socket.IO**. Members offer skills they can teach, list skills they want to learn, discover compatible partners via a weighted matching engine, chat in real time, schedule sessions, and leave verified reviews.

> **Live URLs:**
> - Frontend: `TODO: add after deployment`
> - Backend API: `TODO: add after deployment`

---

## Features
- **Authentication & RBAC:** HTTP-only cookie JWT authentication, CSRF header protection, and 3 roles (`user`, `moderator`, `admin`).
- **Smart Matching Engine:** Scores partners by mutual skill exchange, proficiency level, availability overlap, and rating, with multi-criteria server-side filtering & pagination.
- **Real-Time Chat & Notifications:** Socket.IO chat rooms + persistent in-app notifications (`new_notification`) with unread badge and mark-read/delete actions.
- **Sessions & Reviews:** Full session lifecycle (`pending`, `confirmed`, `completed`, `cancelled`), star ratings, and moderator review moderation (`isHidden`).
- **Cloudinary Avatars:** Memory-buffered `multer` upload (`jpeg`/`png`/`webp`, max 2 MB) streamed to Cloudinary with automatic old-avatar cleanup.
- **Admin & Moderator Portal:** Recharts analytics dashboard (new users over time, sessions by status, top skills, skills per category), user management, skill/category CRUD, and review moderation.
- **API Documentation:** Interactive OpenAPI/Swagger UI at `/api/docs` and exported spec at [docs/openapi.json](docs/openapi.json).

---

## Tech Stack
- **Frontend:** React 19, Vite, React Router v7, TanStack React Query, Axios, Socket.IO Client, Recharts, Lucide React, Plain CSS (per-component CSS with CSS custom properties).
- **Backend:** Node.js, Express 4, MongoDB + Mongoose, Socket.IO, `cookie-parser`, `express-validator`, `express-mongo-sanitize`, `sanitize-html`, `helmet`, `express-rate-limit`, `multer`, `cloudinary`, `migrate-mongo`, `swagger-ui-express`.

---

## Folder Structure
```text
SkillSwap/
├── client/
│   ├── src/
│   │   ├── api/                 # Axios instance (withCredentials, /api/v1)
│   │   ├── components/
│   │   │   ├── admin/           # AdminLayout
│   │   │   ├── chat/            # MessageBubble
│   │   │   ├── common/          # Button, Input, Select, Textarea, Modal, Pagination, Toast, ...
│   │   │   ├── layout/          # AppLayout, Sidebar, PublicHeader, NotificationBell
│   │   │   ├── match/           # MatchCard
│   │   │   ├── request/         # RequestCard, RequestModal
│   │   │   ├── review/          # ReviewForm, ReviewList, StarRating
│   │   │   └── session/         # BookSessionModal, SessionCard, SessionStatusBadge
│   │   ├── context/             # AuthContext, SocketContext
│   │   ├── hooks/               # useAuth, usePagination
│   │   ├── pages/
│   │   │   ├── admin/           # AdminDashboard, AdminUsers, AdminSkills, AdminCategories, AdminReviews
│   │   │   ├── public/          # Landing, Login, Register, NotFound
│   │   │   └── ...              # Matches, Requests, Sessions, Chat, Profile, EditProfile
│   │   └── routes/              # AppRouter, ProtectedRoute (MemberRoute, AdminRoute, AdminOnlyRoute)
│   └── .env.example
├── server/
│   ├── config/                  # db.js, env.js, cloudinary.js
│   ├── controllers/             # Auth, User, Skill, Category, Match, Request, Session, Review, Notification, Admin
│   ├── middleware/              # auth, authorize, csrf, error, upload, validate
│   ├── migrations/              # migrate-mongo migrations
│   ├── models/                  # 9 Mongoose schemas
│   ├── routes/                  # Express v1 routers
│   ├── seed/                    # skills.js, demoData.js
│   ├── services/                # notificationService.js
│   ├── socket/                  # Socket.IO server & chatHandler
│   ├── utils/                   # generateToken, matchingAlgorithm, pagination, sanitize
│   └── .env.example
└── docs/
    ├── openapi.json
    ├── ERD.md
    ├── ARCHITECTURE.md
    ├── SRS.md
    └── REMAINING_WORK_PLAN.md
```

---

## Setup & Run Locally

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env   # Fill in your values
npm run migrate:up     # Run database migrations
npm run seed:skills    # Seed skills & categories
npm run seed:demo      # Seed 3 role accounts & demo data
npm run dev            # Starts Express + Socket.IO on port 5000
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
cp .env.example .env   # Configure VITE_API_URL & VITE_SOCKET_URL
npm run dev            # Starts Vite on port 5173
```

---

## Environment Variables

### Server (`server/.env`)
| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/skillswap` |
| `JWT_SECRET` | Secret for signing JWTs | `your_long_random_secret` |
| `JWT_EXPIRE` | JWT & cookie lifetime | `7d` |
| `CLIENT_URL` | Primary frontend origin | `http://localhost:5173` |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins | `http://localhost:5173` |
| `COOKIE_SECURE` | `true` in HTTPS production | `false` |
| `COOKIE_SAMESITE` | `lax` (dev) or `none` (cross-domain prod) | `lax` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `demo_cloud` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |

### Client (`client/.env`)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL for v1 REST API | `http://localhost:5000/api/v1` |
| `VITE_SOCKET_URL` | Socket.IO server origin | `http://localhost:5000` |

---

## Useful Commands
- **Migrations:** `cd server && npm run migrate:up` | `npm run migrate:status` | `npm run migrate:down`
- **Seeds:** `cd server && npm run seed:skills` | `npm run seed:demo`
- **Client Lint & Build:** `cd client && npm run lint` | `npm run build`
- **API Docs (Swagger UI):** `http://localhost:5000/api/docs`
- **Health Check:** `http://localhost:5000/api/health`

---

## Demo Accounts (from `npm run seed:demo`)
| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@skillswap.dev` | `Admin@123456` |
| **Moderator** | `moderator@skillswap.dev` | `Moderator@123456` |
| **User (Alice)** | `alice@skillswap.dev` | `Alice@123456` |
| **User (Bob)** | `bob@skillswap.dev` | `Bob@123456` |
