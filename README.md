# Mood of the Major Web App

The official frontend for **Mood of the Major**—a modern, community-driven anonymous web application built with React, TypeScript, and Vite. The application provides dynamic mood visualizations, real-time student feeds, secure authentication, automatic token refresh, and administrative moderation tools.

---

## Client Tech Stack

- **Framework:** React 19 (TypeScript) & Vite
- **Routing:** React Router DOM v7
- **State Management:** Zustand & React Context API
- **Forms & Validation:** React Hook Form + Zod
- **HTTP Client:** Axios with request/response interceptors

---

## Key Features

### Protected Routing (RBAC)

- Route protection using a custom `ProtectedRoute` component
- Role-based access control (RBAC)
- Admin-only pages
- Loading states while authentication is verified

### In-Memory Authentication

- Access tokens are stored only in memory
- Prevents token persistence in Local Storage or Session Storage
- Reduces exposure to XSS attacks

### Automatic Token Refresh

The application automatically refreshes expired access tokens using Axios interceptors.

When a request returns **401 Unauthorized**:

1. The failed request is placed into a queue.
2. A silent `/auth/refresh` request is sent.
3. New tokens are stored in memory.
4. All queued requests are retried automatically.
5. Users remain logged in without refreshing the page.

---

# Project Structure

```text
src/
├── api/
│   └── axios.ts              # Axios instance & refresh queue interceptors
├── contexts/
│   └── auth.context.tsx      # Authentication Context Provider
├── models/
│   └── post.model.ts         # TypeScript interfaces
├── pages/
│   ├── LoginPage.tsx         # Login & Google OAuth
│   ├── FeedPage.tsx          # Student mood feed
│   └── AdminDashboard.tsx    # Admin moderation panel
├── services/
│   └── post.service.ts       # API service layer
├── App.tsx                   # Routes & layouts
└── main.tsx                  # React entry point

package.json
tsconfig.json
```

---

# Application Setup

## 1. Configure Environment Variables

Create a `.env` file in the project root.

```env
VITE_API_URL=http://localhost:8080/api
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Start Development Server

```bash
npm run dev
```

---

## 4. Build for Production

```bash
npm run build
```

---

# Application Pages

| Route | Access | Component | Description |
|-------|--------|-----------|-------------|
| `/login` | Public | `LoginPage.tsx` | Login page with Google OAuth |
| `/` | Authenticated Users | `FeedPage.tsx` | Anonymous student mood feed |
| `/dashboard` | Admin Only | `AdminDashboard.tsx` | Moderation dashboard |
| `*` | Public | `NotFound` | Custom 404 page |

---

# API Service Layer

The application communicates with the backend through the `postApi` service.

## Feed

- `getFeed(params)`
  - Pagination
  - Date filtering
  - Faculty filtering
  - Curriculum filtering

## Mood Posts

- Create posts
- Update posts
- Delete posts
- React to posts

## Moderation

### Student Actions

- Report inappropriate posts

### Admin Actions

- View reported posts
- Ban or hide reported posts

---

## Highlights

- React 19 + TypeScript
- Vite-powered development
- React Router v7
- Zustand state management
- React Context authentication
- JWT Authentication
- Google OAuth Login
- In-memory access token storage
- Automatic refresh token queue
- Role-Based Access Control (RBAC)
- Responsive UI
- REST API integration
- Type-safe development with TypeScript
```