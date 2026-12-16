import { Router } from "express";
import {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} from "../controllers/studentController.js";
import validateStudent from "../middleware/validateStudent.js";
import verifyAccessToken from "../middleware/authMiddleware.js";

// Create an Express router instance for student CRUD endpoints
const router = Router();

// Protect all student routes so a valid Bearer access token is required
router.use(verifyAccessToken);

// Create a new student after validating request body fields
router.post("/", validateStudent, createStudent);

// Fetch all students
router.get("/", getAllStudents);

// Fetch a single student by ID
router.get("/:id", getStudentById);

// Update an existing student by ID after validating request body fields
router.put("/:id", validateStudent, updateStudent);

// Delete a student by ID
router.delete("/:id", deleteStudent);

export default router;
