# Enterprise Mock Evaluation & Institute Scheduling Platform

A production-ready, full-stack enterprise application built with **Java 21 + Spring Boot 3 Microservices** and **React + Vite**.

---

## Architecture

```
                        ┌─────────────────────┐
                        │    React Frontend    │ :5173 / :3000
                        │    (Vite + Tailwind) │
                        └────────┬────────────┘
                                 │
                        ┌────────▼────────────┐
                        │    API Gateway       │ :8080
                        │ (Spring Cloud Gate.) │
                        └────────┬────────────┘
                                 │
              ┌──────────────────┼──────────────────────┐
              │                  │                       │
    ┌─────────▼───────┐ ┌────────▼────────┐ ┌──────────▼──────────┐
    │  Auth Service   │ │  User Service   │ │  Course Service     │
    │     :8081       │ │     :8082       │ │     :8083           │
    └─────────────────┘ └─────────────────┘ └─────────────────────┘
              │                  │                       │
    ┌─────────▼───────┐ ┌────────▼────────┐ ┌──────────▼──────────┐
    │Scheduling Svc   │ │Evaluation Svc   │ │ Enrollment Service  │
    │     :8084       │ │     :8085       │ │     :8086           │
    └─────────────────┘ └─────────────────┘ └─────────────────────┘
              │
    ┌─────────▼───────┐     ┌─────────────────┐
    │ Reporting Svc   │     │  Eureka Server  │ :8761
    │     :8087       │     │  (Discovery)    │
    └─────────────────┘     └─────────────────┘
```

---

## Tech Stack

| Layer      | Technology                                             |
|------------|--------------------------------------------------------|
| Backend    | Java 21, Spring Boot 3.2, Spring Cloud 2023            |
| Gateway    | Spring Cloud Gateway                                   |
| Discovery  | Netflix Eureka                                         |
| Security   | JWT, Spring Security, RBAC                             |
| Database   | MySQL 8.0 (per-service databases)                      |
| Frontend   | React 18, Vite, Tailwind CSS, Recharts, Framer Motion  |
| DevOps     | Docker, Docker Compose, Nginx                          |

---

## Quick Start

### Prerequisites
- Java 21+
- Maven 3.9+
- Node.js 20+
- MySQL 8.0 (or Docker)

---

### Option A — Docker Compose (Recommended)

```bash
# Clone / unzip the project
cd enterprise-platform

# Build and start everything
docker-compose up --build -d

# Check logs
docker-compose logs -f
```

Access:
- Frontend → http://localhost:3000
- API Gateway → http://localhost:8080
- Eureka Dashboard → http://localhost:8761

---

### Option B — Run Locally (IntelliJ / VS Code)

#### 1. Start MySQL
```bash
# Using Docker just for MySQL
docker run -d --name mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -p 3306:3306 mysql:8.0

# Run the schema
mysql -uroot -proot < sql/init.sql
```

#### 2. Start services in order
```bash
# Terminal 1 — Eureka
cd eureka-server && mvn spring-boot:run

# Terminal 2 — Auth Service
cd auth-service && mvn spring-boot:run

# Terminal 3 — User Service
cd user-service && mvn spring-boot:run

# Terminal 4 — Course Service
cd course-service && mvn spring-boot:run

# Terminal 5 — Scheduling Service
cd scheduling-service && mvn spring-boot:run

# Terminal 6 — Evaluation Service
cd evaluation-service && mvn spring-boot:run

# Terminal 7 — Enrollment Service
cd enrollment-service && mvn spring-boot:run

# Terminal 8 — Reporting Service
cd reporting-service && mvn spring-boot:run

# Terminal 9 — API Gateway (start last)
cd api-gateway && mvn spring-boot:run
```

#### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Open → http://localhost:5173

---

## Default Credentials

| Role      | Email                   | Password    |
|-----------|-------------------------|-------------|
| Admin     | admin@example.com       | Admin@123   |

Additional users can be created via the Users management page or the `/api/auth/register` endpoint.

---

## Service Ports

| Service            | Port |
|--------------------|------|
| Frontend (dev)     | 5173 |
| Frontend (Docker)  | 3000 |
| API Gateway        | 8080 |
| Auth Service       | 8081 |
| User Service       | 8082 |
| Course Service     | 8083 |
| Scheduling Service | 8084 |
| Evaluation Service | 8085 |
| Enrollment Service | 8086 |
| Reporting Service  | 8087 |
| Eureka Dashboard   | 8761 |
| MySQL              | 3306 |

---

## API Documentation (Swagger)

Each service exposes Swagger UI at `/swagger-ui.html`:

- Auth:       http://localhost:8081/swagger-ui.html
- Users:      http://localhost:8082/swagger-ui.html
- Courses:    http://localhost:8083/swagger-ui.html
- Scheduling: http://localhost:8084/swagger-ui.html
- Evaluation: http://localhost:8085/swagger-ui.html
- Enrollment: http://localhost:8086/swagger-ui.html
- Reporting:  http://localhost:8087/swagger-ui.html

---

## Features by Role

### Admin
- Full user management (CRUD + bulk CSV upload)
- Course, module, and technology management
- Weekly scheduling with slot allocation
- Evaluation configuration and round management
- Evaluator assignment
- Student enrollment (individual + bulk)
- Analytics dashboard with 6+ chart types

### Evaluator
- View assigned evaluation rounds
- Dynamic scoring form per participant
- Submit scores with comments
- View submission history

### Student
- View enrolled courses
- View personal evaluation scores and feedback
- Track progress

### Trainer
- View personal weekly timetable
- See assigned modules and hours

---

## Project Structure

```
enterprise-platform/
├── api-gateway/            Spring Cloud Gateway + JWT filter
├── eureka-server/          Netflix Eureka discovery
├── auth-service/           Login, register, JWT, refresh tokens
├── user-service/           User CRUD, bulk upload, role management
├── course-service/         Technologies, courses, modules
├── scheduling-service/     Weekly schedules, timetable slots
├── evaluation-service/     Evaluations, rounds, participant scores
├── enrollment-service/     Student course enrollments
├── reporting-service/      Analytics aggregation
├── frontend/               React + Vite SPA
│   └── src/
│       ├── components/     Layout, UI, Charts
│       ├── pages/          Admin, Evaluator, Student, Trainer pages
│       ├── context/        Auth & Theme context
│       └── services/       Axios API layer
├── sql/                    init.sql — full schema
├── docker-compose.yml
└── README.md
```

---

## Environment Variables

All services support these environment variables (with defaults for local dev):

| Variable          | Default   | Description              |
|-------------------|-----------|--------------------------|
| DB_USERNAME       | root      | MySQL username           |
| DB_PASSWORD       | root      | MySQL password           |
| JWT_SECRET        | (base64)  | JWT signing secret       |
| EUREKA_CLIENT_... | localhost | Eureka server URL        |

---

## Notes

- JPA `ddl-auto: update` — all tables are auto-created on first run.
- The default admin user `admin@example.com / Admin@123` is seeded on auth-service startup.
- For production, change `ddl-auto` to `validate`, use proper secrets management, and enable HTTPS.
