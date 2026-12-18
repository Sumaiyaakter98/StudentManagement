# Student Management REST API

A modular, production-ready REST API for managing student records built with **Node.js**, **Express.js**, **TypeScript**, **TypeORM**, and **PostgreSQL**. This project was developed as part of the Backend Development Assessment to demonstrate clean folder architecture, custom middleware, database integration, error handling, and API testing.

---

## Features & Assessment Coverage

- **Modular Folder Structure:** Clean separation of concerns across `config`, `entities` (models), `middleware`, `controllers`, `routes`, and `tests`.
- **Full CRUD Operations:** Create, read (all & single by ID), update, and delete student records (`name`, `email`, `age`).
- **Custom Middleware:**
  - Request **Logger Middleware** printing the HTTP method, request URL, and timestamp in the terminal.
  - **Validation Middleware** verifying required fields (`name` and `email`) before creating/updating records.
  - Built-in `express.json()` middleware for parsing JSON payloads.
- **Database Integration:** Real persistence using **PostgreSQL** managed via **TypeORM** and **Docker Compose** (no in-memory arrays).
- **Authentication (Extended Feature):** Dual-token JWT authentication (`Access Token` & `Refresh Token`) with register, login, refresh, and logout routes.
- **Error Handling:** Centralized error handling middleware returning appropriate HTTP status codes (`200`, `201`, `400`, `401`, `404`, `409`, `500`) without crashing the server.
- **Environment Security:** All secrets and database credentials are managed via environment variables (`.env`), with `.env.example` provided.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js (TypeScript)
- **Database & ORM:** PostgreSQL, TypeORM
- **Authentication:** JWT (Access & Refresh Tokens), bcryptjs, cookie-parser
- **Containerization:** Docker & Docker Compose
- **Testing:** Postman / Thunder Client / Jest

---

## Project Folder Structure

```text
student-management-api/
├── src/
│   ├── config/
│   │   └── dataSource.ts         # PostgreSQL & TypeORM database configuration
│   ├── controllers/
│   │   ├── authController.ts     # Auth logic (register, login, refresh, logout)
│   │   └── studentController.ts  # CRUD request logic for students
│   ├── entities/
│   │   ├── Student.ts            # Student database entity/model (name, email, age)
│   │   └── User.ts               # User entity/model for authentication
│   ├── middleware/
│   │   ├── authMiddleware.ts     # JWT verification middleware
│   │   ├── errorHandler.ts       # Centralized error handling middleware
│   │   ├── logger.ts             # Custom request logger middleware (method & URL)
│   │   └── validateStudent.ts    # Custom validation middleware (name, email)
│   ├── routes/
│   │   ├── authRoutes.ts         # Authentication API routes
│   │   └── studentRoutes.ts      # Student API endpoints
│   ├── app.ts                    # Express app setup, middleware, and route mounting
│   └── server.ts                 # Database connection and server entry point
├── .env.example                  # Example environment variables (safe to commit)
├── .gitignore                    # Excludes node_modules, dist, and .env
├── Dockerfile                    # Docker image configuration
├── docker-compose.yml            # PostgreSQL container setup
├── package.json
├── tsconfig.json
└── README.md
```
