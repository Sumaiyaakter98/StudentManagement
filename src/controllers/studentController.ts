import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../config/dataSource.js";
import { Student } from "../entities/Student.js";

// Helper function to get the TypeORM repository for the Student entity
const studentRepo = () => AppDataSource.getRepository(Student);

/**
 * @desc    Create a new student record in the database
 * @route   POST /api/students
 * @access  Private (Requires valid Access Token)
 */
export const createStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, age } = req.body as {
      name: string;
      email: string;
      age: number;
    };
    const repo = studentRepo();

    // Instantiate a new Student record with sanitized inputs
    const student = repo.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      age,
    });

    // Save the student record into PostgreSQL
    const saved = await repo.save(student);

    res.status(201).json({
      message: "Student created successfully",
      data: saved,
    });
  } catch (error: unknown) {
    // Handle PostgreSQL unique constraint violation (error code 23505) for duplicate emails
    const err = error as { code?: string };
    if (err.code === "23505") {
      res
        .status(409)
        .json({ message: "Student with this email already exists" });
      return;
    }
    next(error);
  }
};

/**
 * @desc    Retrieve all student records ordered by newest first
 * @route   GET /api/students
 * @access  Private
 */
export const getAllStudents = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Fetch all rows from the 'students' table sorted by creation timestamp descending
    const students = await studentRepo().find({
      order: { createdAt: "DESC" },
    });

    res.status(200).json({
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve a single student by numeric ID
 * @route   GET /api/students/:id
 * @access  Private
 */
export const getStudentById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Convert route parameter to a number and validate that it is a valid integer ID
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "Invalid student ID" });
      return;
    }

    // Query PostgreSQL for a matching student record
    const student = await studentRepo().findOneBy({ id });
    if (!student) {
      res.status(404).json({ message: "Student not found" });
      return;
    }

    res.status(200).json({ data: student });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing student's information by ID
 * @route   PUT /api/students/:id
 * @access  Private
 */
export const updateStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "Invalid student ID" });
      return;
    }

    const repo = studentRepo();

    // Check if the target student exists before attempting an update
    const student = await repo.findOneBy({ id });
    if (!student) {
      res.status(404).json({ message: "Student not found" });
      return;
    }

    const { name, email, age } = req.body as {
      name: string;
      email: string;
      age: number;
    };

    // Merge updated fields into the existing entity and persist changes
    repo.merge(student, {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      age,
    });
    const updated = await repo.save(student);

    res.status(200).json({
      message: "Student updated successfully",
      data: updated,
    });
  } catch (error: unknown) {
    const err = error as { code?: string };
    if (err.code === "23505") {
      res.status(409).json({ message: "Email already in use" });
      return;
    }
    next(error);
  }
};

/**
 * @desc    Delete a student record from the database by ID
 * @route   DELETE /api/students/:id
 * @access  Private
 */
export const deleteStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "Invalid student ID" });
      return;
    }

    const repo = studentRepo();

    // Verify the student exists before deleting
    const student = await repo.findOneBy({ id });
    if (!student) {
      res.status(404).json({ message: "Student not found" });
      return;
    }

    // Remove the record from PostgreSQL
    await repo.remove(student);

    res.status(200).json({
      message: "Student deleted successfully",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};
