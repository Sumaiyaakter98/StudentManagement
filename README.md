# Student Management REST API

A modular REST API for managing student records built with **Node.js**, **Express.js**, **TypeScript**, **TypeORM**, and **PostgreSQL**. Developed for the Backend Development Assessment to demonstrate clean folder structure, custom middleware, database integration, error handling, and API testing.

---

## Features & Assessment Coverage

- **Modular Folder Structure:** Separate `config`, `controllers`, `entities`, `middleware`, and `routes` directories.
- **Full CRUD Operations:** Create, read (all & single by ID), update, and delete student records (`name`, `email`, `age`).
- **Custom Middleware:**
  - Request **Logger Middleware** printing HTTP method and request URL in the terminal.
  - **Validation Middleware** checking required fields (`name` and `email`).
  - Built-in `express.json()` middleware for JSON payloads.
- **Database Integration:** PostgreSQL persistence via TypeORM (no in-memory array).
- **Authentication:** JWT access and refresh token endpoints (`register`, `login`, `refresh`, `logout`).
- **Error Handling & Security:** Proper HTTP status codes (`200`, `201`, `400`, `401`, `404`, `500`), environment variables via `.env` (with `.env.example`), and Vercel deployment config (`vercel.json`).

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js (TypeScript)
- **Database & ORM:** PostgreSQL, TypeORM
- **Authentication:** JWT (Access & Refresh Tokens)
- **API Testing:** Postman

---

## Project Folder Structure

```text
StudentManagement/
├── dist/
├── docker/
├── src/
│   ├── config/
│   │   └── dataSource.ts
│   ├── controllers/
│   │   ├── authController.ts
│   │   └── studentController.ts
│   ├── entities/
│   │   ├── Student.ts
│   │   └── User.ts
│   ├── middleware/
│   │   ├── authMiddleware.ts
│   │   ├── logger.ts
│   │   └── validateStudent.ts
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   └── studentRoutes.ts
│   ├── app.ts
│   └── server.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── Student Mangement.postman_collection.json
├── tsconfig.json
└── vercel.json
