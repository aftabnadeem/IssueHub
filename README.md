# IssueHub 🐛

A full-stack collaborative issue tracking application — think Jira or Linear, but yours to own and extend. Built with a Spring Boot REST API and a React + Tailwind frontend.

---

## ✨ Features

### Projects
- Create and manage projects
- Invite team members via email
- Owner vs Member roles with permission guards

### Issues
- Create issues with title, description, priority (Low / Medium / High) and file attachments
- **Kanban board** — drag and drop issues across status columns (Todo → In Progress → Ready for Test → Done)
- **List view** — tabbed by status with a quick "Move to" action directly from the row
- Toggle between board and list view; preference is remembered per browser

### Comments
- Add comments on any issue with image/video attachments
- Edit your own comments and append more files later
- Delete individual attachments from a comment
- Project owner or comment author can delete comments

### Auth
- JWT-based authentication (register / login)
- Protected routes — all dashboard pages require a valid token
- Auto-logout on 401

---

## 📸 Screenshots

> Login Page
![Login](screenshots/LoginPage.png)
> Dashboard
![Dashboard](screenshots/Dashboard.png)
> Projects Page
![Projects](screenshots/Project.png)
> Issues List
![IssuesList](screenshots/IssuesList.png)
> Issues Board
![IssuesBoard](screenshots/IssuesBoard.png)

---

## 🛠 Tech Stack

### Backend
| Layer | Technology |
|---|---|
| Language | Java 21 |
| Framework | Spring Boot 3.5 |
| Security | Spring Security + JWT |
| Database | PostgreSQL |
| ORM | Hibernate / Spring Data JPA |
| Migrations | Flyway |
| File Storage | Local filesystem (`/uploads`) |
| Build | Maven |

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Routing | React Router v6 |
| Styling | Tailwind CSS v3 |
| Components | shadcn/ui (Radix UI) |
| Forms | React Hook Form |
| HTTP | Axios |
| Drag & Drop | @dnd-kit/core |
| Icons | Lucide React |

---

## 🚀 Getting Started

### Prerequisites
- Java 21+
- Node.js 18+
- PostgreSQL 14+
- Maven

---

### Backend Setup

**1. Clone and configure**
```bash
git clone https://github.com/your-username/issuehub.git
cd issuehub
```

**2. Create the database**
```sql
CREATE DATABASE issuehub;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

**3. Set environment variables (or update `application.properties`)**
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/issuehub
spring.datasource.username=your_db_user
spring.datasource.password=your_db_password

jwt.secret=your_jwt_secret_key

spring.servlet.multipart.max-file-size=50MB
spring.servlet.multipart.max-request-size=200MB
```

**4. Run**
```bash
mvn spring-boot:run
```

Flyway will automatically apply all migrations on startup. The API will be available at `http://localhost:8080`.

---

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://127.0.0.1:8080 in .env
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 📁 Project Structure

```
issuehub/
├── src/main/java/com/app/issuehub/
│   ├── User/                  # Auth & user entity
│   ├── security/              # JWT filter & config
│   ├── project/               # Projects, members, invites
│   ├── issue/                 # Issues & attachments
│   ├── comment/               # Comments & comment attachments
│   └── storage/               # File storage service
├── src/main/resources/
│   ├── db/migration/          # Flyway SQL migrations (V1–V7)
│   └── application.properties
└── frontend/
    └── src/
        ├── api/               # Axios API modules
        ├── components/        # UI + feature components
        │   ├── issues/        # IssueCard, KanbanBoard, ListView…
        │   ├── projects/      # ProjectCard, modals…
        │   └── ui/            # shadcn primitives
        ├── contexts/          # AuthContext
        └── pages/             # Route-level page components
```

---

## 🗄 Database Migrations

| Version | Description |
|---|---|
| V1 | Users table |
| V2 | Teams & team members |
| V3 | Projects & project members |
| V4 | Project invites |
| V5 | Issues & issue attachments |
| V6 | Comments |
| V7 | Comment attachments |

---

## 📡 API Overview

### Auth
```
POST /auth/register
POST /auth/login
```

### Projects
```
GET    /projects
POST   /projects
PUT    /projects/:id
DELETE /projects/:id
POST   /projects/:id/invite
GET    /projects/invites
POST   /projects/:id/accept-invite
```

### Issues
```
GET    /projects/:projectId/issues
POST   /projects/:projectId/issues        (multipart/form-data)
PATCH  /projects/:projectId/issues/:id
DELETE /projects/:projectId/issues/:id
```

### Comments
```
GET    /issues/:issueId/comments
POST   /issues/:issueId/comments                              (multipart/form-data)
PATCH  /issues/:issueId/comments/:commentId                   (multipart/form-data)
DELETE /issues/:issueId/comments/:commentId
DELETE /issues/:issueId/comments/:commentId/attachments/:id
```

---

## 🔒 Security Notes

- JWT tokens are stored in `localStorage` — consider switching to `httpOnly` cookies for production
- Uploaded files are served from `/uploads/**` which is publicly accessible — add auth middleware if your files are sensitive
- CORS is currently configured for `localhost` origins only; update `SecurityConfig` before deploying

---

## 📄 License

MIT
