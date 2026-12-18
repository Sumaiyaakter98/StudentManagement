import "reflect-metadata";
import { DataSource } from "typeorm";
import { Student } from "../entities/Student.js";
import { User } from "../entities/User.js";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "student_api_db",
  synchronize: true,
  logging: false,
  entities: [Student, User],
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,
});
