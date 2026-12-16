import { Request, Response, NextFunction } from "express";

const validateStudent = (req: Request, res: Response, next: NextFunction): void => {
  const { name, email, age } = req.body as {
    name?: unknown;
    email?: unknown;
    age?: unknown;
  };

  if (!name || typeof name !== "string" || !name.trim()) {
    res.status(400).json({ message: "Student name is required" });
    return;
  }

  if (!email || typeof email !== "string" || !email.trim()) {
    res.status(400).json({ message: "Student email is required" });
    return;
  }

  if (age === undefined || typeof age !== "number" || Number.isNaN(age) || age <= 0) {
    res.status(400).json({ message: "Age must be a positive number" });
    return;
  }

  next();
};

export default validateStudent;
